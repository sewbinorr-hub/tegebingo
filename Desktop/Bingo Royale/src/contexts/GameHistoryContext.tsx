import { createContext, useContext, useState, ReactNode } from 'react';

export interface GameRound {
  id: string;
  timestamp: string;
  betAmount: number;
  isCustom: boolean;
  numbers: number[]; // flat list of numbers on the card (excluding FREE)
}

interface GameHistoryContextType {
  rounds: GameRound[];
  addRound: (round: Omit<GameRound, 'id' | 'timestamp'>) => void;
  clearHistory: () => void;
}

const GameHistoryContext = createContext<GameHistoryContextType | undefined>(undefined);

export const GameHistoryProvider = ({ children }: { children: ReactNode }) => {
  const [rounds, setRounds] = useState<GameRound[]>([]);

  const addRound: GameHistoryContextType['addRound'] = (round) => {
    const newRound: GameRound = {
      ...round,
      id: Date.now().toString(),
      timestamp: new Date().toLocaleString(),
    };

    setRounds(prev => {
      const updated = [newRound, ...prev];
      // Keep only the latest 20 rounds
      return updated.slice(0, 20);
    });
  };

  const clearHistory = () => {
    setRounds([]);
  };

  return (
    <GameHistoryContext.Provider value={{ rounds, addRound, clearHistory }}>
      {children}
    </GameHistoryContext.Provider>
  );
};

export const useGameHistory = () => {
  const ctx = useContext(GameHistoryContext);
  if (!ctx) {
    throw new Error('useGameHistory must be used within a GameHistoryProvider');
  }
  return ctx;
};


