"use client";

import { LOCALES, LOCALE_LABELS } from "@/lib/i18n/locale";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useDictionary } from "@/lib/i18n/useDictionary";

export default function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale } = useLocale();
  const dict = useDictionary();

  return (
    <div className={className} role="group" aria-label={dict.header.languageSwitcherLabel}>
      <div className="inline-flex items-center gap-0.5 rounded-full border border-border-soft p-0.5">
        {LOCALES.map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => setLocale(code)}
            aria-pressed={locale === code}
            className={`min-h-8 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold transition-colors ${
              locale === code ? "bg-primary text-primary-foreground" : "text-ink-muted hover:text-ink"
            }`}
          >
            {LOCALE_LABELS[code]}
          </button>
        ))}
      </div>
    </div>
  );
}
