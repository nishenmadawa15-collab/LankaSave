// Locale-aware formatting helpers for the account UI.

import type { Locale } from "@/lib/i18n/locale";

const INTL_LOCALE: Record<Locale, string> = { en: "en-LK", si: "si-LK", ta: "ta-LK" };

export function intlLocale(locale: Locale): string {
  return INTL_LOCALE[locale];
}

/**
 * Sinhala month names, because CLDR's are the wrong ones for a date.
 * `Intl.DateTimeFormat("si-LK")` answers with the traditional lunar months —
 * 9 June 2026 comes back as `2026 පොසොන් 9`, and December as `උඳුවප්`. Those are
 * poya months; a date on a Sri Lankan Sinhala page is written with the
 * Gregorian names, as the Central Bank's own Sinhala pages do ("වෙළඳපොළ
 * මෙහෙයුම් වාර්තාව - 2026 ජුනි", cbsl.gov.lk/si/node/20687).
 *
 * Tamil is left to CLDR: `ta-LK` gives `9 ஜூன், 2026`, which is readable and
 * matches the hardcoded month names in the Tamil copy. The Central Bank's Tamil
 * register prefers `யூன்`; switching would mean changing both together.
 */
const SI_MONTHS = [
  "ජනවාරි",
  "පෙබරවාරි",
  "මාර්තු",
  "අප්‍රේල්",
  "මැයි",
  "ජුනි",
  "ජූලි",
  "අගෝස්තු",
  "සැප්තැම්බර්",
  "ඔක්තෝබර්",
  "නොවැම්බර්",
  "දෙසැම්බර්",
];

/** "8 Oct 2026" in the visitor's language; "—" for missing or invalid dates. */
export function formatShortDate(value: string | Date | null | undefined, locale: Locale): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  if (locale === "si") return `${date.getFullYear()} ${SI_MONTHS[date.getMonth()]} ${date.getDate()}`;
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
