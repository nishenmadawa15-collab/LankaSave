"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { m } from "framer-motion";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import HeroVisual from "@/components/home/HeroVisual";
import BusinessCollage from "@/components/home/BusinessCollage";
import ProductExplorer from "@/components/home/ProductExplorer";
import MotionProvider from "@/components/motion/MotionProvider";
import { Reveal, RevealItem } from "@/components/motion/Reveal";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { formatTemplate } from "@/lib/i18n/format";
import { useLocalePath } from "@/lib/i18n/useLocalePath";

// The wizard is the heaviest thing on the page (its own form state, chart and
// CSV export) and every word in it belongs to a control, not to the page's
// indexable copy — the headings, worked example and guide links below all render
// on the server either way. So it loads as its own chunk after the page is
// interactive, with a placeholder holding its space in the meantime.
const CalculatorWizard = dynamic(() => import("@/components/calculator/CalculatorWizard"), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden="true"
      className="min-h-[32rem] animate-pulse rounded-3xl border border-border-soft bg-surface-card shadow-lg shadow-primary/5"
    />
  ),
});

// The sticky bottom bar and back-to-top button render nothing at all until the
// hero has scrolled away, so there is no server HTML to lose and nothing to hold
// space for — loading them separately keeps their scroll tracking out of the
// homepage's first-load JS.
const FloatingActions = dynamic(() => import("@/components/home/FloatingActions"), { ssr: false });

const cardHover =
  "transition-all duration-300 motion-safe:hover:-translate-y-1.5 hover:shadow-xl hover:shadow-primary/10 hover:border-primary/40";

const scenarioRows = [
  { monthly: "LKR 5,000", share: "11.1%", zero: "16y 8m", eight: "10y 9m", ten: "10y 1m" },
  { monthly: "LKR 9,000", share: "20.0%", zero: "9y 4m", eight: "7y 1m", ten: "6y 8m" },
  { monthly: "LKR 10,000", share: "22.2%", zero: "8y 4m", eight: "6y 6m", ten: "6y 2m" },
  { monthly: "LKR 15,000", share: "33.3%", zero: "5y 7m", eight: "4y 8m", ten: "4y 6m" },
];

/** The guide links in the "learning" section, already in this page's language. */
export interface GuideCard {
  slug: string;
  title: string;
  readMinutes: number;
}

/**
 * `guideCards` arrives from the server component, which reads only this URL's
 * language — so the other two translations never reach the browser.
 */
