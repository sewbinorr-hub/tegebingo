import { useState } from 'react';
import { Check, X, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface NumberSelectorProps {
  onConfirm: (selectedNumbers: number[][]) => void;
  onCancel: () => void;
}

const BINGO_LETTERS = ['B', 'I', 'N', 'G', 'O'];

// Generate all available numbers for each column
const getColumnNumbers = (colIndex: number): number[] => {
  const min = colIndex * 15 + 1;
  const numbers: number[] = [];
  for (let i = min; i < min + 15; i++) {
    numbers.push(i);
  }
  return numbers;
};

export const NumberSelector = ({ onConfirm, onCancel }: NumberSelectorProps) => {
  // selectedNumbers[col][row] = number or null
  const [selectedNumbers, setSelectedNumbers] = useState<(number | null)[][]>(() => {
    // Initialize with empty selections (null for all except free space)
    return Array(5).fill(null).map((_, col) =>
      Array(5).fill(null).map((_, row) => (row === 2 && col === 2 ? null : null))
    );
  });

  const [activeCell, setActiveCell] = useState<{ col: number; row: number } | null>(null);

  const isNumberSelected = (num: number): boolean => {
    return selectedNumbers.some(col => col.includes(num));
  };

  const selectNumber = (col: number, row: number, num: number) => {
    if (row === 2 && col === 2) return; // Free space
    
    setSelectedNumbers(prev => {
      const newNumbers = prev.map(c => [...c]);
      newNumbers[col][row] = num;
      return newNumbers;
    });
    setActiveCell(null);
  };

  const clearCell = (col: number, row: number) => {
    if (row === 2 && col === 2) return;
    
    setSelectedNumbers(prev => {
      const newNumbers = prev.map(c => [...c]);
      newNumbers[col][row] = null;
      return newNumbers;
    });
  };

  const randomizeCard = () => {
    const newNumbers: (number | null)[][] = [];
    
    for (let col = 0; col < 5; col++) {
      const columnNumbers = getColumnNumbers(col);
      const shuffled = [...columnNumbers].sort(() => Math.random() - 0.5);
      const selected = shuffled.slice(0, 5);
      
      newNumbers.push(
        selected.map((num, row) => (row === 2 && col === 2 ? null : num))
      );
    }
    
    setSelectedNumbers(newNumbers);
  };

  const isCardComplete = (): boolean => {
    for (let col = 0; col < 5; col++) {
      for (let row = 0; row < 5; row++) {
        if (row === 2 && col === 2) continue; // Skip free space
        if (selectedNumbers[col][row] === null) return false;
      }
    }
    return true;
  };

  const handleConfirm = () => {
    if (!isCardComplete()) return;
    onConfirm(selectedNumbers);
  };

  const getSelectedCount = (): number => {
    let count = 0;
    for (let col = 0; col < 5; col++) {
      for (let row = 0; row < 5; row++) {
        if (row === 2 && col === 2) continue;
        if (selectedNumbers[col][row] !== null) count++;
      }
    }
    return count;
  };

  return (
    <div className="fixed inset-0 bg-background/90 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="game-card max-w-4xl w-full">
        <div className="text-center mb-6">
          <h2 className="font-display text-3xl md:text-4xl text-primary mb-2">SELECT YOUR NUMBERS</h2>
          <p className="text-muted-foreground">
            Pick 24 numbers for your card ({getSelectedCount()}/24 selected)
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex justify-center gap-3 mb-6">
          <Button onClick={randomizeCard} variant="outline" className="gap-2">
            <Shuffle className="w-4 h-4" />
            Random Card
          </Button>
        </div>

        {/* Card Preview & Selection */}
        <div className="grid grid-cols-5 gap-2 mb-6">
          {/* Headers */}
          {BINGO_LETTERS.map((letter, i) => (
            <div key={letter} className="bingo-header h-12">
              {letter}
            </div>
          ))}
          
          {/* Grid - transpose to show correctly */}
          {Array(5).fill(null).map((_, row) => (
            BINGO_LETTERS.map((_, col) => {
              const isFree = row === 2 && col === 2;
              const selectedNum = selectedNumbers[col][row];
              const isActive = activeCell?.col === col && activeCell?.row === row;
              
              return (
                <div
                  key={`${col}-${row}`}
                  onClick={() => !isFree && setActiveCell(isActive ? null : { col, row })}
                  className={`
                    aspect-square flex items-center justify-center rounded-lg cursor-pointer
                    transition-all duration-200 font-display text-xl
                    ${isFree 
                      ? 'bg-primary text-primary-foreground' 
                      : selectedNum !== null
                        ? 'bg-secondary text-foreground border-2 border-primary'
                        : 'bg-muted text-muted-foreground border-2 border-dashed border-border hover:border-primary'
                    }
                    ${isActive ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''}
                  `}
                >
                  {isFree ? 'FREE' : selectedNum ?? '?'}
                </div>
              );
            })
          ))}
        </div>

        {/* Number Picker */}
        {activeCell && (
          <div className="bg-secondary/50 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-lg text-foreground">
                Select number for {BINGO_LETTERS[activeCell.col]}-{activeCell.row + 1}
              </h3>
              {selectedNumbers[activeCell.col][activeCell.row] !== null && (
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => clearCell(activeCell.col, activeCell.row)}
                  className="text-accent hover:text-accent"
                >
                  <X className="w-4 h-4 mr-1" />
                  Clear
                </Button>
              )}
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-15 gap-2">
              {getColumnNumbers(activeCell.col).map(num => {
                const isSelected = selectedNumbers[activeCell.col][activeCell.row] === num;
                const isUsed = isNumberSelected(num) && !isSelected;
                
                return (
                  <button
                    key={num}
                    onClick={() => !isUsed && selectNumber(activeCell.col, activeCell.row, num)}
                    disabled={isUsed}
                    className={`
                      aspect-square rounded-lg font-display text-lg transition-all
                      ${isSelected 
                        ? 'bg-primary text-primary-foreground' 
                        : isUsed
                          ? 'bg-muted/50 text-muted-foreground cursor-not-allowed opacity-50'
                          : 'bg-card text-foreground hover:bg-primary/20 border border-border'
                      }
                    `}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 justify-center">
          <Button onClick={onCancel} variant="outline" size="lg">
            Cancel
          </Button>
          <Button 
            onClick={handleConfirm} 
            disabled={!isCardComplete()}
            className="btn-casino"
          >
            <Check className="w-5 h-5 mr-2" />
            Confirm & Place Bet
          </Button>
        </div>
      </div>
    </div>
  );
};
