"use client";

import Link from "next/link";
import { Reveal, RevealItem } from "@/components/motion/Reveal";
import type { Locale } from "@/lib/i18n/locale";
import { localePath } from "@/lib/i18n/routes";

/** One card in the index, already in this page's language. */
export interface GuideCard {
  slug: string;
  title: string;
  summary: string;
  minRead: string;
}

/**
 * The copy arrives from the server component, which reads only this URL's
 * language — so the other two translations never reach the browser.
 */
export default function GuideIndex({
  locale,
  ui,
  cards,
}: {
  locale: Locale;
  ui: { learningGuides: string; indexIntro: string; reviewNotice: string };
  cards: GuideCard[];
}) {
  const path = (p: string) => localePath(locale, p);

  return (
    <div lang={locale === "en" ? undefined : locale}>
      <section className="bg-hero text-white">
        <div className="mx-auto max-w-5xl px-4 pb-14 pt-12 sm:px-6 sm:pb-20 sm:pt-16">
          <Reveal className="max-w-2xl">
            <span className="block h-1 w-12 rounded-full bg-gold" aria-hidden="true" />
            <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-5xl">{ui.learningGuides}</h1>
            <p className="mt-4 text-base leading-relaxed text-white/80 sm:text-lg">{ui.indexIntro}</p>
            {locale !== "en" && (
              <p className="mt-5 max-w-xl rounded-xl border border-white/25 bg-white/5 px-4 py-2.5 text-xs leading-relaxed text-white/80">
                {ui.reviewNotice}
              </p>
            )}
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        <Reveal stagger={0.07} className="grid gap-4 sm:grid-cols-2">
          {cards.map((guide) => (
            <RevealItem key={guide.slug}>
              <Link
                href={path(`/guides/${guide.slug}`)}
                className="group flex h-full flex-col rounded-2xl border border-border-soft bg-surface-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10"
              >
                <h2 className="text-lg font-bold text-ink">{guide.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{guide.summary}</p>
                <p className="mt-auto flex items-center justify-between pt-4 text-xs font-medium text-ink-muted">
                  {guide.minRead}
                  <span aria-hidden="true" className="text-base text-primary transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </p>
              </Link>
            </RevealItem>
          ))}
        </Reveal>
      </section>
    </div>
  );
}
