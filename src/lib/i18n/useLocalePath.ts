"use client";

import { useLocale } from "./LocaleProvider";
import { localePath } from "./routes";

/**
 * Builds links to the public pages in the language the visitor is reading:
 * `path("/guides")` → "/si/guides". Account and auth links have no locale
 * segment and stay written out as they are.
 */
export function useLocalePath(): (path?: string) => string {
  const { locale } = useLocale();
  return (path) => localePath(locale, path);
}
