interface BallCallerProps {
  currentBall: number | null;
  getBingoLetter: (num: number) => string;
}

export const BallCaller = ({ currentBall, getBingoLetter }: BallCallerProps) => {
  return (
    <div className="flex flex-col items-center gap-4">
      <h2 className="font-display text-2xl md:text-3xl text-foreground/80 tracking-wider">
        CURRENT BALL
      </h2>
      
      <div className="relative">
        {currentBall ? (
          <div 
            key={currentBall} 
            className="ball ball-current animate-pulse-glow"
          >
            <div className="flex flex-col items-center">
              <span className="text-lg md:text-xl opacity-70">
                {getBingoLetter(currentBall)}
              </span>
              <span>{currentBall}</span>
            </div>
          </div>
        ) : (
          <div className="ball ball-current opacity-30">
            <span className="text-2xl">?</span>
          </div>
        )}
      </div>
    </div>
  );
};
