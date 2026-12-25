"use client";

import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
// From @/lib/money, not @/lib/calculator: the re-export there would pull the
// goal projection and its solvers into this route's first-load JS.
import { formatLKR } from "@/lib/money";
import { formatTemplate } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/locale";
import { caretAfterSignificant, groupMoney, sanitizeMoney, significantBefore } from "@/lib/moneyInput";
import type { ProductKind } from "@/lib/products";
import {
  explorerSearch,
  parseExplorerState,
  rankByReturn,
  type ExplorerState,
  type PricedProduct,
  type RateBasis,
} from "@/lib/rateView";

export type Filter = "all" | ProductKind;

/**
 * One rate, as the reader drives it.
 *
 * Everything the reader *reads* — provider, category, basis, conditions, the
 * effective date and the whole source panel — arrives already rendered from
 * ProductExplorer on the server, so none of that prose and none of the three
 * dictionaries land in this route's first-load JS. What crosses the boundary is
 * `priced`: three numbers, enough to re-rank the table in the browser as the
 * amount changes, and nothing else.
 */
export interface ExplorerRow {
  key: string;
  kind: ProductKind;
  priced: PricedProduct;
  /** Provider name on its own, for the lead sentence. Not markup. */
  providerName: string;
  identity: ReactNode;
  /**
   * The per-row source affordance, which also carries the basis, the provider's
   * own effective date and the conditions — so the table itself stays four
   * columns wide rather than growing a column per fact.
   */
  provenance: ReactNode;
  /** The provider's own published figure on each basis; null where it publishes none. */
  rate: { listed: string | null; aer: string | null };
  negative: boolean;
  /** Caption under the money figure, chosen by the tax toggle. Server-rendered. */
  returnNote: { taxed: ReactNode; gross: ReactNode };
}

/**
 * The handful of strings that carry a live value and therefore cannot be
 * pre-rendered. Everything else is a ReactNode above or in `hints`.
 */
export interface ExplorerLabels {
  amountLabel: string;
  amountHelp: string;
  netOfTax: string;
  aerToggle: string;
  bestBadge: string;
  leadEyebrow: string;
  /** "{amount} at {provider}" */
  leadHeadline: string;
  /** "{pct} a year on {principal}, after the 10% withholding tax." */
  leadDetailNet: string;
  /** "{pct} a year on {principal}, before tax." */
  leadDetailGross: string;
  /** "That is {amount} more a year than the lowest row shown." */
  leadGap: string;
  leadUnavailable: string;
  rateUnavailable: string;
  returnUnavailable: string;
  belowMinimum: string;
  empty: string;
}

const chipBase =
  "min-h-10 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors";
const chipOn = "border-primary bg-primary text-primary-foreground";
const chipOff = "border-border-control text-ink-muted hover:text-ink";

// ---------------------------------------------------------------- URL as state
//
// The query string IS the state, rather than a copy of it kept in sync: that is
// what makes a link someone pastes into WhatsApp open the same table, with no
// account and nothing stored. React subscribes to it through
// useSyncExternalStore, which is also what lets the server render the defaults
// and the browser pick up a shared link's values without a hydration mismatch
// and without a setState in an effect.

const listeners = new Set<() => void>();

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  // The back button still works: replaceState below is silent, popstate is not.
  window.addEventListener("popstate", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("popstate", onChange);
  };
}

const readSearch = () => window.location.search;
/** The server has no URL to read, so it renders the defaults. */
const serverSearch = () => "";

function writeSearch(search: string) {
  // replaceState, not push: the back button belongs to the page the reader
  // arrived from, not to each character of an amount. Next.js supports a direct
  // history write for shallow URL changes, so no router import is needed.
  window.history.replaceState(null, "", `${window.location.pathname}${search}`);
  for (const onChange of listeners) onChange();
}

