import { Trophy } from 'lucide-react';

interface WinnerModalProps {
  isOpen: boolean;
  pattern: string | null;
  onNewGame: () => void;
  winAmount?: number;
}

export const WinnerModal = ({ isOpen, pattern, onNewGame, winAmount }: WinnerModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 flex items-center justify-center p-4">
      <div className="game-card max-w-md w-full text-center animate-bounce-in">
        <div className="flex justify-center mb-4">
          <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
            <Trophy className="w-10 h-10 text-primary" />
          </div>
        </div>
        
        <h2 className="bingo-title text-5xl md:text-6xl mb-4">BINGO!</h2>
        
        <p className="text-foreground/80 text-xl mb-2">You won with</p>
        <p className="font-display text-3xl text-primary mb-2">{pattern}</p>
        
        {winAmount && winAmount > 0 && (
          <p className="font-display text-4xl text-green-500 mb-6">+{winAmount} Br</p>
        )}
        
        <button onClick={onNewGame} className="btn-casino">
          COLLECT & PLAY AGAIN
        </button>
      </div>
    </div>
  );
};
