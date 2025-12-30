import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

// Telegram WebApp types
interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  is_premium?: boolean;
  photo_url?: string;
}

interface TelegramWebApp {
  initData: string;
  initDataUnsafe: {
    user?: TelegramUser;
    auth_date?: number;
    hash?: string;
  };
  version: string;
  platform: string;
  colorScheme: 'light' | 'dark';
  themeParams: {
    bg_color?: string;
    text_color?: string;
    hint_color?: string;
    link_color?: string;
    button_color?: string;
    button_text_color?: string;
  };
  isExpanded: boolean;
  viewportHeight: number;
  viewportStableHeight: number;
  headerColor: string;
  backgroundColor: string;
  BackButton: {
    isVisible: boolean;
    onClick: (callback: () => void) => void;
    offClick: (callback: () => void) => void;
    show: () => void;
    hide: () => void;
  };
  MainButton: {
    text: string;
    color: string;
    textColor: string;
    isVisible: boolean;
    isActive: boolean;
    isProgressVisible: boolean;
    setText: (text: string) => void;
    onClick: (callback: () => void) => void;
    offClick: (callback: () => void) => void;
    show: () => void;
    hide: () => void;
    enable: () => void;
    disable: () => void;
    showProgress: (leaveActive?: boolean) => void;
    hideProgress: () => void;
    setParams: (params: { text?: string; color?: string; text_color?: string; is_active?: boolean; is_visible?: boolean }) => void;
  };
  HapticFeedback: {
    impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
    notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
    selectionChanged: () => void;
  };
  CloudStorage: {
    setItem: (key: string, value: string, callback?: (error: Error | null, success: boolean) => void) => void;
    getItem: (key: string, callback: (error: Error | null, value: string | null) => void) => void;
    getItems: (keys: string[], callback: (error: Error | null, values: Record<string, string>) => void) => void;
    removeItem: (key: string, callback?: (error: Error | null, success: boolean) => void) => void;
    removeItems: (keys: string[], callback?: (error: Error | null, success: boolean) => void) => void;
    getKeys: (callback: (error: Error | null, keys: string[]) => void) => void;
  };
  ready: () => void;
  expand: () => void;
  close: () => void;
  sendData: (data: string) => void;
  openLink: (url: string, options?: { try_instant_view?: boolean }) => void;
  openTelegramLink: (url: string) => void;
  openInvoice: (url: string, callback?: (status: string) => void) => void;
  showPopup: (params: { title?: string; message: string; buttons?: Array<{ id?: string; type?: 'default' | 'ok' | 'close' | 'cancel' | 'destructive'; text: string }> }, callback?: (id: string) => void) => void;
  showAlert: (message: string, callback?: () => void) => void;
  showConfirm: (message: string, callback?: (confirmed: boolean) => void) => void;
  showScanQrPopup: (params: { text?: string }, callback?: (data: string) => void) => void;
  closeScanQrPopup: () => void;
  readTextFromClipboard: (callback?: (text: string) => void) => void;
  requestWriteAccess: (callback?: (granted: boolean) => void) => void;
  requestContact: (callback?: (granted: boolean) => void) => void;
}

interface TelegramContextType {
  webApp: TelegramWebApp | null;
  user: TelegramUser | null;
  phoneNumber: string | null;
  isTelegram: boolean;
  isLoading: boolean;
  requestPhoneNumber: (callback?: (phone: string | null) => void) => void;
}

const TelegramContext = createContext<TelegramContextType | undefined>(undefined);

declare global {
  interface Window {
    Telegram?: {
      WebApp: TelegramWebApp;
    };
  }
}

export const TelegramProvider = ({ children }: { children: ReactNode }) => {
  const [webApp, setWebApp] = useState<TelegramWebApp | null>(null);
  const [user, setUser] = useState<TelegramUser | null>(null);
  const [phoneNumber, setPhoneNumber] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if running in Telegram
    if (typeof window !== 'undefined' && window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      
      // Initialize Telegram WebApp
      tg.ready();
      tg.expand();

      setWebApp(tg);

      // Get user data
      const initData = tg.initDataUnsafe;
      if (initData.user) {
        setUser(initData.user);
        console.log('Telegram user loaded:', initData.user);
        
        // Check if phone number is available in initData
        // Note: Phone number may be available if user has shared contact info
        // It's typically in the format: user.phone_number (if available)
        const userData = initData.user as any;
        if (userData.phone_number) {
          setPhoneNumber(userData.phone_number);
        }
      }

      // Listen for contact sharing events
      // When user shares contact via requestContact, handle it here
      // Note: The actual implementation depends on Telegram's API

      setIsLoading(false);
    } else {
      // Not running in Telegram - set defaults for development
      setIsLoading(false);
    }
  }, []);

  // Function to request phone number (call this when user wants to share phone)
  const requestPhoneNumber = (callback?: (phone: string | null) => void) => {
    if (webApp) {
      webApp.requestContact((granted) => {
        if (granted) {
          // When user grants access, check if phone number is now available in initData
          const updatedInitData = webApp.initDataUnsafe;
          const userData = updatedInitData.user as any;
          
          if (userData?.phone_number) {
            setPhoneNumber(userData.phone_number);
            if (callback) {
              callback(userData.phone_number);
            }
          } else {
            // Phone number might be available through contact picker result
            // Note: This requires additional handling based on Telegram's contact sharing API
            console.log('Contact access granted, but phone number not immediately available');
            if (callback) {
              callback(null);
            }
          }
        } else {
          if (callback) callback(null);
        }
      });
    } else {
      if (callback) callback(null);
    }
  };

  const isTelegram = webApp !== null;

  return (
    <TelegramContext.Provider value={{ 
      webApp, 
      user, 
      phoneNumber, 
      isTelegram, 
      isLoading,
      requestPhoneNumber
    }}>
      {children}
    </TelegramContext.Provider>
  );
};

export const useTelegram = () => {
  const context = useContext(TelegramContext);
  if (!context) {
    throw new Error('useTelegram must be used within a TelegramProvider');
  }
  return context;
};

