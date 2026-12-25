"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { CurrencyInput, Field, UnitInput } from "@/components/calculator/fields";
import { dayOfMonth, saveBill, start, type MoneyState } from "@/lib/moneyPlan";
import { amountError, card, Check, DateInput, dateError, outline, primary, toCents, useFocusError, useMoneyUi, wholeNumber } from "./ui";

/** The three questions. Everything after this can be changed on the page itself. */
export default function Setup({
  onStart,
  onExample,
  restore,
}: {
  onStart: (state: MoneyState, keep: boolean) => void;
  onExample: () => void;
  restore: ReactNode;
}) {
  const { c, today } = useMoneyUi();
  const t = c.setup;
  const [balance, setBalance] = useState("");
  const [income, setIncome] = useState("");
  const [when, setWhen] = useState("");
  const [monthly, setMonthly] = useState(true);
  const [bills, setBills] = useState(() => c.presetBills.map((name) => ({ name, amount: "", day: "" })));
  const [keep, setKeep] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const form = useFocusError(errors);

  const setBill = (i: number, change: Partial<(typeof bills)[number]>) =>
    setBills((all) => all.map((bill, k) => (k === i ? { ...bill, ...change } : bill)));

  function submit(event: FormEvent) {
    event.preventDefault();
    const found: Record<string, string | null> = {
      balance: amountError(c, toCents(balance), true),
      income: amountError(c, toCents(income), true),
      when: dateError(c, when, today),
    };
    const used = bills.map((bill, i) => ({ ...bill, i })).filter((b) => b.amount.trim() || b.day.trim());
    for (const bill of used) {
      found[`amount${bill.i}`] = amountError(c, toCents(bill.amount));
      const day = wholeNumber(bill.day);
      found[`day${bill.i}`] = day >= 1 && day <= 31 ? null : c.errors.day;
    }
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    let state = start(toCents(balance), { cents: toCents(income), next: when, dayOfMonth: monthly ? dayOfMonth(when) : null }, today);
    for (const bill of used) {
      state = saveBill(state, null, { name: bill.name, cents: toCents(bill.amount), dayOfMonth: wholeNumber(bill.day) }, today);
    }
    onStart(state, keep);
  }

  return (
    <div className={card}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-ink">{t.title}</h2>
          <p className="mt-1 text-ink-muted">{t.lead}</p>
        </div>
        <button type="button" onClick={onExample} className={outline}>
          {t.example}
        </button>
      </div>

      <form ref={form} onSubmit={submit} noValidate className="mt-6">
        <div className="grid gap-x-5 gap-y-4 md:grid-cols-3">
          <Field label={t.balance} help={t.balanceHelp} error={errors.balance ?? undefined}>
            <CurrencyInput value={balance} onChange={setBalance} />
          </Field>
          <Field label={t.income} help={t.incomeHelp} error={errors.income ?? undefined}>
            <CurrencyInput value={income} onChange={setIncome} />
          </Field>
          <Field label={t.when} error={errors.when ?? undefined}>
            <DateInput value={when} onChange={setWhen} />
          </Field>
        </div>
        <Check checked={monthly} onChange={setMonthly} label={t.monthly} />

        <fieldset className="mt-5 border-t border-border-soft pt-5">
          <legend className="float-left w-full text-lg font-bold text-ink">{t.bills}</legend>
          <p className="clear-both text-sm text-ink-muted">{t.billsHelp}</p>
          <div className="mt-3 grid gap-x-8 gap-y-3 md:grid-cols-2">
            {bills.map((bill, i) => (
              <div key={bill.name} className="grid grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] gap-x-3">
                <Field label={bill.name} error={errors[`amount${i}`] ?? undefined}>
                  <CurrencyInput value={bill.amount} onChange={(amount) => setBill(i, { amount })} />
                </Field>
                <Field label={t.billDay} error={errors[`day${i}`] ?? undefined}>
                  <UnitInput unit="" inputMode="numeric" value={bill.day} onChange={(day) => setBill(i, { day })} />
                </Field>
              </div>
            ))}
          </div>
        </fieldset>

        <div className="mt-5 border-t border-border-soft pt-4">
          <Check checked={keep} onChange={setKeep} label={t.keep} help={t.keepHelp} />
          <div className="mt-4 flex flex-wrap gap-3">
            <button className={primary}>{t.start}</button>
            {restore}
          </div>
        </div>
      </form>
    </div>
  );
}
