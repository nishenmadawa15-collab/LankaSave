"use client";

import Link from "next/link";
import { Fragment } from "react";
import type { Locale } from "@/lib/i18n/locale";
import { localePath } from "@/lib/i18n/routes";
import { splitPlaceholders, type LegalBlock, type LegalDocument, type LegalUi } from "@/lib/legalContent";

export type LegalKind = "privacy" | "terms" | "disclaimer";

/**
 * The one sibling document each legal page offers at the foot of it.
 *
 * With three documents this is no longer a pair, and it stays one link each
 * rather than two on purpose: a reader who has reached the bottom of a legal
 * page is being offered somewhere to go next, not a site map. Privacy and terms
 * still point at each other, because that is the pair people check together;
 * the disclaimer sends them to privacy, which is the one with the obligations
 * in it.
 */
const OTHER: Record<LegalKind, { kind: LegalKind; href: string }> = {
  privacy: { kind: "terms", href: "/terms" },
  terms: { kind: "privacy", href: "/privacy" },
  disclaimer: { kind: "privacy", href: "/privacy" },
};

/**
 * One long-form document page: the privacy policy and terms of use, and the
 * trust pages (about, methodology, editorial policy, contact). The document, UI
 * strings and draft notices arrive from the server component, which reads only
 * this URL's language — so the other two translations never reach the browser.
 *
 * `kind` is set for the two legal documents only; they additionally carry the
 * draft notice, the translation note, the [[placeholder]] key, the version date
 * and a cross-link to each other. The trust pages have none of those: they are
 * plain prose with no legal effect and no placeholders left in them.
 */
export default function DocumentView({
  kind,
  locale,
  doc,
  ui,
  notices = [],
}: {
  kind?: LegalKind;
  locale: Locale;
  doc: LegalDocument;
  ui: LegalUi;
  /** The draft notice in all three languages, shown together at the top. */
  notices?: { locale: Locale; text: string }[];
}) {
  const path = (p = "/") => localePath(locale, p);
  const other = kind ? OTHER[kind] : null;
  const otherTitle = other?.kind === "privacy" ? ui.privacyLink : ui.termsLink;

  return (
    <div lang={locale === "en" ? undefined : locale}>
      <header className="bg-hero text-white">
        <div className="mx-auto max-w-3xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14">
          <Link
            href={path()}
            className="inline-flex min-h-11 items-center rounded-full bg-white/10 px-4 text-sm font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/20"
          >
            {ui.backHome}
          </Link>
          <h1 className="mt-6 text-3xl font-extrabold leading-tight sm:text-[2.6rem]">{doc.title}</h1>
          <p className="mt-4 text-base leading-relaxed text-white/80 sm:text-lg">{doc.summary}</p>
          {kind && (
            <p className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-gold">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
              {ui.lastUpdatedLabel}: {ui.lastUpdatedDate}
            </p>
          )}
        </div>
      </header>

      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        {/* Draft notice — the legal pages pass it, and always in all three languages. */}
        {notices.length > 0 && (
          <div
            role="note"
            className="space-y-1.5 rounded-xl border-2 border-dashed border-warn/60 bg-warn-soft px-4 py-3 text-sm font-semibold leading-relaxed text-warn"
          >
            {notices.map((notice) => (
              <p key={notice.locale} lang={notice.locale}>
                {notice.text}
              </p>
            ))}
          </div>
        )}

        {kind && ui.translationNote && (
          <p
            role="note"
            className="mt-4 rounded-xl border border-dashed border-gold/60 bg-surface-card px-4 py-3 text-sm leading-relaxed text-ink-muted"
          >
            {ui.translationNote}
          </p>
        )}

        {kind && (
          <p className="mt-4 text-xs leading-relaxed text-ink-muted">
            <mark className="rounded bg-gold/30 px-1 text-ink">[…]</mark> {ui.placeholderNote}
          </p>
        )}

        <section aria-labelledby="legal-in-short" className="mt-10 rounded-2xl border border-border-soft bg-accent-soft/60 p-5 sm:p-6">
          <h2 id="legal-in-short" className="text-lg font-bold text-ink">
            {ui.inShort}
          </h2>
          <ul className="mt-3 space-y-2">
            {doc.highlights.map((item, i) => (
              <li key={i} className="flex gap-2.5 text-[0.98rem] leading-relaxed text-ink-muted">
                <CheckIcon />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <nav aria-labelledby="legal-toc" className="mt-10">
          <h2 id="legal-toc" className="text-sm font-bold uppercase tracking-wide text-ink-muted">
            {ui.onThisPage}
          </h2>
          <ol className="mt-2 grid gap-x-6 sm:grid-cols-2">
            {doc.sections.map((section, i) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="flex min-h-10 items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  <span className="tabular-nums w-5 shrink-0 text-ink-muted">{i + 1}.</span>
                  {section.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-12 space-y-10">
          {doc.sections.map((section, i) => (
            <section key={section.id} id={section.id} className="defer-layout-short" aria-labelledby={`${section.id}-heading`}>
              <h2
                id={`${section.id}-heading`}
                className="border-l-4 border-gold pl-4 text-xl font-bold text-ink sm:text-2xl"
              >
                <span className="tabular-nums">{i + 1}.</span> {section.heading}
              </h2>
              <div className="mt-3 space-y-3">
                {section.blocks.map((block, j) => (
                  <Block key={j} block={block} />
                ))}
              </div>
            </section>
          ))}
        </div>

        {other && (
          <div className="mt-14 flex flex-wrap items-center gap-3 border-t border-border-soft pt-8">
            <span className="text-sm text-ink-muted">{ui.alsoRead}:</span>
            <Link
              href={path(other.href)}
              className="inline-flex min-h-11 items-center rounded-full border border-border-soft bg-surface-card px-5 text-sm font-semibold text-primary transition-colors hover:border-primary/40 hover:bg-accent-soft"
            >
              {otherTitle}
            </Link>
          </div>
        )}
      </article>
    </div>
  );
}

function Block({ block }: { block: LegalBlock }) {
  if (typeof block === "string") {
    return (
      <p className="text-[1.02rem] leading-relaxed text-ink-muted">
        <RichText text={block} />
      </p>
    );
  }
  return (
    <ul className="list-disc space-y-2 pl-6 text-[1.02rem] leading-relaxed text-ink-muted marker:text-primary">
      {block.list.map((item, i) => (
        <li key={i}>
          <RichText text={item} />
        </li>
      ))}
    </ul>
  );
}

/** Renders [[placeholder]] markers as highlighted text so reviewers can't miss them. */
export function RichText({ text }: { text: string }) {
  return (
    <>
      {splitPlaceholders(text).map((part, i) =>
        part.placeholder ? (
          <mark key={i} className="rounded bg-gold/30 px-1 font-semibold text-ink">
            {part.text}
          </mark>
        ) : (
          <Fragment key={i}>{part.text}</Fragment>
        ),
      )}
    </>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-primary">
      <circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.15" />
      <path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
