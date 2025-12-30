interface CalledNumbersProps {
  calledNumbers: number[];
  getBingoLetter: (num: number) => string;
}

export const CalledNumbers = ({ calledNumbers, getBingoLetter }: CalledNumbersProps) => {
  const recentNumbers = [...calledNumbers].reverse().slice(0, 12);

  return (
    <div className="game-card">
      <h3 className="font-display text-xl md:text-2xl text-foreground/80 mb-4 tracking-wider text-center">
        CALLED NUMBERS ({calledNumbers.length}/75)
      </h3>
      
      <div className="flex flex-wrap gap-2 justify-center min-h-[60px]">
        {recentNumbers.length === 0 ? (
          <p className="text-muted-foreground text-sm">No numbers called yet</p>
        ) : (
          recentNumbers.map((num, index) => (
            <div
              key={num}
              className={`
                ball ball-called
                ${index === 0 ? 'ring-2 ring-primary ring-offset-2 ring-offset-card' : ''}
              `}
              style={{
                opacity: 1 - index * 0.06,
              }}
            >
              <span className="text-xs opacity-60">{getBingoLetter(num)}</span>
              <span className="ml-0.5">{num}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
