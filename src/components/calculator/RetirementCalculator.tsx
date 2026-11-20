"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { retirement } from "@/lib/calculatorTools";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { useMoney } from "@/lib/i18n/useMoney";
import { CurrencyInput, Field, numberError, ResultRow, toNumber, UnitInput } from "./fields";

// The chart is an aid below the figures, so it loads as its own chunk after the
// form is usable — the same arrangement that keeps the calculator itself out of
// the route's first-load JS, which has only a few KB of headroom left.
const RetirementProjectionChart = dynamic(() => import("./RetirementProjectionChart"), { ssr: false });

export default function RetirementCalculator() {
  const dict = useDictionary();
  const money = useMoney();
  const t = dict.tools.retirement;
  const v = dict.wizard.validation;

  const [currentAge, setCurrentAge] = useState("30");
  const [retirementAge, setRetirementAge] = useState("60");
  const [saved, setSaved] = useState("0");
  const [monthly, setMonthly] = useState("20000");
  const [returnPct, setReturnPct] = useState("8");
  const [income, setIncome] = useState("75000");
  const [inflationPct, setInflationPct] = useState("6");
  const [years, setYears] = useState("20");

  const errors = {
    currentAge: numberError(v, t.currentAgeLabel, currentAge, { min: 16, max: 100 }),
    retirementAge: numberError(v, t.retirementAgeLabel, retirementAge, { min: 18, max: 100 }),
    saved: numberError(v, t.savedLabel, saved, { min: 0 }),
    monthly: numberError(v, t.monthlyLabel, monthly, { min: 0 }),
    returnPct: numberError(v, t.returnLabel, returnPct, { min: -20, max: 30 }),
    income: numberError(v, t.incomeLabel, income, { min: 0 }),
    inflationPct: numberError(v, t.inflationLabel, inflationPct, { min: 0, max: 50 }),
    years: numberError(v, t.yearsLabel, years, { min: 1, max: 50 }),
  };

  // Out-of-range or half-typed values are read as zero by the engine, so the
  // result stays a real number beside the error instead of disappearing.
  const inputs = {
    currentAge: toNumber(currentAge),
    retirementAge: toNumber(retirementAge),
    currentSavings: toNumber(saved),
    monthlyContribution: toNumber(monthly),
    annualReturnPct: toNumber(returnPct),
    desiredMonthlyIncome: toNumber(income),
    annualInflationPct: toNumber(inflationPct),
    retirementYears: toNumber(years),
  };
  const result = retirement(inputs);

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="rounded-3xl border border-border-soft bg-surface-card p-5 shadow-lg shadow-primary/5 sm:p-7"
    >
      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
        <Field label={t.currentAgeLabel} error={errors.currentAge ?? undefined}>
          <UnitInput unit={dict.tools.unitYears} inputMode="numeric" value={currentAge} onChange={setCurrentAge} />
        </Field>
        <Field label={t.retirementAgeLabel} error={errors.retirementAge ?? undefined}>
          <UnitInput
            unit={dict.tools.unitYears}
            inputMode="numeric"
            value={retirementAge}
            onChange={setRetirementAge}
          />
        </Field>
        <Field label={t.savedLabel} error={errors.saved ?? undefined}>
          <CurrencyInput value={saved} onChange={setSaved} />
        </Field>
        <Field label={t.monthlyLabel} error={errors.monthly ?? undefined}>
          <CurrencyInput value={monthly} onChange={setMonthly} />
        </Field>
        <Field label={t.incomeLabel} help={t.incomeHelp} error={errors.income ?? undefined}>
          <CurrencyInput value={income} onChange={setIncome} />
        </Field>
        <Field label={t.yearsLabel} help={t.yearsHelp} error={errors.years ?? undefined}>
          <UnitInput unit={dict.tools.unitYears} inputMode="numeric" value={years} onChange={setYears} />
        </Field>
        <Field label={t.returnLabel} help={t.returnHelp} error={errors.returnPct ?? undefined}>
          <UnitInput unit="%" className="w-32" value={returnPct} onChange={setReturnPct} />
        </Field>
        <Field label={t.inflationLabel} help={t.inflationHelp} error={errors.inflationPct ?? undefined}>
          <UnitInput unit="%" className="w-32" value={inflationPct} onChange={setInflationPct} />
        </Field>
      </div>

      <div className="mt-7 rounded-2xl border border-border-soft bg-surface-sunken p-5">
        <h2 className="text-lg font-bold text-ink">{dict.tools.resultHeading}</h2>
        {/* Only the figures are announced as they change — the heading above is static. */}
        <div aria-live="polite">
          <dl className="mt-3">
            <ResultRow label={t.requiredRow} value={money(result.requiredPot)} strong />
            <ResultRow label={t.projectedRow} value={money(result.projectedPot)} strong />
            <ResultRow label={t.firstWithdrawalRow} value={money(result.firstMonthlyWithdrawal)} />
            {!result.onTrack && (
              <>
                <ResultRow label={t.gapRow} value={money(result.gap)} />
                <ResultRow label={t.neededMonthlyRow} value={money(result.requiredContribution)} />
              </>
            )}
          </dl>
          {result.monthsToRetirement === 0 ? (
            <p className="mt-3 text-sm font-medium text-warn">{t.retiredNote}</p>
          ) : result.onTrack ? (
            <p className="mt-3 text-sm font-medium text-primary">{t.onTrackNote}</p>
          ) : null}
          {result.requiredPot > 0 && <p className="mt-2 text-xs text-ink-muted">{t.nominalNote}</p>}
        </div>
      </div>

      {/* Nothing to plot until there is an income to pay, and so a pot to need. */}
      {result.requiredPot > 0 && <RetirementProjectionChart inputs={inputs} />}
    </form>
  );
}
