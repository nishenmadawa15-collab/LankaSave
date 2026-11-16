// URL shape for the public, indexable pages: every one lives under a locale
// segment (/en, /si, /ta) so each language has its own crawlable address and
// its own hreflang entry. "/" redirects to "/en". Account and auth pages are
// noindex and stay at the root, taking their language from the provider.
//
// Pure functions, so the rules can be unit-tested without a router.
import { isLocale, LOCALES, type Locale } from "./locale";

/** "/" → "/en"; "/guides" → "/si/guides". */
export function localePath(locale: Locale, path = "/"): string {
  if (!path || path === "/") return `/${locale}`;
  const withSlash = path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${withSlash}`;
}

/** Drops a leading locale segment: "/si/guides" → "/guides", "/account" → "/account". */
export function stripLocale(pathname: string): string {
  const match = /^\/([^/?#]+)(\/[^?#]*)?/.exec(pathname);
  if (!match || !isLocale(match[1])) return pathname || "/";
  return match[2] && match[2] !== "/" ? match[2] : "/";
}

/** The same page in another language, for the language switcher. */
export function swapLocale(pathname: string, locale: Locale): string {
  return localePath(locale, stripLocale(pathname));
}

/**
 * `alternates` for a page's metadata: its own canonical plus one hreflang entry
 * per language. `x-default` points at English, the fallback for a visitor whose
 * language we don't publish.
 */
export function alternatesFor(locale: Locale, path = "/") {
  const languages: Record<string, string> = {};
  for (const code of LOCALES) languages[code] = localePath(code, path);
  languages["x-default"] = localePath("en", path);
  return { canonical: localePath(locale, path), languages };
}
