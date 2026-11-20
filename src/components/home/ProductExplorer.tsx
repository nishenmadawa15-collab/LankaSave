import RateFilter, { type Filter } from "@/components/home/RateFilter";
import { isNegativeRate, products } from "@/lib/products";
import { dictionaries } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/locale";
import Provenance from "../Provenance";

/**
 * Verified rates as a filterable list: a bank-style rate table on larger screens,
 * stacked cards on phones (no sideways scrolling to read a rate).
 *
 * Animated in CSS (.rate-row, globals.css) rather than framer-motion: this list
 * is indexable content on the homepage, so anything it imports lands in that
 * route's first-load JS. For the same reason every row is rendered here, on the
 * server, and handed to RateFilter — the one client component — as props. Only
 * the filter buttons and which rows they show cost first-load JS.
 */
export default function ProductExplorer({ locale }: { locale: Locale }) {
  const p = dictionaries[locale].products;

  const filters: { value: Filter; label: string }[] = [
    { value: "all", label: p.filterAll },
    { value: "fixed-deposit", label: p.filterFixedDeposit },
    { value: "money-market-fund", label: p.filterMoneyMarket },
    { value: "growth-fund", label: p.filterGrowth },
  ];

  const head = (
    <thead>
      <tr className="bg-primary text-left text-primary-foreground">
        <th scope="col" className="px-5 py-3.5 font-semibold">
          {p.colProvider}
        </th>
        <th scope="col" className="px-5 py-3.5 font-semibold">
          {p.colBasis}
        </th>
        <th scope="col" className="px-5 py-3.5 font-semibold">
          {p.colDate}
        </th>
        <th scope="col" className="px-5 py-3.5 text-right font-semibold">
          {p.colRate}
        </th>
      </tr>
    </thead>
  );

  const rows = products.map((product) => ({
    kind: product.kind,
    row: (
      <tr
        key={`${product.provider}-${product.category}`}
        className="rate-row border-t border-border-soft align-top transition-colors even:bg-surface-sunken/60 hover:bg-accent-soft/60"
      >
        <td className="px-5 py-4">
          <p className="font-semibold text-ink">{product.provider}</p>
          <p className="text-xs text-ink-muted">{product.category}</p>
        </td>
        <td className="px-5 py-4 text-ink-muted">
          {product.basis}
          <p className="mt-1 text-xs">{product.note}</p>
        </td>
        <td className="px-5 py-4 text-xs font-medium text-ink-muted">
          <span className="whitespace-nowrap">{product.date}</span>
          <Provenance product={product} strings={p} />
        </td>
        <td className="px-5 py-4 text-right">
          <RateBadge rate={product.rate} />
        </td>
      </tr>
    ),
    card: (
      <li
        key={`${product.provider}-${product.category}`}
        className="rate-row rounded-2xl border border-border-soft bg-surface-card p-4 shadow-sm"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-semibold text-ink">{product.provider}</h3>
            <p className="text-xs text-ink-muted">{product.category}</p>
          </div>
          <RateBadge rate={product.rate} />
        </div>
        <p className="mt-3 text-sm text-ink-muted">{product.basis}</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border-soft pt-3 text-xs text-ink-muted">
          <span className="font-medium">{product.date}</span>
          <span>{product.note}</span>
        </div>
        <Provenance product={product} strings={p} />
      </li>
    ),
  }));

  return <RateFilter filters={filters} caption={p.heading} head={head} rows={rows} />;
}

function RateBadge({ rate }: { rate: string }) {
  const negative = isNegativeRate(rate);
  return (
    <span
      className={`tabular-nums inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-sm font-bold ${
        negative ? "bg-danger-soft text-danger" : "bg-accent-soft text-primary"
      }`}
    >
      <span aria-hidden="true">{negative ? "▼" : "▲"}</span>
      {rate}
    </span>
  );
}
