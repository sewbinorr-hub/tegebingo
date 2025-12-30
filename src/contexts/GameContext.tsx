import { createContext, useContext, useState, useCallback, useEffect, useRef, ReactNode } from 'react';
import { BingoCard, BingoCell } from '@/hooks/useBingo';

const BINGO_LETTERS = ['B', 'I', 'N', 'G', 'O'];

const generateColumn = (colIndex: number): number[] => {
  const min = colIndex * 15 + 1;
  const max = min + 14;
  const numbers: number[] = [];
  
  while (numbers.length < 5) {
    const num = Math.floor(Math.random() * (max - min + 1)) + min;
    if (!numbers.includes(num)) {
      numbers.push(num);
    }
  }
  
  return numbers;
};

const generateCard = (): BingoCard => {
  const card: BingoCard = [];
  
  for (let row = 0; row < 5; row++) {
    card.push([]);
  }
  
  for (let col = 0; col < 5; col++) {
    const columnNumbers = generateColumn(col);
    for (let row = 0; row < 5; row++) {
      const isFree = row === 2 && col === 2;
      card[row].push({
        number: isFree ? null : columnNumbers[row],
        daubed: isFree,
        isFree,
      });
    }
  }
  
  return card;
};

const generateCardFromSelection = (selectedNumbers: (number | null)[][]): BingoCard => {
  const card: BingoCard = [];
  
  for (let row = 0; row < 5; row++) {
    card.push([]);
    for (let col = 0; col < 5; col++) {
      const isFree = row === 2 && col === 2;
      card[row].push({
        number: isFree ? null : selectedNumbers[col][row],
        daubed: isFree,
        isFree,
      });
    }
  }
  
  return card;
};

