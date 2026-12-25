import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import HeroVisual from "@/components/home/HeroVisual";
import ProductExplorer from "@/components/home/ProductExplorer";
import { BusinessCollage, FloatingActions, WizardIsland } from "@/components/home/HomeIslands";
import { Reveal } from "@/components/motion/Reveal";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { formatTemplate } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/locale";
import { localePath } from "@/lib/i18n/routes";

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
 * The whole page, on the server. Only the parts that need the browser are client
 * components: the header and footer, the hero's pointer tilt, the rate
 * explorer's filter, the reveal-on-scroll wrappers, and the three islands in
 * HomeIslands that load after hydration. Every heading, paragraph, the worked
 * example table and the guide links below are server markup, so none of that
 * copy costs first-load JS — and all of it is in the prerendered HTML.
 *
 * `locale` picks the one language this URL is for; `guideCards` arrives already
 * localized from the route, so the other two translations never reach the
 * browser.
 */
export default function Home({ locale, guideCards }: { locale: Locale; guideCards: GuideCard[] }) {
  const dict = dictionaries[locale];
  const path = (to?: string) => localePath(locale, to);

  return (
    // No MotionProvider here any more: the hero and the rate explorer animate in
    // CSS, and the three islands that do use framer-motion (the wizard, the
    // collage, the floating actions) each load it with their own chunk. So the
    // homepage's first-load JS carries none of it.
    <>
      <SiteHeader />

      <main id="main-content" className="flex-1">
        {/* Hero — full-bleed brand band */}
        <section className="bg-hero relative overflow-hidden text-white">
          {/* No <Reveal> up here: it hides its content until JavaScript has
              loaded, and this is the first thing anyone came to read. On a phone
              the till comes straight after the heading. */}
          <div className="relative mx-auto grid max-w-6xl gap-x-14 px-4 pb-20 pt-10 sm:px-6 sm:pt-14 lg:grid-cols-[1.05fr_1fr] lg:pb-28 lg:pt-16">
            <h1 className="text-[2.15rem] font-extrabold leading-[1.12] sm:text-5xl lg:self-end lg:text-[3.6rem]">
              {dict.hero.heading}
            </h1>
            <div className="mt-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-center">
              <HeroVisual locale={locale} labels={dict.hero} />
            </div>
            <div className="mt-8 lg:mt-0">
              <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">{dict.hero.paragraph}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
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
              </div>
              <Link
                href={localePath(locale, "/money")}
                className="mt-3 inline-flex min-h-11 items-center font-semibold text-gold underline underline-offset-4 hover:text-gold-hover"
              >
                {dict.hero.moneyLink}
              </Link>
              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-white/85">
                  {[dict.hero.trustNoSignup, dict.hero.trustNoBankDetails, "සිංහල · English · தமிழ்"].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <CheckIcon className="text-gold" />
                      {item}
                    </li>
                  ))}
                </ul>
              <p className="mt-6 max-w-lg text-xs leading-relaxed text-white/60">{dict.hero.disclaimer}</p>
            </div>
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
        <section id="calculator" className="defer-layout py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading title={dict.calculatorSection.heading} lead={dict.calculatorSection.paragraph} />

            <Reveal delay={0.1} className="mt-8">
              <div id="calculator-tool">
                <WizardIsland />
              </div>
            </Reveal>

            <Reveal className="mt-16 max-w-2xl">
              <h3 className="text-xl font-bold text-ink sm:text-2xl">{dict.calculatorSection.workedExampleHeading}</h3>
              <p className="mt-3 text-ink-muted">{dict.calculatorSection.workedExampleParagraph}</p>
            </Reveal>

            <Reveal className="mt-6 rounded-2xl border border-border-soft bg-surface-card shadow-sm">
              {/* Focusable, so a keyboard can scroll it in browsers that do not do that themselves. */}
              <div tabIndex={0} role="region" aria-label={dict.calculatorSection.tableCaption} className="overflow-x-auto rounded-2xl">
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
              </div>
            </Reveal>
            <p className="mt-3 text-xs text-ink-muted">{dict.calculatorSection.tableFootnote}</p>

            {/* Business goals panel */}
            <Reveal className="mt-16 grid items-center gap-10 overflow-hidden rounded-3xl border border-border-soft bg-surface-card p-6 shadow-sm sm:p-10 lg:grid-cols-2 lg:gap-12">
              <div className="order-2 lg:order-1">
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
        <section id="products" className="defer-layout bg-surface-sunken py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading title={dict.products.heading} lead={dict.products.paragraph} />
            <Reveal className="mt-8">
              <ProductExplorer locale={locale} />
            </Reveal>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="defer-layout bg-footer py-16 text-white sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading title={dict.howItWorks.heading} lead={dict.howItWorks.paragraph} onDark />

            <ol className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {dict.howItWorks.steps.map((step, index) => (
                <li key={step.title} className="flex gap-5">
                  <span aria-hidden="true" className="coin-number tabular-nums flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-xl font-extrabold">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-xl font-bold leading-snug">{step.title}</h3>
                    <p className="mt-2 leading-relaxed text-white/80">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Learning guides */}
        <section id="learning" className="defer-layout py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading title={dict.learning.heading} lead={dict.learning.paragraph} />

            <ul className="mt-10 grid border-t border-border-soft sm:grid-cols-2 sm:gap-x-12">
              {guideCards.map((guide) => (
                <li key={guide.slug} className="border-b border-border-soft">
                  <Link
                    href={path(`/guides/${guide.slug}`)}
                    className="group flex min-h-16 items-center justify-between gap-x-6 gap-y-1 py-4 max-[374px]:flex-wrap text-ink transition-colors hover:text-primary"
                  >
                    <span className="text-lg font-bold leading-snug">{guide.title}</span>
                    <span className="flex shrink-0 items-center gap-3 text-sm text-ink-muted">
                      {formatTemplate(dict.learning.minRead, { n: guide.readMinutes })}
                      <ArrowIcon />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <SiteFooter reserveMobileBar />
      <FloatingActions />
    </>
  );
}

function SectionHeading({ title, lead, onDark = false }: { title: string; lead?: string; onDark?: boolean }) {
  return (
    <Reveal className="max-w-2xl">
      <h2 className={`text-3xl font-extrabold leading-tight sm:text-[2.6rem] ${onDark ? "text-white" : "text-ink"}`}>{title}</h2>
      {lead && <p className={`mt-4 leading-relaxed sm:text-lg ${onDark ? "text-white/80" : "text-ink-muted"}`}>{lead}</p>}
    </Reveal>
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

