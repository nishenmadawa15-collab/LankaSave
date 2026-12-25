import Link from "next/link";
import type { ReactNode } from "react";
import RateExplorer, { type ExplorerRow, type Filter } from "@/components/home/RateExplorer";
import { formatShortDate } from "@/components/account/format";
import { isNegativeRate, parseRatePct, products, type Product } from "@/lib/products";
import { aerMatchesListed, displayRate, oldestCheckedOn } from "@/lib/rateView";
import { dictionaries } from "@/lib/i18n/dictionaries";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { formatTemplate } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/locale";
import { localePath } from "@/lib/i18n/routes";

/** A bare date parses as midnight UTC, which is still yesterday on a server in the Americas. */
const localDay = (isoDate: string) => new Date(`${isoDate}T00:00`);

/**
 * The verified snapshot as something the reader drives: an amount that re-ranks
 * the table in rupees, a withholding-tax toggle, an AER / listed-rate toggle, and
 * a source panel on every row.
 *
 * The split with RateExplorer is deliberate and is what keeps the homepage inside
 * its first-load JS budget. Every word on this screen — provider names,
 * conditions, the source panels, the toggle explanations, both sides of each one
 * — is rendered here, on the server, and handed over as markup. The client
 * component receives three numbers per row and the few templates that interpolate
 * a live figure. So the table is still fully indexable, still readable with JS
 * off, and the browser pays only for the controls and the arithmetic.
 *
 * Nothing here computes a rate. `rate` and `aer` are copied from the provider's
 * own page in products.ts; where a provider publishes no AER the cell says so
 * rather than reusing the listed rate under a different heading.
 */
export default function ProductExplorer({ locale }: { locale: Locale }) {
  const p = dictionaries[locale].products;
  const path = (to: string) => localePath(locale, to);

  const filters: { value: Filter; label: string }[] = [
    { value: "all", label: p.filterAll },
    { value: "fixed-deposit", label: p.filterFixedDeposit },
    { value: "money-market-fund", label: p.filterMoneyMarket },
    { value: "growth-fund", label: p.filterGrowth },
  ];

  const head = (
    <thead>
      <tr className="bg-primary text-left text-primary-foreground">
        <th scope="col" className="px-3 py-3.5 sm:px-5 font-semibold">
          {p.colProvider}
        </th>
        <th scope="col" className="px-3 py-3.5 sm:px-5 text-right font-semibold">
          {p.colRate}
        </th>
        <th scope="col" className="px-3 py-3.5 sm:px-5 text-right font-semibold">
          {p.colReturn}
        </th>
        <th scope="col" className="px-3 py-3.5 sm:px-5 font-semibold">
          {p.colSource}
        </th>
      </tr>
    </thead>
  );

  const rows: ExplorerRow[] = products.map((product) => ({
    key: `${product.provider}-${product.category}`,
    kind: product.kind,
    priced: {
      kind: product.kind,
      ratePct: parseRatePct(product.rate),
      termMonths: product.termMonths,
      payout: product.payout,
      minDeposit: product.minDeposit,
    },
    providerName: product.provider,
    negative: isNegativeRate(product.rate),
    rate: { listed: displayRate(product, "listed"), aer: displayRate(product, "aer") },
    identity: (
      <>
        <p className="font-semibold text-ink">{product.provider}</p>
        <p className="text-xs text-ink-muted">{product.category}</p>
      </>
    ),
    provenance: <RateSource product={product} locale={locale} strings={p} />,
    returnNote:
      product.kind === "fixed-deposit"
        ? product.payout === "monthly"
          ? { taxed: p.returnNoteMonthlyTaxed, gross: p.returnNoteMonthlyGross }
          : { taxed: p.returnNoteTaxed, gross: p.returnNoteGross }
        : { taxed: p.returnNoteFund, gross: p.returnNoteFund },
  }));

  const oldest = oldestCheckedOn(products);

  return (
    <div>
      <p className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
        {oldest ? (
          <span>{formatTemplate(p.snapshotChecked, { date: formatShortDate(localDay(oldest), locale) })}</span>
        ) : null}
        <Link
          href={path("/methodology")}
          className="font-semibold text-primary underline decoration-dotted underline-offset-2 hover:decoration-solid"
        >
          {p.methodologyLink}
        </Link>
      </p>

      <RateExplorer
        locale={locale}
        filters={filters}
        caption={p.heading}
        head={head}
        rows={rows}
        labels={{
          amountLabel: p.amountLabel,
          amountHelp: p.amountHelp,
          netOfTax: p.netOfTax,
          aerToggle: p.aerToggle,
          bestBadge: p.bestBadge,
          leadEyebrow: p.leadEyebrow,
          leadHeadline: p.leadHeadline,
          leadDetailNet: p.leadDetailNet,
          leadDetailGross: p.leadDetailGross,
          leadGap: p.leadGap,
          leadUnavailable: p.leadUnavailable,
          rateUnavailable: p.rateUnavailable,
          returnUnavailable: p.returnUnavailable,
          belowMinimum: p.belowMinimum,
          empty: p.empty,
        }}
        hints={{
          taxOn: <p>{p.taxOnHint}</p>,
          taxOff: <p>{p.taxOffHint}</p>,
          aerOn: <p>{aerMatchesListed(products) ? p.aerOnHint : p.aerOnHintDiffers}</p>,
          aerOff: <p>{p.aerOffHint}</p>,
        }}
      />
    </div>
  );
}

