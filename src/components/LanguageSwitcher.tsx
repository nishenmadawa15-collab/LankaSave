"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_LABELS } from "@/lib/i18n/locale";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { swapLocale } from "@/lib/i18n/routes";
import { useDictionary } from "@/lib/i18n/useDictionary";

const buttonClass = "min-h-10 whitespace-nowrap rounded-full px-3 text-xs font-semibold transition-colors";

export default function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale } = useLocale();
  const pathname = usePathname();
  const dict = useDictionary();

  // On the public pages the language IS the URL, so switching is a navigation —
  // which is also what makes each language crawlable. The account and auth pages
  // carry no locale segment; there, switching only changes the stored preference.
  const onLocalePath = LOCALES.some((code) => pathname === `/${code}` || pathname.startsWith(`/${code}/`));

  return (
    <div className={className} role="group" aria-label={dict.header.languageSwitcherLabel}>
      <div className="inline-flex items-center gap-0.5 rounded-full border border-border-control p-0.5">
        {LOCALES.map((code) => {
          const active = locale === code;
          const tone = active ? "bg-primary text-primary-foreground" : "text-ink-muted hover:text-ink";
          return onLocalePath ? (
            <Link
              key={code}
              href={swapLocale(pathname, code)}
              hrefLang={code}
              aria-current={active ? "true" : undefined}
              className={`${buttonClass} ${tone} inline-flex items-center`}
            >
              {LOCALE_LABELS[code]}
            </Link>
          ) : (
            <button
              key={code}
              type="button"
              onClick={() => setLocale(code)}
              aria-pressed={active}
              className={`${buttonClass} ${tone}`}
            >
              {LOCALE_LABELS[code]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
