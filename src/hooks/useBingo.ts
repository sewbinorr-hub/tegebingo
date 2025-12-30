import { useState, useCallback, useEffect, useRef } from 'react';

export interface BingoCell {
  number: number | null;
  daubed: boolean;
  isFree: boolean;
}

export type BingoCard = BingoCell[][];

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

// Generate card from user-selected numbers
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

const DEFAULT_MAX_CALLS = 20;
const DEFAULT_CALL_INTERVAL = 1000; // ms

export interface UseBingoOptions {
  onNumberCalled?: (letter: string, number: number) => void;
  onWin?: () => void;
  onRoundEnd?: (won: boolean) => void;
  onRoundStart?: (card: BingoCard, isCustom: boolean) => void;
  /** Increase this when voice is enabled so speech can finish before the next call */
  callIntervalMs?: number;
  /** Maximum number of calls per round (default: 20) */
  maxCalls?: number;
}

export const useBingo = (options?: UseBingoOptions) => {
  const [card, setCard] = useState<BingoCard>(() => generateCard());
  const [calledNumbers, setCalledNumbers] = useState<number[]>([]);
  const [currentBall, setCurrentBall] = useState<number | null>(null);
  const [isWinner, setIsWinner] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const [winningPattern, setWinningPattern] = useState<string | null>(null);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [isRoundActive, setIsRoundActive] = useState(false);

  const intervalMs = options?.callIntervalMs ?? DEFAULT_CALL_INTERVAL;
  const maxCalls = options?.maxCalls ?? DEFAULT_MAX_CALLS;

  const getBingoLetter = (num: number): string => {
    const colIndex = Math.floor((num - 1) / 15);
    return BINGO_LETTERS[colIndex] || '';
  };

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
      optionsRef.current?.onRoundEnd?.(false);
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
    optionsRef.current?.onNumberCalled?.(letter, newNumber);

    // Auto-daub matching cells
    setCard(prevCard => {
      const newCard = prevCard.map(row =>
        row.map(cell =>
          cell.number === newNumber ? { ...cell, daubed: true } : cell
        )
      );

      const result = checkWin(newCard);
      if (result.won) {
        optionsRef.current?.onWin?.();
        setIsWinner(true);
        setWinningPattern(result.pattern);
        setIsAutoPlaying(false);
        setIsRoundActive(false);
      } else if (newCalledNumbers.length >= maxCalls) {
        // Round ended without win
        setIsGameOver(true);
        setIsAutoPlaying(false);
        setIsRoundActive(false);
        optionsRef.current?.onRoundEnd?.(false);
      }

      return newCard;
    });
  }, [calledNumbers, isWinner, isGameOver, checkWin]);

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
    const newCard = customNumbers ? generateCardFromSelection(customNumbers) : generateCard();

    setCard(newCard);
    setCalledNumbers([]);
    setCurrentBall(null);
    setIsWinner(false);
    setIsGameOver(false);
    setWinningPattern(null);
    setIsAutoPlaying(true);
    setIsRoundActive(true);
    optionsRef.current?.onRoundStart?.(newCard, !!customNumbers);
  }, []);

  const toggleAutoPlay = useCallback(() => {
    if (!isRoundActive) {
      startRound();
    } else {
      setIsAutoPlaying(prev => !prev);
    }
  }, [isRoundActive, startRound]);

  useEffect(() => {
    if (!isAutoPlaying || isWinner || isGameOver) return;

    const interval = setInterval(() => {
      callNumber();
    }, intervalMs);

    return () => clearInterval(interval);
  }, [isAutoPlaying, isWinner, isGameOver, callNumber, intervalMs]);

  return {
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
  };
};
