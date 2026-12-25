"use client";

// The pieces every part of /money shares: its words and formats, the dialog,
// the buttons, and turning what was typed into cents.
import { createContext, useContext, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { inputShell } from "@/components/calculator/fields";
import type { MoneyCopy } from "@/lib/moneyCopy";
import { addDays, type Day, LIMITS } from "@/lib/moneyPlan";

export interface MoneyUi {
  c: MoneyCopy;
  today: Day;
  /** Cents as rupees, without ".00" when there are none. */
  rs: (cents: number) => string;
  /** "Dec 25", with the year when it is not this one. */
  date: (day: Day) => string;
  /** "May 2027" */
  month: (day: Day) => string;
}

export const MoneyContext = createContext<MoneyUi | null>(null);
export function useMoneyUi(): MoneyUi {
  const ui = useContext(MoneyContext);
  if (!ui) throw new Error("useMoneyUi() needs a <MoneyContext> above it");
  return ui;
}

const base =
  "inline-flex min-h-11 items-center justify-center rounded-full px-5 py-2 text-base font-bold transition-colors disabled:cursor-default disabled:opacity-50";
export const primary = `${base} bg-primary text-primary-foreground hover:bg-primary-hover`;
export const gold = `${base} bg-gold text-gold-foreground hover:bg-gold-hover`;
export const outline = `${base} border border-border-control text-ink hover:bg-accent-soft`;
export const textLink = "inline-flex min-h-11 items-center text-left text-sm font-semibold underline underline-offset-4";
export const card = "rounded-3xl border border-border-soft bg-surface-card p-5 sm:p-7";
export const boxInput = `${inputShell} tabular-nums min-h-11 w-full px-3 text-base text-ink`;

/** What was typed in a money field, in cents; NaN when blank or not a number. */
export function toCents(value: string): number {
  const text = value.replace(/,/g, "").trim();
  return text === "" ? NaN : Math.round(Number(text) * 100);
}

/** The message for an amount, or null when it can be used. */
export function amountError(c: MoneyCopy, cents: number, allowZero = false): string | null {
  if (!Number.isFinite(cents) || cents < 0 || (cents === 0 && !allowZero)) return allowZero ? c.errors.zero : c.errors.amount;
  return cents > LIMITS.cents ? c.errors.big : null;
}

export const lastIncomeDay = (today: Day) => addDays(today, 366);
export function dateError(c: MoneyCopy, day: Day, today: Day): string | null {
  return day > today && day <= lastIncomeDay(today) ? null : c.errors.date;
}

export function wholeNumber(value: string): number {
  return /^\s*\d{1,4}\s*$/.test(value) ? Number(value) : NaN;
}

/** Puts focus on the first field in error, once its message has been drawn. */
export function useFocusError(errors: Record<string, string | null | undefined>) {
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (Object.values(errors).some(Boolean)) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [errors]);
  return form;
}

export function DateInput({
  value,
  onChange,
  ...rest
}: {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}) {
  const { today } = useMoneyUi();
  return (
    <input
      type="date"
      min={addDays(today, 1)}
      max={lastIncomeDay(today)}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={boxInput}
      {...rest}
    />
  );
}

export function Check({ checked, onChange, label, help }: { checked: boolean; onChange: (on: boolean) => void; label: string; help?: string }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-primary" />
      <span className="text-base font-medium text-ink">
        {label}
        {help && <span className="block text-sm font-normal text-ink-muted">{help}</span>}
      </span>
    </label>
  );
}

/** A native dialog: the browser traps the focus, closes on Escape and gives the focus back. */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const { c } = useMoneyUi();
  const box = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = box.current!;
    if (!el.open) el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={box}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[calc(100dvh-1.5rem)] w-[min(30rem,calc(100vw-1.5rem))] overflow-y-auto rounded-3xl bg-surface-card p-5 text-ink shadow-2xl backdrop:bg-black/60 sm:p-7"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-xl font-bold">{title}</h2>
        <button type="button" onClick={onClose} aria-label={c.dismiss} className="-mr-2 -mt-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-accent-soft">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className="mt-4">{children}</div>
    </dialog>
  );
}
