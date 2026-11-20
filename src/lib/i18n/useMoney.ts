"use client";

import { formatLKR } from "@/lib/calculator";
import { useLocale } from "./LocaleProvider";

/**
 * Formats a rupee amount the way the page's own language writes it: `LKR` in
 * English, `රු.` in Sinhala, `ரூ.` in Tamil — the symbols Sri Lankan banks print
 * on their own pages. Digits stay grouped the Sri Lankan way in all three; see
 * formatLKR, which is also usable without a locale (the CSV export and the
 * emails keep `LKR`).
 */
export function useMoney(): (amount: number) => string {
  const { locale } = useLocale();
  return (amount: number) => formatLKR(amount, locale);
}
