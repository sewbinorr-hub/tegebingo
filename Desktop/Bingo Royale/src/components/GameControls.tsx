import { Play, Pause, RotateCcw, Zap } from 'lucide-react';

interface GameControlsProps {
  onCallNumber: () => void;
  onNewGame: () => void;
  onToggleAutoPlay: () => void;
  isAutoPlaying: boolean;
  isWinner: boolean;
  calledCount: number;
}

export const GameControls = ({
  onCallNumber,
  onNewGame,
  onToggleAutoPlay,
  isAutoPlaying,
  isWinner,
  calledCount,
}: GameControlsProps) => {
  return (
    <div className="flex flex-wrap gap-3 md:gap-4 justify-center">
      <button
        onClick={onCallNumber}
        disabled={isWinner || calledCount >= 75}
        className="btn-casino flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Zap className="w-5 h-5" />
        CALL NUMBER
      </button>
      
      <button
        onClick={onToggleAutoPlay}
        disabled={isWinner || calledCount >= 75}
        className={`
          btn-casino flex items-center gap-2
          disabled:opacity-50 disabled:cursor-not-allowed
          ${isAutoPlaying ? 'ring-2 ring-accent ring-offset-2 ring-offset-background' : ''}
        `}
      >
        {isAutoPlaying ? (
          <>
            <Pause className="w-5 h-5" />
            PAUSE
          </>
        ) : (
          <>
            <Play className="w-5 h-5" />
            AUTO PLAY
          </>
        )}
      </button>
      
      <button
        onClick={onNewGame}
        className="btn-casino flex items-center gap-2 !bg-secondary !text-foreground hover:!bg-secondary/80"
      >
        <RotateCcw className="w-5 h-5" />
        NEW GAME
      </button>
    </div>
  );
};
