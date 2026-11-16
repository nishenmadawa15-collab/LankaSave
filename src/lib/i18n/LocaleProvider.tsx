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

/**
 * `initialLocale` is the locale segment of the URL on the public pages: the
 * address is the source of truth there, so those pages render in the right
 * language on the server and are indexable per language. The account and auth
 * pages carry no locale in their URL (they are noindex) and fall back to the
 * visitor's saved preference, picked up once mounted.
 */
export function LocaleProvider({ initialLocale, children }: { initialLocale?: Locale; children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale ?? "en");

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (initialLocale) return;
    try {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isLocale(saved)) setLocaleState(saved);
    } catch {
      // localStorage unavailable — stay on the default
    }
  }, [initialLocale]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Remember the language the URL put us in, so the account pages (which have no
  // locale in their address) open in the same language.
  useEffect(() => {
    if (!initialLocale) return;
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, initialLocale);
    } catch {
      // ignore — e.g. storage disabled
    }
  }, [initialLocale]);

  // <html lang> drives the per-script fonts and line height in globals.css, and
  // tells screen readers which language to read the page in.
  //
  // ponytail: set on the client because <html> lives in the single root layout,
  // above the [locale] segment, so the server renders lang="en" for every page.
  // hreflang and the server-rendered translated copy are what search engines go
  // on. To fix it properly, split the app into two root layouts with route
  // groups ((public)/[locale] and (app)) and move <html> into each.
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
