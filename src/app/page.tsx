"use client";

import Image from "next/image";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import CalculatorWizard from "@/components/calculator/CalculatorWizard";
import { Reveal, RevealItem } from "@/components/motion/Reveal";
import { products, isNegativeRate } from "@/lib/products";
import { guides } from "@/lib/guides";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { formatTemplate } from "@/lib/i18n/dictionary";

const cardHover =
  "transition-all duration-300 motion-safe:hover:-translate-y-1.5 hover:shadow-lg hover:border-primary/40";

const scenarioRows = [
  { monthly: "LKR 5,000", share: "11.1%", zero: "16y 8m", eight: "10y 9m", ten: "10y 1m" },
  { monthly: "LKR 9,000", share: "20.0%", zero: "9y 4m", eight: "7y 1m", ten: "6y 8m" },
  { monthly: "LKR 10,000", share: "22.2%", zero: "8y 4m", eight: "6y 6m", ten: "6y 2m" },
  { monthly: "LKR 15,000", share: "33.3%", zero: "5y 7m", eight: "4y 8m", ten: "4y 6m" },
];

export default function Home() {
  const dict = useDictionary();

  return (
    <>
      <SiteHeader />

      <main id="main-content" className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:pb-24 lg:pt-20">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <Reveal stagger={0.12} className="order-1">
              <RevealItem>
                <h1 className="text-3xl font-bold leading-tight text-ink sm:text-4xl lg:text-5xl">
                  {dict.hero.heading}
                </h1>
              </RevealItem>
              <RevealItem>
                <p className="mt-4 max-w-xl text-base text-ink-muted sm:text-lg">{dict.hero.paragraph}</p>
              </RevealItem>
              <RevealItem className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href="#calculator"
                  className="inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-6 text-base font-semibold text-primary-foreground shadow-sm transition-all motion-safe:duration-150 hover:bg-primary-hover hover:shadow-md motion-safe:hover:-translate-y-0.5"
                >
                  {dict.hero.ctaPrimary}
                </a>
                <a
                  href="#how-it-works"
                  className="inline-flex min-h-12 items-center justify-center rounded-lg border border-border-soft px-6 text-base font-semibold text-ink transition-all motion-safe:duration-150 hover:bg-accent-soft motion-safe:hover:-translate-y-0.5"
                >
                  {dict.hero.ctaSecondary}
                </a>
              </RevealItem>
              <RevealItem>
                <p className="mt-6 text-xs text-ink-muted">{dict.hero.disclaimer}</p>
              </RevealItem>
            </Reveal>

            <Reveal delay={0.1} y={32} className="order-2">
              <div className="relative aspect-[3/2] w-full overflow-hidden rounded-2xl bg-accent-soft shadow-sm">
                <Image
                  src="/images/family-savings-hero.jpg"
                  alt="A Sri Lankan mother, father and daughter smiling together while reviewing a notebook and laptop at their coffee table"
                  fill
                  priority
                  sizes="(min-width: 1024px) 560px, 100vw"
                  className="object-cover"
                />
                <div className="pointer-events-none absolute -bottom-6 -left-4 flex items-center gap-3 rounded-2xl border border-border-soft bg-surface-card px-4 py-3 shadow-lg sm:-bottom-7 sm:-left-6">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-primary">
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6">
                      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
                      <circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" strokeWidth="2" />
                      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
                    </svg>
                  </span>
                  <div>
                    <p className="text-xs font-medium text-ink-muted">{dict.hero.liveBadgeLine1}</p>
                    <p className="text-sm font-bold text-ink">{dict.hero.liveBadgeLine2}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Calculator entry */}
        <section id="calculator" className="bg-accent-soft/60 py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal className="max-w-2xl">
              <h2 className="text-2xl font-bold text-ink sm:text-3xl">{dict.calculatorSection.heading}</h2>
              <p className="mt-3 text-ink-muted">{dict.calculatorSection.paragraph}</p>
            </Reveal>

            <Reveal delay={0.1} className="mt-8">
              <CalculatorWizard />
            </Reveal>

            <Reveal className="mt-14 max-w-2xl">
              <h3 className="text-xl font-bold text-ink">{dict.calculatorSection.workedExampleHeading}</h3>
              <p className="mt-3 text-ink-muted">{dict.calculatorSection.workedExampleParagraph}</p>
            </Reveal>

            <Reveal className="mt-6 overflow-x-auto rounded-2xl border border-border-soft bg-surface-card">
              <table className="w-full min-w-[520px] border-collapse text-sm">
                <caption className="sr-only">{dict.calculatorSection.tableCaption}</caption>
                <thead>
                  <tr className="border-b border-border-soft text-left">
                    <th scope="col" className="px-4 py-3 font-semibold text-ink">
                      {dict.calculatorSection.tableHeaders.monthlySaving}
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold text-ink">
                      {dict.calculatorSection.tableHeaders.salaryShare}
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold text-ink">
                      {dict.calculatorSection.tableHeaders.at0}
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold text-ink">
                      {dict.calculatorSection.tableHeaders.at8}
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold text-ink">
                      {dict.calculatorSection.tableHeaders.at10}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {scenarioRows.map((row) => (
                    <tr key={row.monthly} className="border-b border-border-soft last:border-0">
                      <td className="tabular-nums px-4 py-3 font-medium text-ink">{row.monthly}</td>
                      <td className="tabular-nums px-4 py-3 text-ink-muted">{row.share}</td>
                      <td className="tabular-nums px-4 py-3 text-ink-muted">{row.zero}</td>
                      <td className="tabular-nums px-4 py-3 text-ink-muted">{row.eight}</td>
                      <td className="tabular-nums px-4 py-3 text-ink-muted">{row.ten}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Reveal>
            <p className="mt-3 text-xs text-ink-muted">{dict.calculatorSection.tableFootnote}</p>

            {/* Business goals panel */}
            <Reveal className="mt-14 grid items-center gap-8 rounded-2xl border border-border-soft bg-surface-card p-6 sm:p-8 lg:grid-cols-2 lg:gap-12">
              <div className="order-2 lg:order-1">
                <h3 className="text-xl font-bold text-ink">{dict.calculatorSection.businessHeading}</h3>
                <p className="mt-3 text-ink-muted">{dict.calculatorSection.businessParagraph}</p>
              </div>
              <div className="order-1 lg:order-2">
                <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl bg-accent-soft shadow-sm">
                  <Image
                    src="/images/small-business-goals.jpg"
                    alt="A Sri Lankan stationery shop owner thinking ahead at his counter, with a notebook and laptop in front of him"
                    fill
                    sizes="(min-width: 1024px) 480px, 100vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Verified product explorer */}
        <section id="products" className="py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal className="max-w-2xl">
              <h2 className="text-2xl font-bold text-ink sm:text-3xl">{dict.products.heading}</h2>
              <p className="mt-3 text-ink-muted">{dict.products.paragraph}</p>
            </Reveal>

            <Reveal stagger={0.08} className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => {
                const isNegative = isNegativeRate(product.rate);
                return (
                <RevealItem
                  key={`${product.provider}-${product.category}`}
                  className={`flex flex-col rounded-xl border border-border-soft bg-surface-card p-5 ${cardHover}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-ink">{product.provider}</h3>
                      <p className="text-xs text-ink-muted">{product.category}</p>
                    </div>
                    <span
                      className={`tabular-nums shrink-0 rounded-full px-3 py-1 text-sm font-bold ${
                        isNegative
                          ? "bg-red-100 text-red-700"
                          : "bg-accent-soft text-primary"
                      }`}
                    >
                      {isNegative ? "▼ " : "▲ "}
                      {product.rate}
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-ink-muted">{product.basis}</p>
                  <p className="mt-3 text-xs font-medium text-ink-muted">{product.date}</p>
                  <p className="mt-2 text-xs text-ink-muted">{product.note}</p>
                </RevealItem>
                );
              })}
            </Reveal>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="bg-accent-soft/60 py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal className="max-w-2xl">
              <h2 className="text-2xl font-bold text-ink sm:text-3xl">{dict.howItWorks.heading}</h2>
              <p className="mt-3 text-ink-muted">{dict.howItWorks.paragraph}</p>
            </Reveal>

            <Reveal stagger={0.07} className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" as="ol">
              {dict.howItWorks.steps.map((step, index) => (
                <RevealItem
                  key={step.title}
                  as="li"
                  className={`rounded-xl border border-border-soft bg-surface-card p-5 ${cardHover}`}
                >
                  <span className="tabular-nums inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    {index + 1}
                  </span>
                  <h3 className="mt-3 font-semibold text-ink">{step.title}</h3>
                  <p className="mt-1 text-sm text-ink-muted">{step.detail}</p>
                </RevealItem>
              ))}
            </Reveal>
          </div>
        </section>

        {/* Learning guides */}
        <section id="learning" className="py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal className="max-w-2xl">
              <h2 className="text-2xl font-bold text-ink sm:text-3xl">{dict.learning.heading}</h2>
              <p className="mt-3 text-ink-muted">{dict.learning.paragraph}</p>
            </Reveal>

            <Reveal stagger={0.05} className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" as="ul">
              {guides.map((guide) => (
                <RevealItem key={guide.slug} as="li">
                  <Link
                    href={`/guides/${guide.slug}`}
                    className={`block h-full rounded-xl border border-border-soft bg-surface-card px-5 py-4 ${cardHover}`}
                  >
                    <span className="text-sm font-medium text-ink">{guide.title}</span>
                    <span className="mt-1.5 block text-xs text-ink-muted">
                      {formatTemplate(dict.learning.minRead, { n: guide.readMinutes })}
                    </span>
                  </Link>
                </RevealItem>
              ))}
            </Reveal>
          </div>
        </section>

        {/* Reviews */}
        <section id="reviews" className="bg-accent-soft/60 py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal>
              <h2 className="text-2xl font-bold text-ink sm:text-3xl">{dict.reviews.heading}</h2>
              <div className="mt-8 rounded-2xl border border-dashed border-border-soft bg-surface-card p-8 text-center sm:p-12">
                <p className="font-medium text-ink">{dict.reviews.noReviews}</p>
                <p className="mt-2 text-sm text-ink-muted">{dict.reviews.noReviewsDetail}</p>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
