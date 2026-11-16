"use client";

import Link from "next/link";
import { Reveal, RevealItem } from "@/components/motion/Reveal";
import { guides } from "@/lib/guides";
import { formatMinRead, guideUi, localizeGuide } from "@/lib/guidesI18n";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useLocalePath } from "@/lib/i18n/useLocalePath";

export default function GuideIndex() {
  const { locale } = useLocale();
  const path = useLocalePath();
  const ui = guideUi[locale];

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
          {guides.map((source) => {
            const guide = localizeGuide(source, locale);
            return (
              <RevealItem key={guide.slug}>
                <Link
                  href={path(`/guides/${guide.slug}`)}
                  className="group flex h-full flex-col rounded-2xl border border-border-soft bg-surface-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10"
                >
                  <h2 className="text-lg font-bold text-ink">{guide.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{guide.summary}</p>
                  <p className="mt-auto flex items-center justify-between pt-4 text-xs font-medium text-ink-muted">
                    {formatMinRead(locale, guide.readMinutes)}
                    <span aria-hidden="true" className="text-base text-primary transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </p>
                </Link>
              </RevealItem>
            );
          })}
        </Reveal>
      </section>
    </div>
  );
}
