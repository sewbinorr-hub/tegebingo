import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { useBalance, Transaction } from '@/contexts/BalanceContext';
import { useGameHistory } from '@/contexts/GameHistoryContext';
import { 
  History as HistoryIcon, 
  Trophy, 
  XCircle, 
  Clock, 
  TrendingUp, 
  TrendingDown,
  ArrowDownCircle,
  ArrowUpCircle,
  Loader2,
  CheckCircle2,
  Filter
} from 'lucide-react';

type FilterType = 'all' | 'deposit' | 'withdrawal' | 'game';

const History = () => {
  const { transactions } = useBalance();
  const { rounds } = useGameHistory();
  const [filter, setFilter] = useState<FilterType>('all');

  const getFilteredTransactions = () => {
    if (filter === 'all') return transactions;
    if (filter === 'deposit') return transactions.filter(t => t.type === 'deposit');
    if (filter === 'withdrawal') return transactions.filter(t => t.type === 'withdrawal');
    if (filter === 'game') return transactions.filter(t => t.type === 'bet' || t.type === 'win');
    return transactions;
  };

  const filteredTransactions = getFilteredTransactions();

  const stats = {
    totalDeposits: transactions.filter(t => t.type === 'deposit' && t.status === 'approved').reduce((sum, t) => sum + t.amount, 0),
    pendingDeposits: transactions.filter(t => t.type === 'deposit' && t.status === 'pending').length,
    totalWithdrawals: transactions.filter(t => t.type === 'withdrawal' && t.status === 'approved').reduce((sum, t) => sum + t.amount, 0),
    pendingWithdrawals: transactions.filter(t => t.type === 'withdrawal' && t.status === 'pending').length,
    totalWins: transactions.filter(t => t.type === 'win').reduce((sum, t) => sum + t.amount, 0),
    totalBets: transactions.filter(t => t.type === 'bet').reduce((sum, t) => sum + t.amount, 0),
  };

  const getStatusBadge = (status: Transaction['status']) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-yellow-500/20 text-yellow-500">
            <Loader2 className="w-3 h-3 animate-spin" />
            Pending
          </span>
        );
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-green-500/20 text-green-500">
            <CheckCircle2 className="w-3 h-3" />
            Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-red-500/20 text-red-500">
            <XCircle className="w-3 h-3" />
            Rejected
          </span>
        );
    }
  };

  const getTransactionIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'deposit':
        return <ArrowDownCircle className="w-5 h-5 text-green-500" />;
      case 'withdrawal':
        return <ArrowUpCircle className="w-5 h-5 text-orange-500" />;
      case 'win':
        return <Trophy className="w-5 h-5 text-primary" />;
      case 'bet':
        return <TrendingDown className="w-5 h-5 text-accent" />;
    }
  };

  const getTransactionLabel = (t: Transaction) => {
    switch (t.type) {
      case 'deposit':
        return `Deposit via ${t.method}`;
      case 'withdrawal':
        return `Withdrawal to ${t.method}`;
      case 'win':
        return `Won - ${t.details || 'Bingo'}`;
      case 'bet':
        return 'Game Bet';
    }
  };

  return (
    <Layout>
      <div className="min-h-screen py-4 px-3 sm:py-6 sm:px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-4 sm:mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-primary/20 mb-3">
              <HistoryIcon className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
            </div>
            <h1 className="font-display text-2xl sm:text-4xl text-primary mb-1">TRANSACTION HISTORY</h1>
            <p className="text-muted-foreground text-sm sm:text-base">Deposits, withdrawals & games</p>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-2 gap-2 sm:gap-4 mb-4 sm:mb-6">
            <div className="game-card p-3 sm:p-4 text-center">
              <div className="text-xl sm:text-2xl font-display text-green-500">{stats.totalDeposits} Br</div>
              <div className="text-xs sm:text-sm text-muted-foreground">Total Deposits</div>
              {stats.pendingDeposits > 0 && (
                <div className="text-xs text-yellow-500 mt-1">{stats.pendingDeposits} pending</div>
              )}
            </div>
            <div className="game-card p-3 sm:p-4 text-center">
              <div className="text-xl sm:text-2xl font-display text-orange-500">{stats.totalWithdrawals} Br</div>
              <div className="text-xs sm:text-sm text-muted-foreground">Total Withdrawals</div>
              {stats.pendingWithdrawals > 0 && (
                <div className="text-xs text-yellow-500 mt-1">{stats.pendingWithdrawals} pending</div>
              )}
            </div>
            <div className="game-card p-3 sm:p-4 text-center">
              <div className="text-xl sm:text-2xl font-display text-primary">{stats.totalWins} Br</div>
              <div className="text-xs sm:text-sm text-muted-foreground">Total Won</div>
            </div>
            <div className="game-card p-3 sm:p-4 text-center">
              <div className="text-xl sm:text-2xl font-display text-accent">{stats.totalBets} Br</div>
              <div className="text-xs sm:text-sm text-muted-foreground">Total Bet</div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1 sm:gap-2 mb-4 overflow-x-auto pb-2">
            <Filter className="w-4 h-4 text-muted-foreground shrink-0" />
            {(['all', 'deposit', 'withdrawal', 'game'] as FilterType[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
                  filter === f
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
                }`}
              >
                {f === 'all' ? 'All' : f === 'game' ? 'Games' : f.charAt(0).toUpperCase() + f.slice(1) + 's'}
              </button>
            ))}
          </div>

          {/* Transaction List */}
          <div className="game-card p-2 sm:p-4">
            <h2 className="font-display text-lg sm:text-xl text-foreground mb-3 px-2">Transactions</h2>
            
            {filteredTransactions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No transactions found
              </div>
            ) : (
              <div className="space-y-2">
                {filteredTransactions.map((t) => (
                  <div
                    key={t.id}
                    className={`flex items-center justify-between p-3 sm:p-4 rounded-lg ${
                      t.type === 'win' ? 'bg-green-500/10' : 
                      t.type === 'deposit' ? 'bg-green-500/5' :
                      t.type === 'withdrawal' ? 'bg-orange-500/5' : 
                      'bg-secondary/50'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full flex items-center justify-center ${
                        t.type === 'win' || t.type === 'deposit' ? 'bg-green-500/20' :
                        t.type === 'withdrawal' ? 'bg-orange-500/20' :
                        'bg-accent/20'
                      }`}>
                        {getTransactionIcon(t.type)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-foreground text-sm sm:text-base truncate">
                          {getTransactionLabel(t)}
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            <span className="truncate">{t.date}</span>
                          </div>
                          {(t.type === 'deposit' || t.type === 'withdrawal') && getStatusBadge(t.status)}
                        </div>
                        {t.type === 'withdrawal' && t.details && (
                          <div className="text-xs text-muted-foreground mt-0.5 truncate">
                            To: {t.details}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      <div className={`font-display text-base sm:text-lg ${
                        t.type === 'win' || t.type === 'deposit' ? 'text-green-500' : 
                        t.type === 'withdrawal' || t.type === 'bet' ? 'text-accent' : ''
                      }`}>
                        {t.type === 'win' || t.type === 'deposit' ? '+' : '-'}{t.amount} Br
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Game Bets & Numbers */}
          <div className="game-card p-2 sm:p-4 mt-4">
            <h2 className="font-display text-lg sm:text-xl text-foreground mb-3 px-2">Game Bets & Numbers</h2>
            {rounds.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground text-sm">
                No game rounds recorded yet. Place a bet to see your card numbers here.
              </div>
            ) : (
              <div className="space-y-3">
                {rounds.map((round) => (
                  <div
                    key={round.id}
                    className="p-3 sm:p-4 rounded-lg bg-secondary/60 border border-border/40"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div>
                        <div className="font-medium text-foreground text-sm sm:text-base">
                          {round.isCustom ? 'Custom Numbers Bet' : 'Random Card Bet'}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {round.timestamp}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-display text-base sm:text-lg text-primary">
                          {round.betAmount} Br
                        </div>
                      </div>
                    </div>
                    <div className="mt-1">
                      <div className="text-xs text-muted-foreground mb-1">
                        Numbers on card ({round.numbers.length}):
                      </div>
                      <div className="flex flex-wrap gap-1 text-xs sm:text-sm">
                        {round.numbers.map((n, idx) => (
                          <span
                            key={`${round.id}-${idx}`}
                            className="px-2 py-0.5 rounded-full bg-background/80 border border-border/50"
                          >
                            {n}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default History;
