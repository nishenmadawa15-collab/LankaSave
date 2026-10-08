import Image from "next/image";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import CalculatorWizard from "@/components/calculator/CalculatorWizard";
import { Reveal, RevealItem } from "@/components/motion/Reveal";
import { products, isNegativeRate } from "@/lib/products";

const cardHover =
  "transition-all duration-300 motion-safe:hover:-translate-y-1.5 hover:shadow-lg hover:border-primary/40";

const scenarioRows = [
  { monthly: "LKR 5,000", share: "11.1%", zero: "16y 8m", eight: "10y 9m", ten: "10y 1m" },
  { monthly: "LKR 9,000", share: "20.0%", zero: "9y 4m", eight: "7y 1m", ten: "6y 8m" },
  { monthly: "LKR 10,000", share: "22.2%", zero: "8y 4m", eight: "6y 6m", ten: "6y 2m" },
  { monthly: "LKR 15,000", share: "33.3%", zero: "5y 7m", eight: "4y 8m", ten: "4y 6m" },
];

const steps = [
  { title: "Enter your budget", detail: "Income, recurring costs and an affordable monthly buffer." },
  { title: "Set your goal", detail: "Target amount, deadline, starting balance and liquidity needs." },
  { title: "Compare up to three suitable plans", detail: "Capital Preservation, Flexible Savings or Long-Term Growth — only the plans that pass eligibility." },
  { title: "Select and inspect a plan", detail: "See candidate products, assumptions, fees and stress scenarios before choosing." },
  { title: "Download or save", detail: "A dated PDF/CSV of the exact plan you selected." },
  { title: "Update progress", detail: "Track actual contributions against the original forecast." },
  { title: "Review your experience", detail: "Share a genuine review once you've used the planner." },
];

const guides = [
  "Saving LKR 1 million from a salary",
  "FD maturity versus monthly payout",
  "AER explained",
  "Bank money-market accounts versus unit trusts",
  "Gold purchase and resale costs",
  "Building an emergency fund",
  "How tax and inflation affect your goal",
];

