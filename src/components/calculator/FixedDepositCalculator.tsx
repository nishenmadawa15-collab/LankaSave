"use client";

import { useState } from "react";
import { fixedDeposit, type FixedDepositInputs } from "@/lib/calculatorTools";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { useMoney } from "@/lib/i18n/useMoney";
import { CurrencyInput, Field, numberError, ResultRow, toNumber, UnitInput } from "./fields";

function formatPct(value: number): string {
  return `${value.toFixed(2)}%`;
}

export default function FixedDepositCalculator() {
  const dict = useDictionary();
  const money = useMoney();
  const t = dict.tools.fixedDeposit;
  const v = dict.wizard.validation;

  const [deposit, setDeposit] = useState("1000000");
  const [ratePct, setRatePct] = useState("12");
  const [months, setMonths] = useState("12");
  // The rate deducted at source on fixed deposit interest in Sri Lanka,
  // confirmed against the Inland Revenue Department's circular SEC/2025/E/02.
  const [taxPct, setTaxPct] = useState("10");
  const [payout, setPayout] = useState<FixedDepositInputs["payout"]>("maturity");

  const payoutOptions: { value: FixedDepositInputs["payout"]; label: string }[] = [
    { value: "maturity", label: t.payoutMaturity },
    { value: "monthly", label: t.payoutMonthly },
  ];

  const errors = {
    deposit: numberError(v, t.depositLabel, deposit, { min: 0 }),
    ratePct: numberError(v, t.rateLabel, ratePct, { min: 0, max: 50 }),
    months: numberError(v, t.monthsLabel, months, { min: 0, max: 120 }),
    taxPct: numberError(v, t.taxLabel, taxPct, { min: 0, max: 100 }),
  };

  const result = fixedDeposit({
    deposit: toNumber(deposit),
    annualRatePct: toNumber(ratePct),
    months: toNumber(months),
    payout,
    withholdingTaxPct: toNumber(taxPct),
  });

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="rounded-3xl border border-border-soft bg-surface-card p-5 shadow-lg shadow-primary/5 sm:p-7"
    >
      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
        <Field label={t.depositLabel} help={t.depositHelp} error={errors.deposit ?? undefined}>
          <CurrencyInput value={deposit} onChange={setDeposit} />
        </Field>
        <Field label={t.rateLabel} help={t.rateHelp} error={errors.ratePct ?? undefined}>
          <UnitInput unit="%" className="w-32" value={ratePct} onChange={setRatePct} />
        </Field>
        <Field label={t.monthsLabel} help={t.monthsHelp} error={errors.months ?? undefined}>
          <UnitInput unit={dict.tools.unitMonths} inputMode="numeric" value={months} onChange={setMonths} />
        </Field>
        <Field label={t.taxLabel} help={t.taxHelp} error={errors.taxPct ?? undefined}>
          <UnitInput unit="%" className="w-32" value={taxPct} onChange={setTaxPct} />
        </Field>
      </div>

      <fieldset className="mt-6">
        <legend className="text-sm font-semibold text-ink">{t.payoutLabel}</legend>
        <p className="mt-1 text-xs text-ink-muted">{t.payoutHelp}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {payoutOptions.map((opt) => (
            <label
              key={opt.value}
              className={`min-h-12 flex cursor-pointer items-center justify-center rounded-2xl border-2 px-3 py-2 text-center text-sm font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary ${
                payout === opt.value
                  ? "border-primary bg-accent-soft text-primary"
                  : "border-border-soft text-ink-muted hover:border-primary/40 hover:text-ink"
              }`}
            >
              <input
                type="radio"
                name="payout"
                value={opt.value}
                checked={payout === opt.value}
                onChange={() => setPayout(opt.value)}
                className="sr-only"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-7 rounded-2xl border border-border-soft bg-surface-sunken p-5">
        <h2 className="text-lg font-bold text-ink">{dict.tools.resultHeading}</h2>
        {/* Only the figures are announced as they change — the heading above is static. */}
        <div aria-live="polite">
          <dl className="mt-3">
            <ResultRow label={t.grossInterestRow} value={money(result.grossInterest)} />
            <ResultRow label={t.taxRow} value={money(result.tax)} />
            <ResultRow label={t.netInterestRow} value={money(result.netInterest)} strong />
            {payout === "monthly" && (
              <ResultRow label={t.monthlyPayoutRow} value={money(result.monthlyNetPayout)} />
            )}
            {payout === "maturity" && (
              <ResultRow label={t.totalRow} value={money(result.totalAtMaturity)} strong />
            )}
            <ResultRow label={t.netAerRow} value={formatPct(result.netEffectiveAnnualPct)} />
          </dl>
          <p className="mt-3 text-sm text-ink-muted">{t.taxNote}</p>
        </div>
      </div>
    </form>
  );
}
