import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { RegionMode } from "./festival-types";

type ThemeMode = "light" | "dark";

interface AppPreferencesContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  region: RegionMode;
  setRegion: (region: RegionMode) => void;
}

const AppPreferencesContext = createContext<AppPreferencesContextValue | null>(null);

const THEME_KEY = "tera-parba:theme:v1";
const REGION_KEY = "tera-parba:region:v1";

export function AppPreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [region, setRegionState] = useState<RegionMode>("india");

  useEffect(() => {
    const savedTheme = window.localStorage.getItem(THEME_KEY);
    const initialTheme: ThemeMode =
      savedTheme === "dark" || savedTheme === "light"
        ? savedTheme
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    setTheme(initialTheme);
    document.documentElement.classList.toggle("dark", initialTheme === "dark");

    const savedRegion = window.localStorage.getItem(REGION_KEY);
    if (savedRegion === "abroad" || savedRegion === "india") {
      setRegionState(savedRegion);
    }
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      window.localStorage.setItem(THEME_KEY, next);
      document.documentElement.classList.toggle("dark", next === "dark");
      return next;
    });
  };

  const setRegion = (next: RegionMode) => {
    setRegionState(next);
    window.localStorage.setItem(REGION_KEY, next);
  };

  return (
    <AppPreferencesContext.Provider value={{ theme, toggleTheme, region, setRegion }}>
      {children}
    </AppPreferencesContext.Provider>
  );
}

export function useAppPreferences() {
  const ctx = useContext(AppPreferencesContext);
  if (!ctx) {
    throw new Error("useAppPreferences must be used within AppPreferencesProvider");
  }
  return ctx;
}