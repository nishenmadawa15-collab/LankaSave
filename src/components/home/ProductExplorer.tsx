"use client";

import { useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { isNegativeRate, products, type Product, type ProductKind } from "@/lib/products";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { formatTemplate } from "@/lib/i18n/format";
import type { Dictionary } from "@/lib/i18n/dictionary";

type Filter = "all" | ProductKind;

/**
 * Verified rates as a filterable list: a bank-style rate table on larger screens,
 * stacked cards on phones (no sideways scrolling to read a rate).
 */
export default function ProductExplorer() {
  const dict = useDictionary();
  const p = dict.products;
  const [filter, setFilter] = useState<Filter>("all");

  const filters: { value: Filter; label: string }[] = [
    { value: "all", label: p.filterAll },
    { value: "fixed-deposit", label: p.filterFixedDeposit },
    { value: "money-market-fund", label: p.filterMoneyMarket },
    { value: "growth-fund", label: p.filterGrowth },
  ];

  const shown = filter === "all" ? products : products.filter((x) => x.kind === filter);

  return (
    <div>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" role="group">
        {filters.map((f) => {
          const active = filter === f.value;
          return (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              aria-pressed={active}
              className={`relative min-h-10 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors ${
                active ? "border-primary text-primary-foreground" : "border-border-soft text-ink-muted hover:text-ink"
              }`}
            >
              {active && (
                <m.span
                  layoutId="product-filter-active"
                  className="absolute inset-0 rounded-full bg-primary"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">{f.label}</span>
            </button>
          );
        })}
      </div>

      {/* Desktop / tablet: rate table */}
      <div className="mt-6 hidden overflow-hidden rounded-2xl border border-border-soft bg-surface-card shadow-sm md:block">
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">{p.heading}</caption>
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
          <tbody>
            <AnimatePresence initial={false}>
              {shown.map((product) => (
                <m.tr
                  key={`${product.provider}-${product.category}`}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="border-t border-border-soft align-top transition-colors even:bg-surface-sunken/60 hover:bg-accent-soft/60"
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
                </m.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {/* Phones: cards */}
      <m.ul layout className="mt-5 grid gap-3 md:hidden">
        <AnimatePresence initial={false}>
          {shown.map((product) => (
            <m.li
              key={`${product.provider}-${product.category}`}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-2xl border border-border-soft bg-surface-card p-4 shadow-sm"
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
            </m.li>
          ))}
        </AnimatePresence>
      </m.ul>
    </div>
  );
}

/**
 * Where the rate came from. A row with no verified provider page says so
 * plainly — it never borrows an aggregator's link to look sourced.
 */
function Provenance({ product, strings }: { product: Product; strings: Dictionary["products"] }) {
  if (!product.source) {
    return <p className="mt-1.5 text-xs font-normal text-ink-muted">{strings.sourceMissing}</p>;
  }
  return (
    <p className="mt-1.5 text-xs font-normal text-ink-muted">
      {formatTemplate(strings.verifiedOn, { date: product.source.checkedOn })}{" "}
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
  );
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