export default function RateExplorer({
  locale,
  filters,
  caption,
  head,
  rows,
  labels,
  hints,
}: {
  locale: Locale;
  filters: { value: Filter; label: string }[];
  caption: string;
  head: ReactNode;
  rows: ExplorerRow[];
  labels: ExplorerLabels;
  /** Both sides of each toggle's explanation, rendered on the server; one is shown. */
  hints: { taxOn: ReactNode; taxOff: ReactNode; aerOn: ReactNode; aerOff: ReactNode };
}) {
  const search = useSyncExternalStore(subscribe, readSearch, serverSearch);
  const state = useMemo(() => parseExplorerState(search), [search]);

  const update = (next: Partial<ExplorerState>) => writeSearch(explorerSearch({ ...state, ...next }));

  const money = (value: number) => formatLKR(value, locale);
  const pct = (value: number) => `${value.toFixed(2)}%`;

  const shown = state.kind === "all" ? rows : rows.filter((row) => row.kind === state.kind);
  const ranked = rankByReturn(shown, state.amount, state.netOfTax);
  // Only a contracted rate can be "best": a fund's past return promises nothing.
  const contracted = ranked.filter((entry) => entry.result?.contracted);
  const best = contracted[0];
  const worst = contracted[contracted.length - 1];
  const gap =
    best?.result && worst?.result && best.row.key !== worst.row.key
      ? best.result.amount - worst.result.amount
      : null;

  const lead = best?.result
    ? `${formatTemplate(labels.leadHeadline, {
        amount: money(best.result.amount),
        provider: best.row.providerName,
      })} ${formatTemplate(best.result.taxApplied ? labels.leadDetailNet : labels.leadDetailGross, {
        pct: pct(best.result.effectiveAnnualPct),
        principal: money(state.amount),
      })}${gap !== null && gap > 0 ? ` ${formatTemplate(labels.leadGap, { amount: money(gap) })}` : ""}`
    : labels.leadUnavailable;

  return (
    <div>
      <div className="rounded-2xl border border-border-soft bg-surface-card p-4 shadow-sm sm:p-5">
        <div className="grid gap-4 sm:grid-cols-[minmax(13rem,17rem)_1fr] sm:gap-6">
          <AmountField
            label={labels.amountLabel}
            help={labels.amountHelp}
            amount={state.amount}
            onAmount={(value) => update({ amount: value })}
          />

          <div className="min-w-0">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={state.netOfTax}
                onClick={() => update({ netOfTax: !state.netOfTax })}
                className={`${chipBase} ${state.netOfTax ? chipOn : chipOff}`}
              >
                {labels.netOfTax}
              </button>
              <button
                type="button"
                aria-pressed={state.basis === "aer"}
                onClick={() => update({ basis: state.basis === "aer" ? "listed" : ("aer" as RateBasis) })}
                className={`${chipBase} ${state.basis === "aer" ? chipOn : chipOff}`}
              >
                {labels.aerToggle}
              </button>
            </div>
            <div className="mt-3 space-y-1.5 text-xs leading-relaxed text-ink-muted">
              {state.netOfTax ? hints.taxOn : hints.taxOff}
              {state.basis === "aer" ? hints.aerOn : hints.aerOff}
            </div>
          </div>
        </div>
      </div>

      {(best || state.amount <= 0) && <Lead eyebrow={labels.leadEyebrow} text={lead} />}

      <div
        className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0"
        role="group"
        aria-label={caption}
      >
        {filters.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => update({ kind: f.value })}
            aria-pressed={state.kind === f.value}
            className={`${chipBase} ${state.kind === f.value ? chipOn : chipOff}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {ranked.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-border-soft bg-surface-card p-5 text-sm text-ink-muted">
          {labels.empty}
        </p>
      ) : (
        // One table at every width. The chips above are the phone affordance —
        // they reduce what is listed — and horizontal scroll is the fallback
        // beneath them. Deliberately NOT a card per row: collapsing rows is how a
        // reader loses the comparison the page exists for, and no site in the
        // researched sample does it.
        <div className="mt-6 overflow-x-auto rounded-2xl border border-border-soft bg-surface-card shadow-sm">
          <table className="w-full min-w-[28rem] sm:min-w-[44rem] border-collapse text-sm">
            <caption className="sr-only">{caption}</caption>
            {head}
            <tbody key={state.kind}>
              {ranked.map((entry, index) => (
                <tr
                  key={entry.row.key}
                  className="rate-row border-t border-border-soft align-top transition-colors even:bg-surface-sunken/60 hover:bg-accent-soft/60"
                >
                  <td className="px-3 py-4 sm:px-5">
                    {entry.row.identity}
                    {index === 0 && ranked.length > 1 && entry.result?.contracted ? (
                      <BestBadge label={labels.bestBadge} />
                    ) : null}
                  </td>
                  <td className="px-3 py-4 sm:px-5 text-right">
                    <RateBadge row={entry.row} basis={state.basis} unavailable={labels.rateUnavailable} />
                  </td>
                  <td className="px-3 py-4 sm:px-5 text-right">
                    <Money
                      entry={entry}
                      money={money}
                      netOfTax={state.netOfTax}
                      unavailable={state.amount > 0 ? labels.belowMinimum : labels.returnUnavailable}
                    />
                  </td>
                  <td className="px-3 py-4 sm:px-5 text-xs font-medium text-ink-muted">{entry.row.provenance}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/**
 * The answer, stated in words above the table.
 *
 * The visible copy is not itself a live region. A screen reader following every
 * keystroke of an amount would hear a new sentence per digit, so the
 * announcement is a separate polite region that only catches up once typing has
 * stopped for a moment.
 */
function Lead({ eyebrow, text }: { eyebrow: string; text: string }) {
  const [announced, setAnnounced] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setAnnounced(text), 900);
    return () => clearTimeout(timer);
  }, [text]);

  return (
    <div className="mt-4 rounded-2xl border border-primary bg-accent-soft/60 p-5">
      <p className="text-xs font-bold uppercase tracking-wider text-primary">{eyebrow}</p>
      <p className="tabular-nums mt-2 text-lg font-semibold leading-snug text-ink sm:text-xl" aria-hidden="true">
        {text}
      </p>
      <p className="sr-only" aria-live="polite">
        {announced}
      </p>
    </div>
  );
}

function BestBadge({ label }: { label: string }) {
  return (
    <span className="mt-1.5 inline-block rounded-md bg-gold px-2 py-0.5 text-[0.65rem] font-extrabold uppercase tracking-wide text-gold-foreground">
      {label}
    </span>
  );
}

/** The provider's published percentage, or a plain statement that it publishes none. */
function RateBadge({
  row,
  basis,
  unavailable,
}: {
  row: ExplorerRow;
  basis: RateBasis;
  unavailable: string;
}) {
  const value = basis === "aer" ? row.rate.aer : row.rate.listed;
  if (value === null) {
    return <span className="text-xs font-medium text-ink-muted">{unavailable}</span>;
  }
  return (
    <span
      className={`tabular-nums inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-sm font-bold sm:px-3 ${
        row.negative ? "bg-danger-soft text-danger" : "bg-accent-soft text-primary"
      }`}
    >
      <span aria-hidden="true">{row.negative ? "▼" : "▲"}</span>
      {value}
    </span>
  );
}

/** What the typed amount comes to in rupees, with the basis stated beneath it. */
function Money({
  entry,
  money,
  netOfTax,
  unavailable,
}: {
  entry: { row: ExplorerRow; result: { amount: number; taxApplied: boolean } | null };
  money: (value: number) => string;
  netOfTax: boolean;
  unavailable: string;
}) {
  if (!entry.result) {
    return <span className="text-xs font-medium text-ink-muted">{unavailable}</span>;
  }
  return (
    <>
      <p
        className={`tabular-nums text-base font-bold ${entry.row.negative ? "text-danger" : "text-ink"}`}
      >
        {money(entry.result.amount)}
      </p>
      <p className="mt-0.5 text-xs font-normal text-ink-muted">
        {netOfTax && entry.result.taxApplied ? entry.row.returnNote.taxed : entry.row.returnNote.gross}
      </p>
    </>
  );
}

/**
 * The deposit amount, grouped as it is typed.
 *
 * Reuses the calculator's own grouping and caret helpers rather than a second
 * implementation, so a digit typed mid-number lands in the same place here as it
 * does in the fixed deposit calculator. Whole rupees only: a deposit is not
 * quoted in cents, and dropping the decimal keeps the field from fighting the
 * reader over a trailing ".00".
 */
function AmountField({
  label,
  help,
  amount,
  onAmount,
}: {
  label: string;
  help: string;
  amount: number;
  onAmount: (value: number) => void;
}) {
  // No second copy of the value: the field shows whatever the URL holds. Zero
  // renders as empty so the field can actually be cleared, and the lead line then
  // says there is nothing to rank rather than ranking nothing.
  const display = amount > 0 ? groupMoney(String(amount)) : "";

  return (
    <div>
      <label htmlFor="rate-amount" className="block text-sm font-medium text-ink">
        {label}
      </label>
      <div className="mt-1.5 flex items-center rounded-lg border border-border-control bg-surface-card transition-[border-color,box-shadow] duration-200 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15">
        <span className="ml-1.5 shrink-0 rounded-md bg-accent-soft px-2 py-1 text-xs font-semibold text-primary">
          LKR
        </span>
        <input
          id="rate-amount"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-describedby="rate-amount-help"
          value={display}
          onChange={(event) => {
            const element = event.target;
            const digitsBefore = significantBefore(
              element.value,
              element.selectionStart ?? element.value.length
            );
            // Whole rupees: the dot is dropped before sanitising so "1.5" cannot
            // become a half-rupee deposit.
            const raw = sanitizeMoney(element.value.replace(/[.,]/g, ""));
            const next = groupMoney(raw);
            // The grouped value is written to the node and the caret placed in the
            // same tick, so React then re-renders with a value the DOM already
            // holds and leaves the selection alone. Doing it in a layout effect
            // instead would warn on every server render of this component.
            element.value = next;
            const position = caretAfterSignificant(next, digitsBefore);
            element.setSelectionRange(position, position);
            onAmount(raw === "" ? 0 : Number(raw));
          }}
          className="tabular-nums min-h-11 w-full min-w-0 bg-transparent px-2 text-base font-semibold text-ink outline-none"
        />
      </div>
      <p id="rate-amount-help" className="mt-1.5 text-xs text-ink-muted">
        {help}
      </p>
    </div>
  );
}
