// Locale-aware formatting helpers for the account UI.

import type { Locale } from "@/lib/i18n/locale";

const INTL_LOCALE: Record<Locale, string> = { en: "en-LK", si: "si-LK", ta: "ta-LK" };

export function intlLocale(locale: Locale): string {
  return INTL_LOCALE[locale];
}

/** "8 Oct 2026" in the visitor's language; "—" for missing or invalid dates. */
export function formatShortDate(value: string | Date | null | undefined, locale: Locale): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  try {
    return new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "short", year: "numeric" }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

/** First word of a display name, for greetings and the header menu. */
export function firstName(name: string | null | undefined, fallback = ""): string {
  const first = (name ?? "").trim().split(/\s+/)[0] ?? "";
  if (!first) return fallback;
  return first.length > 24 ? `${first.slice(0, 23)}…` : first;
}

/** One-character avatar initial (first grapheme, so Sinhala and Tamil letters stay whole). */
export function initialOf(name: string | null | undefined, email?: string | null): string {
  const source = (name ?? "").trim() || (email ?? "").trim();
  if (!source) return "?";
  let first = source[0];
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segment = new Intl.Segmenter().segment(source)[Symbol.iterator]().next().value;
    if (segment) first = segment.segment;
  }
  return first.toLocaleUpperCase();
}
