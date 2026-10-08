"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { isLocale, LOCALE_STORAGE_KEY, type Locale } from "./locale";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: "en",
  setLocale: () => {},
});

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  // Server always renders "en"; pick up a saved preference once mounted, client-only
  // (same pattern as the calculator's draft restore — avoids a hydration mismatch).
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isLocale(saved)) setLocaleState(saved);
    } catch {
      // localStorage unavailable — stay on the default
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // <html lang> drives the per-script fonts and line height in globals.css, and
  // tells screen readers which language to read the page in.
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  function setLocale(next: Locale) {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // ignore — e.g. storage disabled
    }
  }

  return <LocaleContext.Provider value={{ locale, setLocale }}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}
