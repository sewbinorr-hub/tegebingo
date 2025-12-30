import { createContext, useContext, useState, ReactNode } from 'react';

export type TransactionType = 'deposit' | 'withdrawal' | 'bet' | 'win';
export type TransactionStatus = 'pending' | 'approved' | 'rejected';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  status: TransactionStatus;
  date: string;
  method?: string;
  details?: string;
}

interface BalanceContextType {
  balance: number;
  transactions: Transaction[];
  addFunds: (amount: number) => void;
  deductFunds: (amount: number) => boolean;
  addWinnings: (amount: number) => void;
  addDepositRequest: (amount: number, method: string) => void;
  addWithdrawalRequest: (amount: number, method: string, details: string) => boolean;
}

const BalanceContext = createContext<BalanceContextType | undefined>(undefined);

// Mock initial transactions
const initialTransactions: Transaction[] = [
  { id: '1', type: 'deposit', amount: 500, status: 'approved', date: '2024-01-14 10:30', method: 'Telebirr' },
  { id: '2', type: 'bet', amount: 25, status: 'approved', date: '2024-01-15 14:15' },
  { id: '3', type: 'win', amount: 150, status: 'approved', date: '2024-01-15 14:30', details: 'Row 3' },
  { id: '4', type: 'deposit', amount: 250, status: 'pending', date: '2024-01-15 16:00', method: 'CBE Bank' },
  { id: '5', type: 'withdrawal', amount: 100, status: 'pending', date: '2024-01-15 17:00', method: 'Telebirr', details: '0912345678' },
];

export const BalanceProvider = ({ children }: { children: ReactNode }) => {
  const [balance, setBalance] = useState(500);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);

  const addFunds = (amount: number) => {
    setBalance(prev => prev + amount);
  };

  const deductFunds = (amount: number): boolean => {
    if (balance >= amount) {
      setBalance(prev => prev - amount);
      const newTransaction: Transaction = {
        id: Date.now().toString(),
        type: 'bet',
        amount,
        status: 'approved',
        date: new Date().toLocaleString(),
      };
      setTransactions(prev => [newTransaction, ...prev]);
      return true;
    }
    return false;
  };

  const addWinnings = (amount: number) => {
    setBalance(prev => prev + amount);
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      type: 'win',
      amount,
      status: 'approved',
      date: new Date().toLocaleString(),
    };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const addDepositRequest = (amount: number, method: string) => {
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      type: 'deposit',
      amount,
      status: 'pending',
      date: new Date().toLocaleString(),
      method,
    };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const addWithdrawalRequest = (amount: number, method: string, details: string): boolean => {
    if (balance >= amount) {
      // Don't deduct balance immediately - wait for approval
      // Balance will be deducted when withdrawal is approved
      const newTransaction: Transaction = {
        id: Date.now().toString(),
        type: 'withdrawal',
        amount,
        status: 'pending',
        date: new Date().toLocaleString(),
        method,
        details,
      };
      setTransactions(prev => [newTransaction, ...prev]);
      return true;
    }
    return false;
  };

  return (
    <BalanceContext.Provider value={{ 
      balance, 
      transactions, 
      addFunds, 
      deductFunds, 
      addWinnings, 
      addDepositRequest,
      addWithdrawalRequest
    }}>
      {children}
    </BalanceContext.Provider>
  );
};

export const useBalance = () => {
  const context = useContext(BalanceContext);
  if (!context) {
    throw new Error('useBalance must be used within a BalanceProvider');
  }
  return context;
};
