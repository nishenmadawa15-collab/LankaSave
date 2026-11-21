"use client";

import { useState } from "react";
import { housingLoan } from "@/lib/calculatorTools";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { useMoney } from "@/lib/i18n/useMoney";
import { CurrencyInput, Field, numberError, ResultRow, toNumber, UnitInput } from "./fields";

const MONTHS_PER_YEAR = 12;

export default function HousingLoanCalculator() {
  const dict = useDictionary();
  const money = useMoney();
  const t = dict.tools.housingLoan;
  const v = dict.wizard.validation;

  const [amount, setAmount] = useState("10000000");
  // Mid-range of what Sri Lankan banks were quoting on housing loans. Almost
  // every one of them is variable, so this is a starting point for the sum, not
  // a rate that holds for the whole term — which is what the note below says.
  const [ratePct, setRatePct] = useState("12");
  const [years, setYears] = useState("20");

  const errors = {
    amount: numberError(v, t.amountLabel, amount, { min: 0 }),
    ratePct: numberError(v, t.rateLabel, ratePct, { min: 0, max: 50 }),
    years: numberError(v, t.yearsLabel, years, { min: 0, max: 40 }),
  };

  const result = housingLoan({
    amount: toNumber(amount),
    annualRatePct: toNumber(ratePct),
    months: toNumber(years) * MONTHS_PER_YEAR,
  });

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="rounded-3xl border border-border-soft bg-surface-card p-5 shadow-lg shadow-primary/5 sm:p-7"
    >
      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
        <Field label={t.amountLabel} help={t.amountHelp} error={errors.amount ?? undefined}>
          <CurrencyInput value={amount} onChange={setAmount} />
        </Field>
        <Field label={t.rateLabel} help={t.rateHelp} error={errors.ratePct ?? undefined}>
          <UnitInput unit="%" className="w-32" value={ratePct} onChange={setRatePct} />
        </Field>
        <Field label={t.yearsLabel} help={t.yearsHelp} error={errors.years ?? undefined}>
          <UnitInput unit={dict.tools.unitYears} inputMode="numeric" value={years} onChange={setYears} />
        </Field>
      </div>

      <div className="mt-7 rounded-2xl border border-border-soft bg-surface-sunken p-5">
        <h2 className="text-lg font-bold text-ink">{dict.tools.resultHeading}</h2>
        {/* Only the figures are announced as they change — the heading above is static. */}
        <div aria-live="polite">
          <dl className="mt-3">
            <ResultRow label={t.instalmentRow} value={money(result.monthlyInstalment)} strong />
            <ResultRow label={t.totalInterestRow} value={money(result.totalInterest)} />
            <ResultRow label={t.totalRepaymentRow} value={money(result.totalRepayment)} strong />
            <ResultRow label={t.firstInterestRow} value={money(result.firstPaymentInterest)} />
            <ResultRow label={t.firstPrincipalRow} value={money(result.firstPaymentPrincipal)} />
          </dl>
          <p className="mt-3 text-sm text-ink-muted">{t.variableRateNote}</p>
        </div>
      </div>
    </form>
  );
}
