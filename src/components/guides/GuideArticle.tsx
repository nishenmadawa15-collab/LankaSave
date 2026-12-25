"use client";

import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import type { Guide } from "@/lib/guides";
import type { Locale } from "@/lib/i18n/locale";
import { localePath } from "@/lib/i18n/routes";

/**
 * The guide and its UI strings arrive from the server component, which reads
 * only this URL's language — so the other two translations never reach the
 * browser.
 */
export default function GuideArticle({
  locale,
  guide,
  minRead,
  ui,
  translated,
  otherGuides,
}: {
  locale: Locale;
  guide: Guide;
  minRead: string;
  ui: {
    backToGuides: string;
    reviewNotice: string;
    disclaimer: string;
    moreGuides: string;
    sourcesHeading: string;
    checkedOn: string;
  };
  /** Whether a full translation of this guide exists in this locale. */
  translated: boolean;
  otherGuides: { slug: string; title: string }[];
}) {
  const path = (p = "/") => localePath(locale, p);

  return (
    <div lang={locale === "en" ? undefined : locale}>
      <header className="bg-hero text-white">
        <div className="mx-auto max-w-3xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14">
          <Link
            href={`${path()}#learning`}
            className="inline-flex min-h-11 items-center rounded-full bg-white/10 px-4 text-sm font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/20"
          >
            {ui.backToGuides}
          </Link>
          <div className="mt-6">
            <h1 className="text-3xl font-extrabold leading-tight sm:text-[2.6rem]">{guide.title}</h1>
            <p className="mt-4 text-base leading-relaxed text-white/80 sm:text-lg">{guide.summary}</p>
            <p className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-gold">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
              {minRead}
            </p>
          </div>
        </div>
      </header>

      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        {translated && (
          <p
            role="note"
            className="mb-10 rounded-xl border border-dashed border-gold/60 bg-surface-card px-4 py-3 text-sm leading-relaxed text-ink-muted"
          >
            {ui.reviewNotice}
          </p>
        )}

        <Reveal stagger={0.08} className="space-y-10">
          {guide.sections.map((section, sectionIndex) => (
            <section key={sectionIndex} className="defer-layout-short">
              <h2 className="border-l-4 border-gold pl-4 text-xl font-bold text-ink sm:text-2xl">{section.heading}</h2>
              <div className="mt-3 space-y-3">
                {section.body.map((paragraph, i) => (
                  <p key={i} className="text-[1.05rem] leading-relaxed text-ink-muted">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </Reveal>

        {guide.sources && guide.sources.length > 0 && (
          <section className="mt-12">
            <h2 className="border-l-4 border-gold pl-4 text-xl font-bold text-ink sm:text-2xl">{ui.sourcesHeading}</h2>
            {/* Publisher and read-date stay in the reader's language; the source's own
                title does not, because it is what they will see when they follow it. */}
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink-muted">
              {guide.sources.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    rel="noopener noreferrer nofollow"
                    target="_blank"
                    className="font-semibold text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary"
                  >
                    {source.title}
                  </a>
                  <span lang={locale === "en" ? undefined : locale}>
                    {" — "}
                    {source.publisher}, {ui.checkedOn.replace("{date}", source.checkedOn)}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        )}

        <div className="mt-12 rounded-2xl border border-border-soft bg-accent-soft/60 p-5 text-sm leading-relaxed text-ink-muted">
          {ui.disclaimer}
        </div>

        {otherGuides.length > 0 && (
          <div className="mt-14">
            <h2 className="text-lg font-bold text-ink">{ui.moreGuides}</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-3">
              {otherGuides.map((g) => (
                <li key={g.slug}>
                  <Link
                    href={path(`/guides/${g.slug}`)}
                    className="block h-full rounded-2xl border border-border-soft bg-surface-card p-4 text-sm font-semibold text-ink transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
                  >
                    {g.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </article>
    </div>
  );
}