/**
 * The per-row source instrument: a disclosure whose accessible name carries the
 * freshness, opening the check date, the provider's own effective date, the basis,
 * the conditions and a link to the page the figure was read from.
 *
 * A native `<details>` rather than a scripted popover. It is focusable, operable
 * and closable from the keyboard with nothing loaded, it needs no focus trap, and
 * it costs the homepage's JS budget exactly nothing — which on a page already
 * inside 2 KB of its ceiling is the difference between shipping this and not.
 *
 * A row with no verified provider page still says so plainly instead of offering
 * a panel with nothing honest in it.
 */
function RateSource({
  product,
  locale,
  strings,
}: {
  product: Product;
  locale: Locale;
  strings: Dictionary["products"];
}) {
  if (!product.source) {
    return <p className="font-normal text-ink-muted">{strings.sourceMissing}</p>;
  }

  const checked = formatShortDate(localDay(product.source.checkedOn), locale);

  return (
    <details className="group">
      <summary
        aria-label={formatTemplate(strings.sourceDetailsAria, {
          provider: product.provider,
          category: product.category,
          date: checked,
        })}
        className="inline-flex cursor-pointer list-none items-center gap-1 rounded-lg border border-border-control bg-surface-sunken px-2 py-1 font-semibold text-ink-muted transition-colors hover:border-primary hover:text-primary [&::-webkit-details-marker]:hidden"
      >
        {strings.sourceDetails}
        <span aria-hidden="true" className="transition-transform group-open:rotate-180">
          ▾
        </span>
      </summary>
      <dl className="mt-2 max-w-xs rounded-xl border border-border-soft bg-surface-sunken p-3 font-normal leading-relaxed">
        <Term label={strings.verifiedOnLabel}>{checked}</Term>
        <Term label={strings.colDate}>{product.date}</Term>
        <Term label={strings.colBasis}>{product.basis}</Term>
        <Term label={strings.conditions}>{product.note}</Term>
      </dl>
      <p className="mt-2">
        <a
          href={product.source.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={formatTemplate(strings.sourceAria, { provider: product.provider })}
          className="font-semibold text-primary underline decoration-dotted underline-offset-2 hover:decoration-solid"
        >
          {strings.sourceLink}
        </a>
      </p>
    </details>
  );
}

function Term({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="mt-2 text-[0.65rem] font-bold uppercase tracking-wide text-ink-muted first:mt-0">{label}</dt>
      <dd className="mt-0.5 text-ink">{children}</dd>
    </>
  );
}
