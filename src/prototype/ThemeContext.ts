// Share the current appearance and theme switch.
import { createContext, useContext } from "react";

// Limit appearance choices to classic and pastel.
export type Theme = "classic" | "pastel";
// Share the appearance independently of tender data.
export const ThemeContext = createContext<{ theme: Theme; toggleTheme: () => void } | null>(null);

// Read the theme and require its provider.
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme requires ThemeProvider");
  return context;
}
