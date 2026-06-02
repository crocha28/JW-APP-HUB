import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type ThemeChoice = "auto" | "claro" | "escuro";

interface ThemePrefs {
  theme: ThemeChoice;
  largeText: boolean;
  highContrast: boolean;
}

interface ThemeContextValue extends ThemePrefs {
  setTheme: (t: ThemeChoice) => void;
  setLargeText: (v: boolean) => void;
  setHighContrast: (v: boolean) => void;
}

const STORAGE_KEY = "jw-app:prefs";
const ThemeContext = createContext<ThemeContextValue | null>(null);

function loadPrefs(): ThemePrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { theme: "auto", largeText: false, highContrast: false, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return { theme: "auto", largeText: false, highContrast: false };
}

function resolveDark(theme: ThemeChoice): boolean {
  if (theme === "escuro") return true;
  if (theme === "claro") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<ThemePrefs>(loadPrefs);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  }, [prefs]);

  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      root.classList.toggle("dark", resolveDark(prefs.theme));
      root.classList.toggle("text-[17px]", prefs.largeText);
      root.style.fontSize = prefs.largeText ? "18px" : "16px";
      root.dataset.contrast = prefs.highContrast ? "high" : "normal";
    };
    apply();
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    if (prefs.theme === "auto") {
      mql.addEventListener("change", apply);
      return () => mql.removeEventListener("change", apply);
    }
  }, [prefs]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      ...prefs,
      setTheme: (theme) => setPrefs((p) => ({ ...p, theme })),
      setLargeText: (largeText) => setPrefs((p) => ({ ...p, largeText })),
      setHighContrast: (highContrast) => setPrefs((p) => ({ ...p, highContrast })),
    }),
    [prefs],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme deve ser usado dentro de ThemeProvider");
  return ctx;
}
