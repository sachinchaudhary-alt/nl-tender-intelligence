import { createContext, useContext, useState, type ReactNode } from 'react';

interface AppState {
  selectedBidderId: string | null;
  setSelectedBidderId: (id: string | null) => void;
  selectedCategory: string | null;
  setSelectedCategory: (c: string | null) => void;
  copilotPrefill: string | null;
  setCopilotPrefill: (v: string | null) => void;
}

const AppStateContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [selectedBidderId, setSelectedBidderId] = useState<string | null>('bidder-alpha');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [copilotPrefill, setCopilotPrefill] = useState<string | null>(null);

  return (
    <AppStateContext.Provider
      value={{ selectedBidderId, setSelectedBidderId, selectedCategory, setSelectedCategory, copilotPrefill, setCopilotPrefill }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}
