import { BingoCard as BingoCardType } from '@/hooks/useBingo';

interface BingoCardProps {
  card: BingoCardType;
  onCellClick: (row: number, col: number) => void;
}

const BINGO_LETTERS = ['B', 'I', 'N', 'G', 'O'];

export const BingoCard = ({ card, onCellClick }: BingoCardProps) => {
  return (
    <div className="game-card p-2 sm:p-4">
      <div className="grid grid-cols-5 gap-0.5 sm:gap-1.5">
        {/* Header row */}
        {BINGO_LETTERS.map((letter) => (
          <div key={letter} className="bingo-header h-8 sm:h-12 lg:h-14 text-sm sm:text-xl lg:text-2xl">
            {letter}
          </div>
        ))}
        
        {/* Number cells */}
        {card.map((row, rowIndex) =>
          row.map((cell, colIndex) => (
            <button
              key={`${rowIndex}-${colIndex}`}
              onClick={() => onCellClick(rowIndex, colIndex)}
              className={`
                bingo-cell aspect-square rounded-md sm:rounded-lg text-sm sm:text-lg lg:text-xl
                ${cell.daubed ? 'daubed' : ''}
                ${cell.isFree ? 'free text-[10px] sm:text-sm' : ''}
              `}
            >
              {cell.isFree ? 'FREE' : cell.number}
            </button>
          ))
        )}
      </div>
    </div>
  );
};
