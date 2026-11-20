"use client";

import { useState } from "react";
import { pawning } from "@/lib/calculatorTools";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { useMoney } from "@/lib/i18n/useMoney";
import { CurrencyInput, Field, numberError, ResultRow, toNumber, UnitInput } from "./fields";

/** Well past any real pawning quote, but low enough to catch a yearly rate typed in by mistake. */
const MAX_MONTHLY_RATE_PCT = 25;

function formatPct(value: number): string {
  return `${value.toFixed(2)}%`;
}

export default function PawningCalculator() {
  const dict = useDictionary();
  const money = useMoney();
  const t = dict.tools.pawning;
  const v = dict.wizard.validation;

  const [sovereigns, setSovereigns] = useState("2");
  // Mid-range of what Sri Lankan banks were advancing and charging on gold in
  // 2026 (Union Bank 13-18% a year on Rs 285,000-325,000 a sovereign; RDB
  // 12.9-14% on Rs 260,000-290,000). A pawn shop charges more, which is what
  // the help text and the assumptions say.
  const [advance, setAdvance] = useState("280000");
  const [ratePct, setRatePct] = useState("1.3");
  const [months, setMonths] = useState("6");

  const errors = {
    sovereigns: numberError(v, t.sovereignsLabel, sovereigns, { min: 0, max: 1_000 }),
    advance: numberError(v, t.advanceLabel, advance, { min: 0 }),
    ratePct: numberError(v, t.rateLabel, ratePct, { min: 0, max: MAX_MONTHLY_RATE_PCT }),
    months: numberError(v, t.monthsLabel, months, { min: 0, max: 120 }),
  };

  const result = pawning({
    sovereigns: toNumber(sovereigns),
    advancePerSovereign: toNumber(advance),
    monthlyInterestPct: toNumber(ratePct),
    months: toNumber(months),
  });

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="rounded-3xl border border-border-soft bg-surface-card p-5 shadow-lg shadow-primary/5 sm:p-7"
    >
      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
        <Field label={t.sovereignsLabel} help={t.sovereignsHelp} error={errors.sovereigns ?? undefined}>
          <UnitInput unit={dict.tools.unitSovereigns} value={sovereigns} onChange={setSovereigns} />
        </Field>
        <Field label={t.advanceLabel} help={t.advanceHelp} error={errors.advance ?? undefined}>
          <CurrencyInput value={advance} onChange={setAdvance} />
        </Field>
        <Field label={t.rateLabel} help={t.rateHelp} error={errors.ratePct ?? undefined}>
          <UnitInput unit="%" className="w-32" value={ratePct} onChange={setRatePct} />
        </Field>
        <Field label={t.monthsLabel} help={t.monthsHelp} error={errors.months ?? undefined}>
          <UnitInput unit={dict.tools.unitMonths} inputMode="numeric" value={months} onChange={setMonths} />
        </Field>
      </div>

      <div className="mt-7 rounded-2xl border border-border-soft bg-surface-sunken p-5">
        <h2 className="text-lg font-bold text-ink">{dict.tools.resultHeading}</h2>
        {/* Only the figures are announced as they change — the heading above is static. */}
        <div aria-live="polite">
          <dl className="mt-3">
            <ResultRow label={t.advanceRow} value={money(result.advance)} strong />
            <ResultRow label={t.monthlyInterestRow} value={money(result.monthlyInterest)} />
            <ResultRow label={t.totalInterestRow} value={money(result.totalInterest)} />
            <ResultRow label={t.totalRow} value={money(result.totalRepayment)} strong />
            <ResultRow label={t.rolledUpRow} value={money(result.rolledUpRepayment)} />
            <ResultRow label={t.annualSimpleRow} value={formatPct(result.annualSimpleRatePct)} />
            <ResultRow label={t.effectiveAnnualRow} value={formatPct(result.effectiveAnnualRatePct)} />
          </dl>
          <p className="mt-3 text-sm font-medium text-warn">{t.rolledUpNote}</p>
        </div>
      </div>
    </form>
  );
}
