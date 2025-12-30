import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { BalanceProvider } from "@/contexts/BalanceContext";
import { GameHistoryProvider } from "@/contexts/GameHistoryContext";
import { TelegramProvider } from "@/contexts/TelegramContext";
import { GameProvider } from "@/contexts/GameContext";
import Index from "./pages/Index";
import Deposit from "./pages/Deposit";
import History from "./pages/History";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TelegramProvider>
      <TooltipProvider>
        <BalanceProvider>
          <GameProvider>
            <GameHistoryProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter
              future={{
                v7_startTransition: true,
                v7_relativeSplatPath: true,
              }}
            >
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/deposit" element={<Deposit />} />
                <Route path="/history" element={<History />} />
                <Route path="/profile" element={<Profile />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
            </GameHistoryProvider>
          </GameProvider>
        </BalanceProvider>
      </TooltipProvider>
    </TelegramProvider>
  </QueryClientProvider>
);

export default App;
