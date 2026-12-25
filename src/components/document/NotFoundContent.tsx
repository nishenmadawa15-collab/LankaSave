"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useDictionary } from "@/lib/i18n/useDictionary";

/** Body of the branded 404 page (translated on the client, like every page). */
export default function NotFoundContent() {
  const { locale } = useLocale();
  const t = useDictionary().legal.notFound;

  const links = [
    { href: "/", label: t.home, primary: true },
    { href: "/#calculator", label: t.calculator, primary: false },
    { href: "/guides", label: t.guides, primary: false },
  ];

  return (
    <section lang={locale === "en" ? undefined : locale} className="bg-hero relative overflow-hidden text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border-[28px] border-white/5"
      />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 left-1/4 h-64 w-64 rounded-full bg-gold/10 blur-3xl" />

      <div className="relative mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 sm:py-28">
        <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20">
          <span className="h-2 w-2 rounded-full bg-gold" aria-hidden="true" />
          {t.eyebrow}
        </p>
        <h1 className="mt-6 text-3xl font-extrabold leading-tight sm:text-5xl">{t.title}</h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">{t.body}</p>

        <ul className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={
                  link.primary
                    ? "inline-flex min-h-12 w-full items-center justify-center rounded-full bg-gold px-6 text-base font-bold text-gold-foreground shadow-lg shadow-black/20 transition-colors hover:bg-gold-hover sm:w-auto"
                    : "inline-flex min-h-12 w-full items-center justify-center rounded-full px-6 text-base font-semibold text-white ring-1 ring-white/35 transition-colors hover:bg-white/10 sm:w-auto"
                }
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
