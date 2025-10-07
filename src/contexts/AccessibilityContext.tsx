import { createContext, useContext, useEffect, useMemo, useState } from "react";

type AccessibilityContextValue = {
  fontScale: number;
  highContrast: boolean;
  increaseFont: () => void;
  decreaseFont: () => void;
  resetFont: () => void;
  toggleContrast: () => void;
};

const MIN_SCALE = 0.85;
const MAX_SCALE = 1.3;
const STEP = 0.05;
const FONT_STORAGE_KEY = "accessibility:fontScale";
const CONTRAST_STORAGE_KEY = "accessibility:highContrast";

const AccessibilityContext = createContext<AccessibilityContextValue | undefined>(undefined);

interface AccessibilityProviderProps {
  children: React.ReactNode;
}

export function AccessibilityProvider({ children }: AccessibilityProviderProps) {
  const [fontScale, setFontScale] = useState(1);
  const [highContrast, setHighContrast] = useState(false);

  // Load persisted preferences
  useEffect(() => {
    try {
      const storedScale = window.localStorage.getItem(FONT_STORAGE_KEY);
      const storedContrast = window.localStorage.getItem(CONTRAST_STORAGE_KEY);
      if (storedScale) {
        const parsed = Number.parseFloat(storedScale);
        if (!Number.isNaN(parsed)) {
          setFontScale(Math.min(MAX_SCALE, Math.max(MIN_SCALE, parsed)));
        }
      }
      if (storedContrast) {
        setHighContrast(storedContrast === "1");
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.warn("Falha ao carregar preferências de acessibilidade", error);
      }
    }
  }, []);

  // Apply font scale
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--font-scale", fontScale.toString());
    try {
      window.localStorage.setItem(FONT_STORAGE_KEY, fontScale.toString());
    } catch {
      /* noop */
    }
  }, [fontScale]);

  // Apply high contrast class
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("high-contrast", highContrast);
    try {
      window.localStorage.setItem(CONTRAST_STORAGE_KEY, highContrast ? "1" : "0");
    } catch {
      /* noop */
    }
  }, [highContrast]);

  const increaseFont = () => {
    setFontScale((current) => {
      const next = Math.min(MAX_SCALE, parseFloat((current + STEP).toFixed(2)));
      return next;
    });
  };

  const decreaseFont = () => {
    setFontScale((current) => {
      const next = Math.max(MIN_SCALE, parseFloat((current - STEP).toFixed(2)));
      return next;
    });
  };

  const resetFont = () => setFontScale(1);

  const toggleContrast = () => setHighContrast((current) => !current);

  const value = useMemo(
    () => ({
      fontScale,
      highContrast,
      increaseFont,
      decreaseFont,
      resetFont,
      toggleContrast,
    }),
    [fontScale, highContrast]
  );

  return <AccessibilityContext.Provider value={value}>{children}</AccessibilityContext.Provider>;
}

export function useAccessibilityContext() {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error("useAccessibilityContext deve ser usado dentro de AccessibilityProvider");
  }
  return ctx;
}
