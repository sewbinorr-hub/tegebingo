import { cn } from '@/lib/utils';

export type GameMode = 'easy' | 'normal' | 'hard';

export interface GameModeConfig {
  mode: GameMode;
  label: string;
  calls: number;
  description: string;
}

export const GAME_MODES: GameModeConfig[] = [
  { mode: 'easy', label: 'Easy', calls: 25, description: '25 calls' },
  { mode: 'normal', label: 'Normal', calls: 20, description: '20 calls' },
  { mode: 'hard', label: 'Hard', calls: 15, description: '15 calls' },
];

interface GameModeSelectorProps {
  selectedMode: GameMode;
  onModeChange: (mode: GameMode) => void;
  disabled?: boolean;
}

export const GameModeSelector = ({ selectedMode, onModeChange, disabled }: GameModeSelectorProps) => {
  return (
    <div className="game-card">
      <h3 className="font-display text-lg text-foreground mb-3">DIFFICULTY</h3>
      <div className="flex gap-2">
        {GAME_MODES.map(({ mode, label, description }) => (
          <button
            key={mode}
            onClick={() => onModeChange(mode)}
            disabled={disabled}
            className={cn(
              'flex-1 py-2 px-3 rounded-lg font-display text-sm transition-all',
              selectedMode === mode
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary hover:bg-secondary/80 text-muted-foreground',
              disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            <div>{label}</div>
            <div className="text-xs opacity-75">{description}</div>
          </button>
        ))}
      </div>
    </div>
  );
};
