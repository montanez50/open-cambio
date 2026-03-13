import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

type ThemeMode = "dark" | "light";

interface ThemeColors {
  primary: string;
  onPrimary: string;
}

export const COLOR_PRESETS: Record<string, ThemeColors> = {
  green: { primary: "#82E03A", onPrimary: "#00390A" },
  blue: { primary: "#6AB7FF", onPrimary: "#00315B" },
  violet: { primary: "#C77DFF", onPrimary: "#2D004F" },
  orange: { primary: "#FFB74D", onPrimary: "#3E2100" },
  pink: { primary: "#F48FB1", onPrimary: "#4A0020" },
  cyan: { primary: "#4DD0E1", onPrimary: "#003740" },
};

interface ThemeContextType {
  mode: ThemeMode;
  toggleMode: () => void;
  colorKey: string;
  setColorKey: (key: string) => void;
  presets: typeof COLOR_PRESETS;
  colors: ThemeColors;
  isDark: boolean;
  surface: string;
  onSurface: string;
  background: string;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>("dark");
  const [colorKey, setColorKeyState] = useState("green");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const [savedMode, savedColor] = await Promise.all([
        AsyncStorage.getItem("oc-theme-mode"),
        AsyncStorage.getItem("oc-theme-color"),
      ]);
      if (savedMode === "dark" || savedMode === "light") setMode(savedMode);
      if (savedColor && COLOR_PRESETS[savedColor]) setColorKeyState(savedColor);
      setLoaded(true);
    })();
  }, []);

  const toggleMode = () => {
    setMode((m) => {
      const next = m === "dark" ? "light" : "dark";
      AsyncStorage.setItem("oc-theme-mode", next);
      return next;
    });
  };

  const setColorKey = (key: string) => {
    setColorKeyState(key);
    AsyncStorage.setItem("oc-theme-color", key);
  };

  const isDark = mode === "dark";
  const colors = COLOR_PRESETS[colorKey] ?? COLOR_PRESETS.green;

  const value: ThemeContextType = {
    mode,
    toggleMode,
    colorKey,
    setColorKey,
    presets: COLOR_PRESETS,
    colors,
    isDark,
    surface: isDark ? "#1C1C1E" : "#FFFFFF",
    onSurface: isDark ? "#E6E1E5" : "#1C1B1F",
    background: isDark ? "#111111" : "#F5F5F5",
  };

  if (!loaded) return null;

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}
