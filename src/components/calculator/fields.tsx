"use client";

// The form furniture every calculator on the site shares: one labelled field
// wrapper, the money input with its thousands grouping, a plain input with a
// unit suffix, one result row, and the number validation behind them.
//
// Extracted from CalculatorWizard so the standalone calculators reuse the exact
// same control — same caret handling, same focus ring, same error wiring —
// without pulling the whole wizard into their chunk.

import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { caretAfterSignificant, fixMoney, groupMoney, sanitizeMoney, significantBefore } from "@/lib/moneyInput";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { formatTemplate } from "@/lib/i18n/format";
import { useDictionary } from "@/lib/i18n/useDictionary";

export function toNumber(value: string): number {
  const n = Number(value.replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : NaN;
}

/**
 * Validates one numeric field against the dictionary's templates. `required`
 * chooses the wording for a blank field: the wizard's labels are written to sit
 * mid-sentence ("Enter your target amount."), the standalone calculators' are
 * their own visible labels, which read correctly label-first instead.
 */
export function numberError(
  v: Dictionary["wizard"]["validation"],
  label: string,
  value: string,
  opts?: { min?: number; max?: number; allowBlank?: boolean; required?: string }
): string | null {
  const say = (template: string, values: Record<string, string | number>) => {
    const text = formatTemplate(template, values);
    return text.charAt(0).toUpperCase() + text.slice(1);
  };
  if (value.trim() === "") return opts?.allowBlank ? null : say(opts?.required ?? v.requiredField, { label });
  const n = toNumber(value);
  if (Number.isNaN(n)) return say(v.mustBeNumber, { label });
  if (opts?.min !== undefined && n < opts.min) return say(v.mustBeAtLeast, { label, min: opts.min });
  if (opts?.max !== undefined && n > opts.max) return say(v.mustBeAtMost, { label, max: opts.max });
  return null;
}

export function Field({
  label,
  help,
  error,
  warn,
  className,
  children,
}: {
  label: string;
  help?: string;
  error?: string;
  warn?: boolean;
  className?: string;
  children: ReactElement<{ id?: string; "aria-describedby"?: string; "aria-invalid"?: boolean }>;
}) {
  const inputId = useId();
  const noteId = useId();
  const hasNote = Boolean(error || help);

  const field = isValidElement(children)
    ? cloneElement(children, {
        id: inputId,
        "aria-describedby": hasNote ? noteId : undefined,
        "aria-invalid": Boolean(error),
      })
    : children;

  // Subgrid rows (label / control / note) line up across side-by-side fields, so a
  // label that wraps to two lines (common in Sinhala and Tamil) no longer pushes one
  // input lower than its neighbour.
  return (
    <div className={`row-span-3 grid grid-rows-subgrid gap-y-1.5 ${className ?? ""}`}>
      <label htmlFor={inputId} className="self-end text-sm font-medium text-ink">
        {label}
      </label>
      <div>{field}</div>
      <div>
        {error ? (
          <p id={noteId} className="text-xs font-medium text-danger">
            {error}
          </p>
        ) : help ? (
          <p id={noteId} className={`text-xs ${warn ? "font-medium text-warn" : "text-ink-muted"}`}>
            {help}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export interface SimpleInputProps {
  value: string;
  onChange: (v: string) => void;
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}

export const inputShell =
  "flex items-center rounded-lg border border-border-control bg-surface-card transition-[border-color,box-shadow] duration-200 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15";

const inputBox = "tabular-nums min-h-11 w-full min-w-0 bg-transparent px-3 text-base text-ink outline-none";

/**
 * Money input that groups thousands while typing ("100,000") and settles to two
 * decimals on blur ("100,000.00"). Form state keeps the raw number string.
 */
export function CurrencyInput({ value, onChange, id, ...rest }: SimpleInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingCaret = useRef<number | null>(null);
  const selectOnClick = useRef(false);
  const [focused, setFocused] = useState(false);

  const raw = sanitizeMoney(value.replace(/,/g, ""));
  const display = focused ? groupMoney(raw) : raw === "" ? "" : groupMoney(fixMoney(raw));

  // Focusing selects the amount, so typing replaces it. This runs in the same
  // turn as the focus event, after the commas and cents have been re-rendered:
  // waiting a frame let quick typing land first, and 2,500,000 typed over
  // 1,000,000 was added to the end of it instead.
  useLayoutEffect(() => {
    if (focused) inputRef.current?.select();
  }, [focused]);

  // Keep the caret next to the same digit after commas are inserted or removed.
  useLayoutEffect(() => {
    if (pendingCaret.current === null || !inputRef.current) return;
    const pos = caretAfterSignificant(display, pendingCaret.current);
    inputRef.current.setSelectionRange(pos, pos);
    pendingCaret.current = null;
  });

  return (
    <div className={inputShell}>
      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder="0.00"
        value={display}
        onFocus={() => {
          setFocused(true);
          selectOnClick.current = true;
        }}
        // The click that brought the focus also drops a caret, undoing the
        // selection. Put it back once; later clicks place the caret as usual.
        onClick={(e) => {
          const el = e.currentTarget;
          if (selectOnClick.current && el.selectionStart === el.selectionEnd) el.select();
          selectOnClick.current = false;
        }}
        onBlur={(e) => {
          setFocused(false);
          // Read the field itself, not this render's `raw`: a paste/autofill followed
          // immediately by blur could otherwise write back the previous value.
          const current = sanitizeMoney(e.currentTarget.value);
          if (current !== "") onChange(fixMoney(current));
        }}
        onChange={(e) => {
          const el = e.target;
          selectOnClick.current = false;
          pendingCaret.current = significantBefore(el.value, el.selectionStart ?? el.value.length);
          onChange(sanitizeMoney(el.value));
        }}
        className={inputBox}
        {...rest}
      />
      <span className="mr-1.5 shrink-0 rounded-md bg-accent-soft px-2 py-1 text-xs font-semibold text-primary">LKR</span>
    </div>
  );
}

/** Plain number input with its unit spelled out beside it: "%", "years", "sovereigns". */
export function UnitInput({
  unit,
  value,
  onChange,
  id,
  className,
  inputMode = "decimal",
  ...rest
}: SimpleInputProps & {
  unit: string;
  className?: string;
  inputMode?: "decimal" | "numeric";
}) {
  return (
    <div className={`${inputShell} ${className ?? ""}`}>
      <input
        id={id}
        type="text"
        inputMode={inputMode}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputBox}
        {...rest}
      />
      <span className="shrink-0 pr-3 text-sm text-ink-muted">{unit}</span>
    </div>
  );
}

/** Quiet time after the last change before the results are read out. */
const ANNOUNCE_AFTER_MS = 700;

/**
 * The figures of a calculator, or what stops it from having any.
 *
 * While a field is invalid no figures are shown: the engine reads bad input as
 * best it can, and a confident answer to a question nobody asked is worse than
 * none. The visible copy updates at once; screen readers get a separate copy
 * once typing pauses, so "250000" is read as one result and not queued as six.
 * Mark a paragraph that never changes `data-static` to keep it out of that copy.
 */
export function LiveResults({ errors, children }: { errors: Record<string, string | null>; children: ReactNode }) {
  const v = useDictionary().wizard;
  const visible = useRef<HTMLDivElement>(null);
  const lastText = useRef<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const messages = Object.values(errors).filter((e): e is string => Boolean(e));

  // No dependency list: any render may have changed the figures, and each one
  // restarts the quiet period. An unchanged text sets nothing.
  useEffect(() => {
    const read = () =>
      Array.from(visible.current?.querySelectorAll("dt, dd, li, p:not([data-static])") ?? [])
        .map((el) => (el.textContent ?? "") + (el.tagName === "DT" ? ": " : ". "))
        .join("");
    // The first text is what the page opened with; it is content, not news.
    if (lastText.current === null) lastText.current = read();
    const timer = setTimeout(() => {
      const text = read();
      if (text === lastText.current) return;
      lastText.current = text;
      setAnnouncement(text);
    }, ANNOUNCE_AFTER_MS);
    return () => clearTimeout(timer);
  });

  return (
    <>
      <div ref={visible} data-results="">
        {messages.length > 0 ? (
          <div className="mt-3 text-sm text-danger">
            <p className="font-medium">{v.fixErrors}</p>
            <ul className="mt-1 list-inside list-disc">
              {messages.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          </div>
        ) : (
          children
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </>
  );
}

/** One label/value line of a result panel. Lives inside a `<dl>`. */
export function ResultRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-border-soft py-2 last:border-b-0">
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd className={`tabular-nums text-right ${strong ? "text-lg font-bold text-ink" : "font-semibold text-ink"}`}>
        {value}
      </dd>
    </div>
  );
}
