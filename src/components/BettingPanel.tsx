import { useBalance } from '@/contexts/BalanceContext';
import { Coins, Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface BettingPanelProps {
  currentBet: number;
  onBetChange: (bet: number) => void;
  isGameActive: boolean;
  potentialWin: number;
}

const betAmounts = [10, 25, 50, 100, 250];

export const BettingPanel = ({ currentBet, onBetChange, isGameActive, potentialWin }: BettingPanelProps) => {
  const { balance } = useBalance();

  const increaseBet = () => {
    const currentIndex = betAmounts.indexOf(currentBet);
    if (currentIndex < betAmounts.length - 1) {
      const newBet = betAmounts[currentIndex + 1];
      if (newBet <= balance) {
        onBetChange(newBet);
      }
    }
  };

  const decreaseBet = () => {
    const currentIndex = betAmounts.indexOf(currentBet);
    if (currentIndex > 0) {
      onBetChange(betAmounts[currentIndex - 1]);
    }
  };

  return (
    <div className="game-card p-3 sm:p-4">
      <div className="flex items-center gap-2 mb-3">
        <Coins className="w-4 h-4 text-primary" />
        <h3 className="font-display text-base sm:text-lg text-foreground">PLACE YOUR BET</h3>
      </div>

      {/* Quick Bet Buttons */}
      <div className="grid grid-cols-5 gap-1.5 mb-3">
        {betAmounts.map((amount) => (
          <button
            key={amount}
            onClick={() => amount <= balance && onBetChange(amount)}
            disabled={isGameActive || amount > balance}
            className={`py-1.5 sm:py-2 rounded-lg font-display text-xs sm:text-sm transition-all ${
              currentBet === amount
                ? 'bg-primary text-primary-foreground'
                : amount > balance
                ? 'bg-muted text-muted-foreground cursor-not-allowed'
                : 'bg-secondary text-foreground hover:bg-secondary/80'
            }`}
          >
{amount} Br
          </button>
        ))}
      </div>

      {/* Bet Adjuster */}
      <div className="flex items-center justify-center gap-3 mb-3">
        <Button
          variant="outline"
          size="icon"
          onClick={decreaseBet}
          disabled={isGameActive || currentBet === betAmounts[0]}
          className="h-8 w-8 sm:h-10 sm:w-10 rounded-full border-border"
        >
          <Minus className="w-3.5 h-3.5" />
        </Button>
        
        <div className="text-center min-w-[80px]">
          <div className="font-display text-2xl sm:text-3xl text-primary">{currentBet} Br</div>
          <div className="text-[10px] sm:text-xs text-muted-foreground">Current Bet</div>
        </div>

        <Button
          variant="outline"
          size="icon"
          onClick={increaseBet}
          disabled={isGameActive || currentBet === betAmounts[betAmounts.length - 1] || betAmounts[betAmounts.indexOf(currentBet) + 1] > balance}
          className="h-8 w-8 sm:h-10 sm:w-10 rounded-full border-border"
        >
          <Plus className="w-3.5 h-3.5" />
        </Button>
      </div>

      {/* Potential Win */}
      <div className="bg-secondary/50 rounded-lg p-2 text-center">
        <div className="text-xs text-muted-foreground">Potential Win</div>
        <div className="font-display text-xl sm:text-2xl text-green-500">{potentialWin} Br</div>
      </div>

      {/* Balance Warning */}
      {balance < betAmounts[0] && (
        <div className="mt-2 text-center text-accent text-xs">
          Insufficient balance. Please deposit funds.
        </div>
      )}
    </div>
  );
};
