import { ReactNode } from 'react';
import { NavLink } from '@/components/NavLink';
import { useBalance } from '@/contexts/BalanceContext';
import { Wallet, History, User, Gamepad2 } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

const navItems = [
  { title: 'Play', url: '/', icon: Gamepad2 },
  { title: 'Deposit', url: '/deposit', icon: Wallet },
  { title: 'History', url: '/history', icon: History },
  { title: 'Profile', url: '/profile', icon: User },
];

export const Layout = ({ children }: LayoutProps) => {
  const { balance } = useBalance();
  
  return (
    <div className="min-h-screen pb-16 sm:pb-0">
      {/* Top Navigation - Desktop */}
      <nav className="hidden sm:block fixed top-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between h-14">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <span className="font-display text-lg text-primary-foreground">B</span>
              </div>
              <span className="font-display text-xl text-primary">BINGO</span>
            </div>

            {/* Nav Links */}
            <div className="flex items-center gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.url}
                  to={item.url}
                  end={item.url === '/'}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors text-sm"
                  activeClassName="bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
                >
                  <item.icon className="w-4 h-4" />
                  <span className="font-medium">{item.title}</span>
                </NavLink>
              ))}
            </div>

            {/* Balance Display */}
            <div className="flex items-center gap-1.5 bg-secondary rounded-lg px-2.5 py-1.5">
              <Wallet className="w-4 h-4 text-primary" />
              <span className="font-display text-base text-primary">{balance} Br</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Top Bar - Just balance */}
      <div className="sm:hidden fixed top-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center justify-between px-3 h-12">
          <div className="flex items-center gap-1.5">
            <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
              <span className="font-display text-sm text-primary-foreground">B</span>
            </div>
            <span className="font-display text-lg text-primary">BINGO</span>
          </div>
          <div className="flex items-center gap-1 bg-secondary rounded-lg px-2 py-1">
            <Wallet className="w-3.5 h-3.5 text-primary" />
            <span className="font-display text-sm text-primary">{balance} Br</span>
          </div>
        </div>
      </div>

      {/* Bottom Navigation - Mobile */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-sm border-t border-border">
        <div className="flex items-center justify-around h-14">
          {navItems.map((item) => (
            <NavLink
              key={item.url}
              to={item.url}
              end={item.url === '/'}
              className="flex flex-col items-center gap-0.5 px-4 py-1.5 text-muted-foreground transition-colors"
              activeClassName="text-primary"
            >
              <item.icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{item.title}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-14 sm:pt-16">
        {children}
      </main>
    </div>
  );
};