interface GameContextType {
  card: BingoCard;
  calledNumbers: number[];
  currentBall: number | null;
  isWinner: boolean;
  isGameOver: boolean;
  winningPattern: string | null;
  isAutoPlaying: boolean;
  isRoundActive: boolean;
  maxCalls: number;
  getBingoLetter: (num: number) => string;
  daubCell: (row: number, col: number) => void;
  callNumber: () => void;
  newGame: () => void;
  startRound: (customNumbers?: (number | null)[][]) => void;
  toggleAutoPlay: () => void;
  setCallIntervalMs: (ms: number) => void;
  setMaxCalls: (calls: number) => void;
  setOnNumberCalled: (callback: ((letter: string, number: number) => void) | undefined) => void;
  setOnWin: (callback: ((pattern: string | null) => void) | undefined) => void;
  setOnRoundEnd: (callback: ((won: boolean) => void) | undefined) => void;
  setOnRoundStart: (callback: ((card: BingoCard, isCustom: boolean) => void) | undefined) => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

const DEFAULT_MAX_CALLS = 20;
const DEFAULT_CALL_INTERVAL = 1000;

export const GameProvider = ({ children }: { children: ReactNode }) => {
  const [card, setCard] = useState<BingoCard>(() => generateCard());
  const [calledNumbers, setCalledNumbers] = useState<number[]>([]);
  const [currentBall, setCurrentBall] = useState<number | null>(null);
  const [isWinner, setIsWinner] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [winningPattern, setWinningPattern] = useState<string | null>(null);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [isRoundActive, setIsRoundActive] = useState(false);
  const [callIntervalMs, setCallIntervalMsState] = useState(DEFAULT_CALL_INTERVAL);
  const [maxCalls, setMaxCallsState] = useState(DEFAULT_MAX_CALLS);

  const onNumberCalledRef = useRef<((letter: string, number: number) => void) | undefined>();
  const onWinRef = useRef<(() => void) | undefined>();
  const onRoundEndRef = useRef<((won: boolean) => void) | undefined>();
  const onRoundStartRef = useRef<((card: BingoCard, isCustom: boolean) => void) | undefined>();

  const getBingoLetter = useCallback((num: number): string => {
    const colIndex = Math.floor((num - 1) / 15);
    return BINGO_LETTERS[colIndex] || '';
  }, []);

  const checkWin = useCallback((currentCard: BingoCard): { won: boolean; pattern: string | null } => {
    // Check rows
    for (let row = 0; row < 5; row++) {
      if (currentCard[row].every(cell => cell.daubed)) {
        return { won: true, pattern: `Row ${row + 1}` };
      }
    }

    // Check columns
    for (let col = 0; col < 5; col++) {
      if (currentCard.every(row => row[col].daubed)) {
        return { won: true, pattern: `Column ${BINGO_LETTERS[col]}` };
      }
    }

    // Check diagonals
    if (currentCard.every((row, i) => row[i].daubed)) {
      return { won: true, pattern: 'Diagonal ↘' };
    }
    if (currentCard.every((row, i) => row[4 - i].daubed)) {
      return { won: true, pattern: 'Diagonal ↙' };
    }

    // Check full house (all cells daubed)
    if (currentCard.every(row => row.every(cell => cell.daubed))) {
      return { won: true, pattern: 'FULL HOUSE!' };
    }

    return { won: false, pattern: null };
  }, []);

  const daubCell = useCallback((row: number, col: number) => {
    if (isWinner || isGameOver) return;
    
    setCard(prevCard => {
      const cell = prevCard[row][col];
      if (cell.isFree || cell.daubed) return prevCard;
      if (cell.number && !calledNumbers.includes(cell.number)) return prevCard;

      const newCard = prevCard.map((r, ri) =>
        r.map((c, ci) =>
          ri === row && ci === col ? { ...c, daubed: true } : c
        )
      );

      const result = checkWin(newCard);
      if (result.won) {
        setIsWinner(true);
        setWinningPattern(result.pattern);
        setIsAutoPlaying(false);
        setIsRoundActive(false);
        // Defer callback to avoid updating state during render
        setTimeout(() => {
          onWinRef.current?.(result.pattern);
        }, 0);
      }

      return newCard;
    });
  }, [calledNumbers, isWinner, isGameOver, checkWin]);

  const callNumber = useCallback(() => {
    if (isWinner || isGameOver) return;
    
    // Check if we've reached the max calls
    if (calledNumbers.length >= maxCalls) {
      setIsGameOver(true);
      setIsAutoPlaying(false);
      setIsRoundActive(false);
      // Defer callback to avoid updating state during render
      setTimeout(() => {
        onRoundEndRef.current?.(false);
      }, 0);
      return;
    }
    
    const availableNumbers: number[] = [];
    for (let i = 1; i <= 75; i++) {
      if (!calledNumbers.includes(i)) {
        availableNumbers.push(i);
      }
    }

    if (availableNumbers.length === 0) return;

    const randomIndex = Math.floor(Math.random() * availableNumbers.length);
    const newNumber = availableNumbers[randomIndex];
    const letter = getBingoLetter(newNumber);

    setCurrentBall(newNumber);
    const newCalledNumbers = [...calledNumbers, newNumber];
    setCalledNumbers(newCalledNumbers);

    // Call the onNumberCalled callback for voice announcement
    onNumberCalledRef.current?.(letter, newNumber);

    // Auto-daub matching cells
    setCard(prevCard => {
      const newCard = prevCard.map(row =>
        row.map(cell =>
          cell.number === newNumber ? { ...cell, daubed: true } : cell
        )
      );

      const result = checkWin(newCard);
      if (result.won) {
        setIsWinner(true);
        setWinningPattern(result.pattern);
        setIsAutoPlaying(false);
        setIsRoundActive(false);
        // Defer callback to avoid updating state during render
        setTimeout(() => {
          onWinRef.current?.(result.pattern);
        }, 0);
      } else if (newCalledNumbers.length >= maxCalls) {
        // Round ended without win
        setIsGameOver(true);
        setIsAutoPlaying(false);
        setIsRoundActive(false);
        // Defer callback to avoid updating state during render
        setTimeout(() => {
          onRoundEndRef.current?.(false);
        }, 0);
      }

      return newCard;
    });
  }, [calledNumbers, isWinner, isGameOver, checkWin, maxCalls, getBingoLetter]);

  const newGame = useCallback(() => {
    setCard(generateCard());
    setCalledNumbers([]);
    setCurrentBall(null);
    setIsWinner(false);
    setIsGameOver(false);
    setWinningPattern(null);
    setIsAutoPlaying(false);
    setIsRoundActive(false);
  }, []);

  const startRound = useCallback((customNumbers?: (number | null)[][]) => {
    let newCard: BingoCard;
    let isCustom = false;
    
    if (customNumbers) {
      newCard = generateCardFromSelection(customNumbers);
      isCustom = true;
    } else {
      newCard = generateCard();
    }
    
    setCard(newCard);
    setCalledNumbers([]);
    setCurrentBall(null);
    setIsWinner(false);
    setIsGameOver(false);
    setWinningPattern(null);
    setIsAutoPlaying(true);
    setIsRoundActive(true);
    
    // Call onRoundStart callback
    onRoundStartRef.current?.(newCard, isCustom);
  }, []);

  const toggleAutoPlay = useCallback(() => {
    if (!isRoundActive) {
      startRound();
    } else {
      setIsAutoPlaying(prev => !prev);
    }
  }, [isRoundActive, startRound]);

  // Auto-play interval - persists across navigation
  useEffect(() => {
    if (!isAutoPlaying || isWinner || isGameOver) return;

    const interval = setInterval(() => {
      callNumber();
    }, callIntervalMs);

    return () => clearInterval(interval);
  }, [isAutoPlaying, isWinner, isGameOver, callNumber, callIntervalMs]);

  const setCallIntervalMs = useCallback((ms: number) => {
    setCallIntervalMsState(ms);
  }, []);

  const setMaxCalls = useCallback((calls: number) => {
    setMaxCallsState(calls);
  }, []);

  const setOnNumberCalled = useCallback((callback: ((letter: string, number: number) => void) | undefined) => {
    onNumberCalledRef.current = callback;
  }, []);

  const setOnWin = useCallback((callback: ((pattern: string | null) => void) | undefined) => {
    onWinRef.current = callback;
  }, []);

  const setOnRoundEnd = useCallback((callback: ((won: boolean) => void) | undefined) => {
    onRoundEndRef.current = callback;
  }, []);

  const setOnRoundStart = useCallback((callback: ((card: BingoCard, isCustom: boolean) => void) | undefined) => {
    onRoundStartRef.current = callback;
  }, []);

  return (
    <GameContext.Provider value={{
      card,
      calledNumbers,
      currentBall,
      isWinner,
      isGameOver,
      winningPattern,
      isAutoPlaying,
      isRoundActive,
      maxCalls,
      getBingoLetter,
      daubCell,
      callNumber,
      newGame,
      startRound,
      toggleAutoPlay,
      setCallIntervalMs,
      setMaxCalls,
      setOnNumberCalled,
      setOnWin,
      setOnRoundEnd,
      setOnRoundStart,
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};

