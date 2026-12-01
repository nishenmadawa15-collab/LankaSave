"use client";

import { useState } from "react";
import { savingsGrowth } from "@/lib/calculatorTools";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { useMoney } from "@/lib/i18n/useMoney";
import { CurrencyInput, Field, numberError, ResultRow, toNumber, UnitInput } from "./fields";

// Third copy of this line in this folder, deliberately. Two percentages
// formatted the same way is not a shared concern worth a module.
function formatPct(value: number): string {
  return `${value.toFixed(2)}%`;
}

/** Beyond this a projection is arithmetic, not a plan anyone is making. */
const MAX_YEARS = 50;

export default function SavingsGrowthCalculator() {
  const dict = useDictionary();
  const money = useMoney();
  const t = dict.tools.savingsGrowth;
  const v = dict.wizard.validation;

  const [starting, setStarting] = useState("100000");
  const [monthly, setMonthly] = useState("10000");
  const [years, setYears] = useState("10");
  // Defaults a reader should argue with rather than accept: a fixed deposit
  // rate near the top of today's published table, and inflation near the
  // middle of what Sri Lanka has actually run. Neither is a forecast, which is
  // why the assumptions list on the page says so twice.
  const [returnPct, setReturnPct] = useState("12");
  const [inflationPct, setInflationPct] = useState("6");

  const errors = {
    starting: numberError(v, t.startingLabel, starting, { min: 0 }),
    monthly: numberError(v, t.monthlyLabel, monthly, { min: 0 }),
    years: numberError(v, t.yearsLabel, years, { min: 1, max: MAX_YEARS }),
    returnPct: numberError(v, t.returnLabel, returnPct, { min: -20, max: 30 }),
    inflationPct: numberError(v, t.inflationLabel, inflationPct, { min: 0, max: 50 }),
  };

  // Out-of-range values read as zero in the engine, so a half-filled form still
  // shows a sane result beside the error rather than blanking out.
  const result = savingsGrowth({
    startingAmount: toNumber(starting),
    monthlyContribution: toNumber(monthly),
    years: toNumber(years),
    annualReturnPct: toNumber(returnPct),
    annualInflationPct: toNumber(inflationPct),
  });

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="rounded-3xl border border-border-soft bg-surface-card p-5 shadow-lg shadow-primary/5 sm:p-7"
    >
      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
        <Field label={t.startingLabel} error={errors.starting ?? undefined}>
          <CurrencyInput value={starting} onChange={setStarting} />
        </Field>
        <Field label={t.monthlyLabel} error={errors.monthly ?? undefined}>
          <CurrencyInput value={monthly} onChange={setMonthly} />
        </Field>
        <Field label={t.yearsLabel} error={errors.years ?? undefined}>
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
        {/* Only the figures are announced as they change — the heading is static. */}
        <div aria-live="polite">
          <dl className="mt-3">
            <ResultRow label={t.contributedRow} value={money(result.contributed)} />
            <ResultRow label={t.nominalRow} value={money(result.nominalValue)} />
            <ResultRow label={t.nominalGainRow} value={money(result.nominalGain)} />
          </dl>

          {/*
            The real figure is separated and emphasised rather than listed as a
            fourth row. Put next to a bigger nominal number in an identical
            row, it reads as a footnote — and it is the number the reader should
            plan against, so the layout has to say which of the two matters.
          */}
          <div className="mt-4 border-t border-border-soft pt-4">
            <dl>
              <ResultRow label={t.realRow} value={money(result.realValue)} strong />
              <ResultRow label={t.realGainRow} value={money(result.realGain)} />
              <ResultRow label={t.realReturnRow} value={formatPct(result.realAnnualReturnPct)} />
            </dl>
            <p className="mt-3 text-sm text-ink-muted">{t.realHelp}</p>
          </div>

          {/*
            Not colour alone: the two states differ in wording, and the losing
            one is the longer sentence because it is the one that needs
            explaining.
          */}
          <p className={`mt-3 text-sm font-medium ${result.losesPurchasingPower ? "text-warn" : "text-primary"}`}>
            {result.losesPurchasingPower ? t.losesNote : t.keepsNote}
          </p>
        </div>
      </div>
    </form>
  );
}
