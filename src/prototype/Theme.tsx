import { useLayoutEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ThemeContext, type Theme } from "./ThemeContext";

/** Appearance stays in memory, independently of tender and document state. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("pastel");
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  const toggleTheme = () => {
    const change = () => setTheme((current) => current === "pastel" ? "classic" : "pastel");
    if (document.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Cross-fade colors, including gradients, without animating layout or size.
      document.startViewTransition(() => flushSync(change));
    } else {
      change();
    }
  };
  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

