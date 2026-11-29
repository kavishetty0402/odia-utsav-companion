import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { RegionMode } from "./festival-types";

type ThemeMode = "light" | "dark";

interface AppPreferencesContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  region: RegionMode;
  setRegion: (region: RegionMode) => void;
  userName: string | null;
  showNamePrompt: boolean;
  saveUserName: (raw: string) => void;
  skipNamePrompt: () => void;
  clearUserName: () => void;
}

const AppPreferencesContext = createContext<AppPreferencesContextValue | null>(null);

const THEME_KEY = "tera-parba:theme:v1";
const REGION_KEY = "tera-parba:region:v1";
export const USER_NAME_KEY = "tera-parba:user-name:v1";
export const NAME_PROMPT_DONE_KEY = "tera-parba:name-prompt-done:v1";

const MAX_FIRST_NAME_LENGTH = 40;

export function normalizeFirstName(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const firstToken = trimmed.split(/\s+/)[0] ?? "";
  const cleaned = firstToken.slice(0, MAX_FIRST_NAME_LENGTH).trim();
  return cleaned || null;
}

export function AppPreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [region, setRegionState] = useState<RegionMode>("india");
  const [userName, setUserName] = useState<string | null>(null);
  const [showNamePrompt, setShowNamePrompt] = useState(false);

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

    const savedName = normalizeFirstName(window.localStorage.getItem(USER_NAME_KEY) ?? "");
    const promptDone = window.localStorage.getItem(NAME_PROMPT_DONE_KEY) === "1";
    setUserName(savedName);
    if (!promptDone && !savedName) {
      setShowNamePrompt(true);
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

  const saveUserName = (raw: string) => {
    const normalized = normalizeFirstName(raw);
    setUserName(normalized);
    if (normalized) {
      window.localStorage.setItem(USER_NAME_KEY, normalized);
    } else {
      window.localStorage.removeItem(USER_NAME_KEY);
    }
    window.localStorage.setItem(NAME_PROMPT_DONE_KEY, "1");
    setShowNamePrompt(false);
  };

  const skipNamePrompt = () => {
    window.localStorage.setItem(NAME_PROMPT_DONE_KEY, "1");
    setShowNamePrompt(false);
  };

  const clearUserName = () => {
    setUserName(null);
    window.localStorage.removeItem(USER_NAME_KEY);
    window.localStorage.setItem(NAME_PROMPT_DONE_KEY, "1");
    setShowNamePrompt(false);
  };

  return (
    <AppPreferencesContext.Provider
      value={{
        theme,
        toggleTheme,
        region,
        setRegion,
        userName,
        showNamePrompt,
        saveUserName,
        skipNamePrompt,
        clearUserName,
      }}
    >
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