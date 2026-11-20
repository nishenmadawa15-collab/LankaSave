"use client";

import { useState, type ReactNode } from "react";
import type { ProductKind } from "@/lib/products";

export type Filter = "all" | ProductKind;

/** One rate, rendered on the server as both a table row and a phone card. */
export interface RateRow {
  kind: ProductKind;
  row: ReactNode;
  card: ReactNode;
}

/**
 * The rate explorer's filter — the only part of it that needs the browser.
 *
 * Every row, the table head and the provenance links arrive already rendered
 * from ProductExplorer on the server, so this module (and not that markup) is
 * what the homepage's first-load JS pays for. The `key={filter}` on the two
 * lists remounts the rows when the filter changes, which is what restarts their
 * CSS fade (.rate-row in globals.css) — the row keys used to carry the filter
 * name for exactly that reason.
 */
export default function RateFilter({
  filters,
  caption,
  head,
  rows,
}: {
  filters: { value: Filter; label: string }[];
  caption: string;
  head: ReactNode;
  rows: RateRow[];
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const shown = filter === "all" ? rows : rows.filter((x) => x.kind === filter);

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
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border-soft text-ink-muted hover:text-ink"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Desktop / tablet: rate table */}
      <div className="mt-6 hidden overflow-hidden rounded-2xl border border-border-soft bg-surface-card shadow-sm md:block">
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">{caption}</caption>
          {head}
          <tbody key={filter}>{shown.map((x) => x.row)}</tbody>
        </table>
      </div>

      {/* Phones: cards */}
      <ul key={filter} className="mt-5 grid gap-3 md:hidden">
        {shown.map((x) => x.card)}
      </ul>
    </div>
  );
}
