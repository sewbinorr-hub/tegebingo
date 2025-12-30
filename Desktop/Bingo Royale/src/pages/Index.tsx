import { useState, useEffect, useCallback } from 'react';
import { useGame } from '@/contexts/GameContext';
import { useSpeech } from '@/hooks/useSpeech';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { useBalance } from '@/contexts/BalanceContext';
import { BingoCard } from '@/components/BingoCard';
import { BallCaller } from '@/components/BallCaller';
import { CalledNumbers } from '@/components/CalledNumbers';
import { WinnerModal } from '@/components/WinnerModal';
import { Confetti } from '@/components/Confetti';
import { BettingPanel } from '@/components/BettingPanel';
import { NumberSelector } from '@/components/NumberSelector';
import { GameModeSelector, GAME_MODES, GameMode } from '@/components/GameModeSelector';
import { Layout } from '@/components/Layout';
import { useGameHistory } from '@/contexts/GameHistoryContext';
import { Volume2, VolumeX, Music, Music2, Timer, Edit3, Shuffle } from 'lucide-react';
import { toast } from 'sonner';
import { Progress } from '@/components/ui/progress';

const ROUND_COUNTDOWN = 20;

const Index = () => {
  const [currentBet, setCurrentBet] = useState(25);
  const [hasBetPlaced, setHasBetPlaced] = useState(false);
  const [countdown, setCountdown] = useState(ROUND_COUNTDOWN);
  const [isCountingDown, setIsCountingDown] = useState(true); // Start counting immediately
  const [showNumberSelector, setShowNumberSelector] = useState(false);
  const [customNumbers, setCustomNumbers] = useState<(number | null)[][] | null>(null);
  const [gameMode, setGameMode] = useState<GameMode>('normal');
  const { balance, deductFunds, addWinnings } = useBalance();
  const { addRound } = useGameHistory();
  
  const selectedModeConfig = GAME_MODES.find(m => m.mode === gameMode)!;
  
  const { isSpeechEnabled, toggleSpeech, announceNumber, announceBingo } = useSpeech();
  const { 
    isSoundEnabled, 
    toggleSound, 
    playDaub, 
    playWinJingle, 
    playButtonClick 
  } = useSoundEffects();

  const getWinMultiplier = (pattern: string | null) => {
    if (!pattern) return 0;
    if (pattern.includes('FULL HOUSE')) return 10;
    if (pattern.includes('Diagonal')) return 4;
    return 3;
  };

  const {
    card,
    calledNumbers,
    currentBall,
    isWinner,
    isGameOver,
    winningPattern,
    isRoundActive,
    maxCalls,
    getBingoLetter,
    daubCell,
    newGame,
    startRound,
    setCallIntervalMs,
    setMaxCalls,
    setOnNumberCalled,
    setOnWin,
    setOnRoundEnd,
    setOnRoundStart,
  } = useGame();

  const potentialWin = currentBet * 3;

  const handleNumberCalled = (letter: string, number: number) => {
    // Announce immediately - no delay
    announceNumber(letter, number);
  };

  const handleWin = useCallback((pattern: string | null) => {
    playWinJingle();
    announceBingo();
    const multiplier = getWinMultiplier(pattern);
    const winAmount = currentBet * multiplier;
    addWinnings(winAmount);
  }, [currentBet, addWinnings, playWinJingle, announceBingo]);

  const handleRoundEnd = (won: boolean) => {
    if (!won) {
      toast.error('Round ended - No BINGO!');
      startNextRoundCountdown();
    }
  };

  const handleDaub = (row: number, col: number) => {
    if (!isRoundActive) {
      toast.error('Wait for the round to start!');
      return;
    }
    playDaub();
    daubCell(row, col);
  };

  const startNextRoundCountdown = () => {
    setCountdown(ROUND_COUNTDOWN);
    setIsCountingDown(true);
    setHasBetPlaced(false);
  };

  const handleStartRound = (useCustom: boolean = false) => {
    if (balance < currentBet) {
      toast.error('Insufficient balance! Please deposit funds.');
      return;
    }
    
    if (deductFunds(currentBet)) {
      setHasBetPlaced(true);
      setIsCountingDown(false);
      toast.success(`Bet placed: ${currentBet} Br - Round starting!`);
      playButtonClick();
      
      if (useCustom && customNumbers) {
        startRound(customNumbers);
      } else {
        startRound();
      }
    }
  };

  const handleSelectNumbers = () => {
    if (balance < currentBet) {
      toast.error('Insufficient balance! Please deposit funds.');
      return;
    }
    setShowNumberSelector(true);
  };

  const handleNumbersConfirmed = (numbers: (number | null)[][]) => {
    setCustomNumbers(numbers);
    setShowNumberSelector(false);
    
    if (deductFunds(currentBet)) {
      setHasBetPlaced(true);
      setIsCountingDown(false);
      toast.success(`Custom card confirmed! Bet: ${currentBet} Br - Round starting!`);
      playButtonClick();
      startRound(numbers);
    }
  };

  const handleNewGame = () => {
    playButtonClick();
    newGame();
    setHasBetPlaced(false);
    startNextRoundCountdown();
  };

  // Set up callbacks and game settings
  useEffect(() => {
    setOnNumberCalled(handleNumberCalled);
    setOnWin(handleWin);
    setOnRoundEnd(handleRoundEnd);
    setOnRoundStart((roundCard, isCustom) => {
      const numbers = roundCard
        .flat()
        .map((cell) => cell.number)
        .filter((n): n is number => n !== null);

      addRound({
        betAmount: currentBet,
        isCustom,
        numbers,
      });
    });
    setCallIntervalMs(isSpeechEnabled ? 2500 : 1000);
    setMaxCalls(selectedModeConfig.calls);
  }, [
    isSpeechEnabled,
    selectedModeConfig.calls,
    currentBet,
    addRound,
    setCallIntervalMs,
    setMaxCalls,
    setOnNumberCalled,
    setOnWin,
    setOnRoundEnd,
    setOnRoundStart,
  ]);

  // Countdown timer - just displays time, no auto-bet
  useEffect(() => {
    if (!isCountingDown || isRoundActive) return;

    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          return ROUND_COUNTDOWN; // Reset countdown
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isCountingDown, isRoundActive]);

  useEffect(() => {
    if (isGameOver && !isWinner) {
      startNextRoundCountdown();
    }
  }, [isGameOver, isWinner]);

  return (
    <Layout>
      <title>Casino Bingo - Play & Win!</title>
      <meta name="description" content="Play exciting casino-style bingo with beautiful animations and win detection. Auto-daub, track called numbers, and celebrate your wins!" />
      
      <div className="py-4 px-3 sm:py-6 sm:px-4 lg:py-10">
        <div className="max-w-7xl mx-auto">
          {/* Compact Header for Mobile */}
          <header className="text-center mb-4 sm:mb-6 lg:mb-10">
            <div className="flex items-center justify-center gap-2 mb-1">
              <h1 className="bingo-title text-2xl sm:text-4xl lg:text-5xl">CASINO BINGO</h1>
              <div className="flex gap-1">
                <button
                  onClick={() => { playButtonClick(); toggleSound(); }}
                  className="p-2 rounded-full bg-secondary hover:bg-secondary/80 transition-colors"
                  title={isSoundEnabled ? 'Mute sounds' : 'Enable sounds'}
                >
                  {isSoundEnabled ? (
                    <Music className="w-4 h-4 text-primary" />
                  ) : (
                    <Music2 className="w-4 h-4 text-muted-foreground" />
                  )}
                </button>
                <button
                  onClick={() => { playButtonClick(); toggleSpeech(); }}
                  className="p-2 rounded-full bg-secondary hover:bg-secondary/80 transition-colors"
                  title={isSpeechEnabled ? 'Mute voice' : 'Enable voice'}
                >
                  {isSpeechEnabled ? (
                    <Volume2 className="w-4 h-4 text-primary" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-muted-foreground" />
                  )}
                </button>
              </div>
            </div>
            <p className="text-muted-foreground text-sm sm:text-base lg:text-lg font-body">
              {selectedModeConfig.calls} calls • {selectedModeConfig.label} mode
            </p>
          </header>

          {/* Mobile: Stacked layout, Desktop: 3-column grid */}
          <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[280px_1fr_280px] lg:gap-6 lg:items-start">
            
            {/* Mobile: Ball Caller at top when active */}
            {isRoundActive && (
              <div className="lg:hidden game-card">
                <BallCaller 
                  currentBall={currentBall} 
                  getBingoLetter={getBingoLetter} 
                />
              </div>
            )}

            {/* Left Column - Betting (Desktop only shows here, mobile shows after card) */}
            <div className="hidden lg:flex lg:flex-col lg:gap-4">
              <BettingPanel
                currentBet={currentBet}
                onBetChange={setCurrentBet}
                isGameActive={isRoundActive}
                potentialWin={potentialWin}
              />
              
              <GameModeSelector
                selectedMode={gameMode}
                onModeChange={setGameMode}
                disabled={isRoundActive}
              />
              
              <div className="game-card">
                <BallCaller 
                  currentBall={currentBall} 
                  getBingoLetter={getBingoLetter} 
                />
              </div>
              
              <CalledNumbers 
                calledNumbers={calledNumbers} 
                getBingoLetter={getBingoLetter} 
              />
            </div>

            {/* Center - Bingo Card (Always visible, priority on mobile) */}
            <div className="w-full max-w-md mx-auto lg:max-w-none">
              <BingoCard card={card} onCellClick={handleDaub} />
              
              {/* Progress Bar - Mobile */}
              {isRoundActive && (
                <div className="mt-3 game-card">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-muted-foreground">Called</span>
                    <span className="font-display text-base text-primary">{calledNumbers.length}/{maxCalls}</span>
                  </div>
                  <Progress value={(calledNumbers.length / maxCalls) * 100} className="h-2" />
                </div>
              )}

              {/* Active Bet - Compact on mobile */}
              {isRoundActive && (
                <div className="mt-3 text-center">
                  <div className="inline-flex items-center gap-2 bg-primary/20 rounded-lg px-3 py-1.5">
                    <span className="text-xs text-muted-foreground">Bet:</span>
                    <span className="font-display text-lg text-primary">{currentBet} Br</span>
                  </div>
                </div>
              )}

              {/* Start Options */}
              {!isRoundActive && !isWinner && (
                <div className="mt-4 game-card text-center">
                  {isCountingDown && (
                    <>
                      <div className="flex items-center justify-center gap-2 mb-1">
                        <Timer className="w-4 h-4 text-primary animate-pulse" />
                        <span className="text-sm text-muted-foreground">Next draw in</span>
                      </div>
                      <div className="font-display text-4xl text-primary mb-3">{countdown}s</div>
                    </>
                  )}
                  
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={handleSelectNumbers}
                      disabled={balance < currentBet}
                      className="w-full py-3 rounded-xl font-display text-base bg-secondary hover:bg-secondary/80 text-foreground transition-all flex items-center justify-center gap-2"
                    >
                      <Edit3 className="w-4 h-4" />
                      PICK NUMBERS ({currentBet} Br)
                    </button>
                    
                    <button
                      onClick={() => handleStartRound(false)}
                      disabled={balance < currentBet}
                      className="btn-casino w-full py-3 text-base"
                    >
                      <Shuffle className="w-4 h-4 mr-2 inline" />
                      QUICK START ({currentBet} Br)
                    </button>
                  </div>
                  
                  {balance < currentBet && (
                    <p className="text-accent text-xs mt-2">Insufficient balance</p>
                  )}
                </div>
              )}

              {/* Game Over */}
              {isGameOver && !isWinner && (
                <div className="mt-3 game-card text-center bg-accent/10 border-accent/30">
                  <p className="font-display text-xl text-accent mb-1">NO BINGO</p>
                  <p className="text-xs text-muted-foreground">Better luck next round!</p>
                </div>
              )}
            </div>

            {/* Right Column - Info (Desktop) */}
            <div className="hidden lg:flex lg:flex-col lg:gap-4">
              <div className="game-card">
                <h3 className="font-display text-lg text-foreground mb-2">ROUND INFO</h3>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Numbers:</span>
                    <span className="text-foreground font-medium">{selectedModeConfig.calls}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Row/Column:</span>
                    <span className="text-green-500 font-medium">3x</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Diagonal:</span>
                    <span className="text-green-500 font-medium">4x</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Full House:</span>
                    <span className="text-green-500 font-medium">10x</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile: Betting & Mode Selector below card */}
            <div className="lg:hidden space-y-3">
              <BettingPanel
                currentBet={currentBet}
                onBetChange={setCurrentBet}
                isGameActive={isRoundActive}
                potentialWin={potentialWin}
              />
              
              <GameModeSelector
                selectedMode={gameMode}
                onModeChange={setGameMode}
                disabled={isRoundActive}
              />
            </div>

            {/* Mobile: Called Numbers */}
            <div className="lg:hidden">
              <CalledNumbers 
                calledNumbers={calledNumbers} 
                getBingoLetter={getBingoLetter} 
              />
            </div>

            {/* Mobile: Round Info at bottom */}
            <div className="lg:hidden game-card">
              <h3 className="font-display text-lg text-foreground mb-2">PAYOUTS</h3>
              <div className="grid grid-cols-3 gap-2 text-center text-sm">
                <div className="bg-secondary/50 rounded-lg py-2">
                  <div className="text-green-500 font-display text-lg">3x</div>
                  <div className="text-xs text-muted-foreground">Row/Col</div>
                </div>
                <div className="bg-secondary/50 rounded-lg py-2">
                  <div className="text-green-500 font-display text-lg">4x</div>
                  <div className="text-xs text-muted-foreground">Diagonal</div>
                </div>
                <div className="bg-secondary/50 rounded-lg py-2">
                  <div className="text-green-500 font-display text-lg">10x</div>
                  <div className="text-xs text-muted-foreground">Full</div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <footer className="mt-12 text-center text-muted-foreground text-sm">
            <p>Numbers auto-daub when called • Pick your numbers or play random</p>
          </footer>
        </div>

        {/* Number Selector Modal */}
        {showNumberSelector && (
          <NumberSelector
            onConfirm={handleNumbersConfirmed}
            onCancel={() => setShowNumberSelector(false)}
          />
        )}

        {/* Winner Modal */}
        <WinnerModal
          isOpen={isWinner}
          pattern={winningPattern}
          onNewGame={handleNewGame}
          winAmount={currentBet * getWinMultiplier(winningPattern)}
        />

        {/* Confetti */}
        <Confetti isActive={isWinner} />
      </div>
    </Layout>
  );
};

export default Index;
