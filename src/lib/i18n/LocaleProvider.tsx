"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Dictionary } from "./dictionary";
import { isLocale, LOCALE_STORAGE_KEY, type Locale } from "./locale";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: "en",
  setLocale: () => {},
});

/** Read by useDictionary(). Null only where a route forgot its LocaleProvider. */
export const DictionaryContext = createContext<Dictionary | null>(null);

/**
 * One lazy chunk per language. Only ever used on the account and auth pages,
 * which render in English and then move to the stored preference — the public
 * pages get the right language from the server, as a prop.
 */
const loadDictionary: Record<Locale, () => Promise<{ default: Dictionary }>> = {
  en: () => import("./dictionary.en"),
  si: () => import("./dictionary.si"),
  ta: () => import("./dictionary.ta"),
};

/**
 * `initialLocale` is the locale segment of the URL on the public pages: the
 * address is the source of truth there, so those pages render in the right
 * language on the server and are indexable per language. The account and auth
 * pages carry no locale in their URL (they are noindex) and fall back to the
 * visitor's saved preference, picked up once mounted.
 *
 * `dictionary` is the language the route rendered on the server — so the client
 * bundle carries no strings at all. When the visitor's language differs from it
 * (only possible where the URL has no locale segment), that language's strings
 * arrive as a separate chunk; until they do, the server's language stays on
 * screen, exactly as it did before the preference was read.
 */
export function LocaleProvider({
  initialLocale,
  dictionary,
  children,
}: {
  initialLocale?: Locale;
  dictionary: Dictionary;
  children: ReactNode;
}) {
  const serverLocale = initialLocale ?? "en";
  const [locale, setLocaleState] = useState<Locale>(serverLocale);
  const [loaded, setLoaded] = useState<{ locale: Locale; dictionary: Dictionary } | null>(null);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (initialLocale) return;
    // Only the 404 gets here with a language in its address: /si/a-stale-link.
    const fromPath = window.location.pathname.split("/")[1];
    if (isLocale(fromPath)) {
      setLocaleState(fromPath);
      return;
    }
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

  // Fetch the strings for a language the server did not render.
  useEffect(() => {
    if (locale === serverLocale) return;
    let current = true;
    loadDictionary[locale]().then((mod) => {
      if (current) setLoaded({ locale, dictionary: mod.default });
    });
    return () => {
      current = false;
    };
  }, [locale, serverLocale]);

  // <html lang> drives the per-script fonts and line height in globals.css, and
  // tells screen readers which language to read the page in. The root layouts
  // render it correctly (see src/app/rootDocument.tsx), so on the public pages
  // this is a no-op. It still earns its place on the account and auth pages:
  // their URL carries no locale, so they are served lang="en" and the language
  // only changes here — from storage on mount, or from the language switcher,
  // neither of which navigates.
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

  const dict = loaded && loaded.locale === locale ? loaded.dictionary : dictionary;

  return (
    <LocaleContext.Provider value={{ locale, setLocale }}>
      <DictionaryContext.Provider value={dict}>{children}</DictionaryContext.Provider>
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}