export default function Home() {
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
                  Know how much to save, and when you&apos;ll reach your goal.
                </h1>
              </RevealItem>
              <RevealItem>
                <p className="mt-4 max-w-xl text-base text-ink-muted sm:text-lg">
                  Enter your income and expenses, set a target, and see an
                  affordable monthly contribution — plus verified, dated Sri
                  Lankan savings and deposit options to compare. No bank
                  credentials, no NIC, no obligation.
                </p>
              </RevealItem>
              <RevealItem className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href="#calculator"
                  className="inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-6 text-base font-semibold text-primary-foreground shadow-sm transition-all motion-safe:duration-150 hover:bg-primary-hover hover:shadow-md motion-safe:hover:-translate-y-0.5"
                >
                  Plan my goal
                </a>
                <a
                  href="#how-it-works"
                  className="inline-flex min-h-12 items-center justify-center rounded-lg border border-border-soft px-6 text-base font-semibold text-ink transition-all motion-safe:duration-150 hover:bg-accent-soft motion-safe:hover:-translate-y-0.5"
                >
                  See how it works
                </a>
              </RevealItem>
              <RevealItem>
                <p className="mt-6 text-xs text-ink-muted">
                  Research and product specification stage. Calculations shown
                  are illustrative; live product data and accounts are not yet
                  active.
                </p>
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
                    <p className="text-xs font-medium text-ink-muted">Your result, live</p>
                    <p className="text-sm font-bold text-ink">Updates as you type</p>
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
              <h2 className="text-2xl font-bold text-ink sm:text-3xl">
                Plan your goal
              </h2>
              <p className="mt-3 text-ink-muted">
                Four short steps: your goal, your budget, a contribution and
                deadline, then liquidity and risk. Every result is a
                deterministic calculation from what you enter — no account,
                no bank details, nothing saved beyond this browser tab.
              </p>
            </Reveal>

            <Reveal delay={0.1} className="mt-8">
              <CalculatorWizard />
            </Reveal>

            <Reveal className="mt-14 max-w-2xl">
              <h3 className="text-xl font-bold text-ink">
                A worked example: reaching LKR 1,000,000
              </h3>
              <p className="mt-3 text-ink-muted">
                For a LKR 45,000 monthly salary: no starting balance, fixed
                month-end contributions, a constant hypothetical annual
                return. Taxes, fees and inflation are excluded from this
                simple illustration.
              </p>
            </Reveal>

            <Reveal className="mt-6 overflow-x-auto rounded-2xl border border-border-soft bg-surface-card">
              <table className="w-full min-w-[520px] border-collapse text-sm">
                <caption className="sr-only">
                  Years to reach LKR 1,000,000 at different monthly savings
                  amounts and hypothetical return rates
                </caption>
                <thead>
                  <tr className="border-b border-border-soft text-left">
                    <th scope="col" className="px-4 py-3 font-semibold text-ink">Monthly saving</th>
                    <th scope="col" className="px-4 py-3 font-semibold text-ink">Salary share</th>
                    <th scope="col" className="px-4 py-3 font-semibold text-ink">At 0% return</th>
                    <th scope="col" className="px-4 py-3 font-semibold text-ink">At hypothetical 8%</th>
                    <th scope="col" className="px-4 py-3 font-semibold text-ink">At hypothetical 10%</th>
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
            <p className="mt-3 text-xs text-ink-muted">
              Hypothetical scenarios, not promised returns. Use the
              calculator above for your own income, expenses and goal.
            </p>

            {/* Business goals panel */}
            <Reveal className="mt-14 grid items-center gap-8 rounded-2xl border border-border-soft bg-surface-card p-6 sm:p-8 lg:grid-cols-2 lg:gap-12">
              <div className="order-2 lg:order-1">
                <h3 className="text-xl font-bold text-ink">
                  Saving for a business goal too
                </h3>
                <p className="mt-3 text-ink-muted">
                  The same budget-to-goal approach works for shop owners and
                  the self-employed planning stock, equipment or a cash
                  buffer — alongside freelance and irregular income, not just
                  a fixed salary.
                </p>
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
              <h2 className="text-2xl font-bold text-ink sm:text-3xl">
                Verified product snapshot
              </h2>
              <p className="mt-3 text-ink-muted">
                A limited source snapshot, checked 4 October 2026 — not an
                exhaustive ranking of Sri Lanka&apos;s savings and investment
                market. An effective date is distinct from the date a page
                was checked. Always confirm current rates and conditions
                with the provider before investing.
              </p>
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
              <h2 className="text-2xl font-bold text-ink sm:text-3xl">
                How planning works
              </h2>
              <p className="mt-3 text-ink-muted">
                Seven steps from budget to tracked progress. Up to three
                suitable plans are shown — never the same three investments
                for every person, and never a forced risk escalation to hit
                an unrealistic date.
              </p>
            </Reveal>

            <Reveal stagger={0.07} className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" as="ol">
              {steps.map((step, index) => (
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
              <h2 className="text-2xl font-bold text-ink sm:text-3xl">
                Learning guides
              </h2>
              <p className="mt-3 text-ink-muted">
                Original, Sri Lanka-specific explanations, reviewed for
                accuracy with named sources — not a thin page generated for
                every salary amount.
              </p>
            </Reveal>

            <Reveal stagger={0.05} className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" as="ul">
              {guides.map((guide) => (
                <RevealItem
                  key={guide}
                  as="li"
                  className={`flex items-center justify-between gap-3 rounded-xl border border-border-soft bg-surface-card px-5 py-4 ${cardHover}`}
                >
                  <span className="text-sm font-medium text-ink">{guide}</span>
                  <span className="shrink-0 rounded-full bg-accent-soft px-2.5 py-1 text-xs font-medium text-ink-muted">
                    Coming soon
                  </span>
                </RevealItem>
              ))}
            </Reveal>
          </div>
        </section>

        {/* Reviews */}
        <section id="reviews" className="bg-accent-soft/60 py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal>
              <h2 className="text-2xl font-bold text-ink sm:text-3xl">
                User reviews
              </h2>
              <div className="mt-8 rounded-2xl border border-dashed border-border-soft bg-surface-card p-8 text-center sm:p-12">
                <p className="font-medium text-ink">No reviews yet.</p>
                <p className="mt-2 text-sm text-ink-muted">
                  LankaSave hasn&apos;t launched. Once signed-in users complete
                  a planning session, genuine reviews will appear here — rating,
                  date and review type always shown, never prefilled or
                  purchased.
                </p>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