export default function Home({ guideCards }: { guideCards: GuideCard[] }) {
  const dict = useDictionary();
  const path = useLocalePath();

  return (
    // The hero visual, the business collage, the rate explorer and the wizard all
    // animate with framer-motion, so its provider lives here rather than in the
    // root layout — the guides and legal pages then carry none of it.
    <MotionProvider>
      <SiteHeader />

      <main id="main-content" className="flex-1">
        {/* Hero — full-bleed brand band */}
        <section className="bg-hero relative overflow-hidden text-white">
          <HeroSwoosh />

          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-24 pt-10 sm:px-6 sm:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pb-32 lg:pt-20">
            <Reveal stagger={0.1}>
              <RevealItem>
                <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20 backdrop-blur">
                  <span className="h-2 w-2 rounded-full bg-gold" aria-hidden="true" />
                  {dict.hero.eyebrow}
                </p>
              </RevealItem>
              <RevealItem>
                <h1 className="mt-5 text-[2rem] font-bold leading-[1.15] sm:text-5xl lg:text-[3.25rem]">
                  {dict.hero.heading}
                </h1>
              </RevealItem>
              <RevealItem>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">{dict.hero.paragraph}</p>
              </RevealItem>
              <RevealItem className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href="#calculator"
                  className="group inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-gold px-7 py-3.5 text-base font-bold text-gold-foreground shadow-lg shadow-black/20 transition-all motion-safe:duration-150 hover:bg-gold-hover motion-safe:hover:-translate-y-0.5"
                >
                  {dict.hero.ctaPrimary}
                  <ArrowIcon />
                </a>
                <a
                  href="#how-it-works"
                  className="inline-flex min-h-13 items-center justify-center rounded-full px-7 py-3.5 text-base font-semibold text-white ring-1 ring-white/35 transition-all motion-safe:duration-150 hover:bg-white/10 motion-safe:hover:-translate-y-0.5"
                >
                  {dict.hero.ctaSecondary}
                </a>
              </RevealItem>
              <RevealItem>
                <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-white/85">
                  {[dict.hero.trustNoSignup, dict.hero.trustNoBankDetails, "සිංහල · English · தமிழ்"].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <CheckIcon className="text-gold" />
                      {item}
                    </li>
                  ))}
                </ul>
              </RevealItem>
              <RevealItem>
                <p className="mt-6 max-w-lg text-xs leading-relaxed text-white/60">{dict.hero.disclaimer}</p>
              </RevealItem>
            </Reveal>

            <Reveal delay={0.1} y={32} className="px-2 sm:px-6 lg:px-0">
              <HeroVisual badgeLine1={dict.hero.liveBadgeLine1} badgeLine2={dict.hero.liveBadgeLine2} />
            </Reveal>
          </div>

          {/* Curved hand-off into the page */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 80"
            preserveAspectRatio="none"
            className="absolute inset-x-0 bottom-[-1px] h-10 w-full sm:h-16"
          >
            <path d="M0 80V40C240 0 480 0 720 24s480 48 720 8v48z" fill="var(--surface)" />
          </svg>
        </section>

        {/* Calculator */}
        <section id="calculator" className="py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading title={dict.calculatorSection.heading} lead={dict.calculatorSection.paragraph} />

            <Reveal delay={0.1} className="mt-8">
              <div id="calculator-tool">
                <CalculatorWizard />
              </div>
            </Reveal>

            <Reveal className="mt-16 max-w-2xl">
              <h3 className="text-xl font-bold text-ink sm:text-2xl">{dict.calculatorSection.workedExampleHeading}</h3>
              <p className="mt-3 text-ink-muted">{dict.calculatorSection.workedExampleParagraph}</p>
            </Reveal>

            <Reveal className="mt-6 overflow-x-auto rounded-2xl border border-border-soft bg-surface-card shadow-sm">
              <table className="w-full min-w-[540px] border-collapse text-sm">
                <caption className="sr-only">{dict.calculatorSection.tableCaption}</caption>
                <thead>
                  <tr className="bg-primary text-left text-primary-foreground">
                    <th scope="col" className="px-4 py-3.5 font-semibold">
                      {dict.calculatorSection.tableHeaders.monthlySaving}
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-right font-semibold">
                      {dict.calculatorSection.tableHeaders.salaryShare}
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-right font-semibold">
                      {dict.calculatorSection.tableHeaders.at0}
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-right font-semibold">
                      {dict.calculatorSection.tableHeaders.at8}
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-right font-semibold">
                      {dict.calculatorSection.tableHeaders.at10}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {scenarioRows.map((row) => (
                    <tr
                      key={row.monthly}
                      className="border-t border-border-soft transition-colors even:bg-surface-sunken/60 hover:bg-accent-soft/60"
                    >
                      <td className="tabular-nums whitespace-nowrap px-4 py-3.5 font-semibold text-ink">{row.monthly}</td>
                      <td className="tabular-nums px-4 py-3.5 text-right text-ink-muted">{row.share}</td>
                      <td className="tabular-nums px-4 py-3.5 text-right text-ink-muted">{row.zero}</td>
                      <td className="tabular-nums px-4 py-3.5 text-right text-ink-muted">{row.eight}</td>
                      <td className="tabular-nums px-4 py-3.5 text-right font-semibold text-primary">{row.ten}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Reveal>
            <p className="mt-3 text-xs text-ink-muted">{dict.calculatorSection.tableFootnote}</p>

            {/* Business goals panel */}
            <Reveal className="mt-16 grid items-center gap-10 overflow-hidden rounded-3xl border border-border-soft bg-surface-card p-6 shadow-sm sm:p-10 lg:grid-cols-2 lg:gap-12">
              <div className="order-2 lg:order-1">
                <span className="block h-1 w-10 rounded-full bg-gold" aria-hidden="true" />
                <h3 className="mt-4 text-xl font-bold text-ink sm:text-2xl">{dict.calculatorSection.businessHeading}</h3>
                <p className="mt-3 leading-relaxed text-ink-muted">{dict.calculatorSection.businessParagraph}</p>
                <a
                  href="#calculator"
                  className="group mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary-hover"
                >
                  {dict.header.planMyGoal}
                  <ArrowIcon />
                </a>
              </div>
              <div className="order-1 lg:order-2">
                <BusinessCollage />
              </div>
            </Reveal>
          </div>
        </section>

        {/* Verified product explorer */}
        <section id="products" className="bg-surface-sunken py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading title={dict.products.heading} lead={dict.products.paragraph} />
            <Reveal className="mt-8">
              <ProductExplorer />
            </Reveal>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading title={dict.howItWorks.heading} lead={dict.howItWorks.paragraph} />

            <Reveal stagger={0.07} className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" as="ol">
              {dict.howItWorks.steps.map((step, index) => (
                <RevealItem
                  key={step.title}
                  as="li"
                  className={`group relative overflow-hidden rounded-2xl border border-border-soft bg-surface-card p-6 ${cardHover}`}
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gold transition-transform duration-500 group-hover:scale-x-100"
                  />
                  <span className="tabular-nums inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft text-lg font-extrabold text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                    {index + 1}
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-ink">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{step.detail}</p>
                </RevealItem>
              ))}
            </Reveal>
          </div>
        </section>

        {/* Learning guides */}
        <section id="learning" className="bg-surface-sunken py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading title={dict.learning.heading} lead={dict.learning.paragraph} />

            <Reveal stagger={0.05} className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" as="ul">
              {guideCards.map((guide) => (
                <RevealItem key={guide.slug} as="li">
                  <Link
                    href={path(`/guides/${guide.slug}`)}
                    className={`group flex h-full flex-col rounded-2xl border border-border-soft bg-surface-card p-5 ${cardHover}`}
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-primary">
                      <BookIcon />
                    </span>
                    <span className="mt-4 font-bold leading-snug text-ink">{guide.title}</span>
                    <span className="mt-auto flex items-center justify-between pt-4 text-xs font-medium text-ink-muted">
                      {formatTemplate(dict.learning.minRead, { n: guide.readMinutes })}
                      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border-soft text-primary transition-all duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                        <ArrowIcon />
                      </span>
                    </span>
                  </Link>
                </RevealItem>
              ))}
            </Reveal>
          </div>
        </section>

        {/* Reviews */}
        <section id="reviews" className="py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading title={dict.reviews.heading} />
            <Reveal className="mt-8">
              <div className="rounded-3xl border border-dashed border-border-soft bg-surface-card p-8 text-center sm:p-12">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-primary">
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6">
                    <path
                      d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <p className="mt-4 font-semibold text-ink">{dict.reviews.noReviews}</p>
                <p className="mt-2 text-sm text-ink-muted">{dict.reviews.noReviewsDetail}</p>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <SiteFooter reserveMobileBar />
      <FloatingActions />
    </MotionProvider>
  );
}

function SectionHeading({ title, lead }: { title: string; lead?: string }) {
  return (
    <Reveal className="max-w-2xl">
      <span className="block h-1 w-12 rounded-full bg-gold" aria-hidden="true" />
      <h2 className="mt-4 text-2xl font-bold text-ink sm:text-[2.1rem]">{title}</h2>
      {lead && <p className="mt-3 leading-relaxed text-ink-muted sm:text-lg">{lead}</p>}
    </Reveal>
  );
}

/** Sweeping gold/teal arcs behind the hero, drawn in on load. */
function HeroSwoosh() {
  const draw = (delay: number) => ({
    initial: { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { delay, duration: 1.8, ease: [0.22, 1, 0.36, 1] as const },
  });
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-60"
    >
      <m.path d="M-40 520C160 380 360 420 520 260S760 40 860 -20" fill="none" stroke="var(--gold)" strokeWidth="2" {...draw(0.2)} />
      <m.path d="M-40 580C200 440 400 500 560 320S800 100 900 40" fill="none" stroke="rgb(255 255 255 / 0.18)" strokeWidth="36" strokeLinecap="round" {...draw(0)} />
      <m.path d="M-60 460C120 330 320 340 470 200S700 -20 800 -60" fill="none" stroke="rgb(94 234 212 / 0.35)" strokeWidth="1.5" {...draw(0.4)} />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
    >
      <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`h-4 w-4 shrink-0 ${className}`}>
      <circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.2" />
      <path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BookIcon(): ReactNode {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
      <path
        d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}
