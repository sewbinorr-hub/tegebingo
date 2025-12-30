import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Check if Telegram WebApp is available
if (typeof window !== 'undefined' && window.Telegram?.WebApp) {
  console.log('Telegram WebApp detected!');
  const tg = window.Telegram.WebApp;
  tg.ready();
  console.log('Telegram WebApp initialized');
}

createRoot(document.getElementById("root")!).render(<App />);
