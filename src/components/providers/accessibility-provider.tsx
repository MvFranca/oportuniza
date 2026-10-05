"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";

import { useLocalStorage } from "@/lib/use-local-storage";

const FONT_STEPS = [87.5, 100, 112.5, 125, 150] as const;

type AccessibilityState = {
  fontScale: number;
  highContrast: boolean;
  increaseFont: () => void;
  decreaseFont: () => void;
  resetFont: () => void;
  toggleHighContrast: () => void;
};

const AccessibilityContext = createContext<AccessibilityState | null>(null);

function applyAccessibility(fontScale: number, highContrast: boolean) {
  if (typeof document === "undefined") {
    return;
  }

  const root = document.documentElement;
  root.style.setProperty("--tamanho-fonte", `${fontScale}%`);
  root.classList.toggle("high-contrast", highContrast);
}

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [fontScale, setFontScale] = useLocalStorage<number>("font-scale", 100);
  const [highContrast, setHighContrast] = useLocalStorage<boolean>(
    "high-contrast",
    false,
  );

  useEffect(() => {
    applyAccessibility(fontScale, highContrast);
  }, [fontScale, highContrast]);

  const increaseFont = useCallback(() => {
    setFontScale((current) => {
      const index = FONT_STEPS.findIndex((step) => step === current);
      return FONT_STEPS[Math.min(index + 1, FONT_STEPS.length - 1)] ?? current;
    });
  }, [setFontScale]);

  const decreaseFont = useCallback(() => {
    setFontScale((current) => {
      const index = FONT_STEPS.findIndex((step) => step === current);
      return FONT_STEPS[Math.max(index - 1, 0)] ?? current;
    });
  }, [setFontScale]);

  const resetFont = useCallback(() => {
    setFontScale(100);
  }, [setFontScale]);

  const toggleHighContrast = useCallback(() => {
    setHighContrast((current) => !current);
  }, [setHighContrast]);

  const value = useMemo(
    () => ({
      fontScale,
      highContrast,
      increaseFont,
      decreaseFont,
      resetFont,
      toggleHighContrast,
    }),
    [
      fontScale,
      highContrast,
      increaseFont,
      decreaseFont,
      resetFont,
      toggleHighContrast,
    ],
  );

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);

  if (!context) {
    throw new Error(
      "useAccessibility deve ser usado dentro de AccessibilityProvider.",
    );
  }

  return context;
}
