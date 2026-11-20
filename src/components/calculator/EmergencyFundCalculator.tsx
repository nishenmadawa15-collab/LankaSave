"use client";

import { useState } from "react";
import { emergencyFund } from "@/lib/calculatorTools";
import { formatDuration } from "@/lib/i18n/format";
import { useMoney } from "@/lib/i18n/useMoney";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { CurrencyInput, Field, numberError, ResultRow, toNumber, UnitInput } from "./fields";

/** Months of cover worth planning for: below one is not a fund, above five years is not an emergency. */
const MAX_COVER_MONTHS = 60;

export default function EmergencyFundCalculator() {
  const dict = useDictionary();
  const money = useMoney();
  const t = dict.tools.emergencyFund;
  const v = dict.wizard.validation;

  const [essentials, setEssentials] = useState("60000");
  const [cover, setCover] = useState("6");
  const [saved, setSaved] = useState("0");
  const [monthly, setMonthly] = useState("10000");

  const errors = {
    essentials: numberError(v, t.essentialsLabel, essentials, { min: 0 }),
    cover: numberError(v, t.coverLabel, cover, { min: 1, max: MAX_COVER_MONTHS }),
    saved: numberError(v, t.savedLabel, saved, { min: 0 }),
    monthly: numberError(v, t.monthlyLabel, monthly, { min: 0 }),
  };

  // The engine reads anything out of range as zero, so a half-filled form still
  // shows a sane result beside the error rather than blanking out.
  const result = emergencyFund({
    monthlyEssentials: toNumber(essentials),
    monthsOfCover: toNumber(cover),
    currentSavings: toNumber(saved),
    monthlySaving: toNumber(monthly),
  });

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="rounded-3xl border border-border-soft bg-surface-card p-5 shadow-lg shadow-primary/5 sm:p-7"
    >
      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
        <Field label={t.essentialsLabel} help={t.essentialsHelp} error={errors.essentials ?? undefined}>
          <CurrencyInput value={essentials} onChange={setEssentials} />
        </Field>
        <Field label={t.coverLabel} help={t.coverHelp} error={errors.cover ?? undefined}>
          <UnitInput unit={dict.tools.unitMonths} inputMode="numeric" value={cover} onChange={setCover} />
        </Field>
        <Field label={t.savedLabel} error={errors.saved ?? undefined}>
          <CurrencyInput value={saved} onChange={setSaved} />
        </Field>
        <Field label={t.monthlyLabel} error={errors.monthly ?? undefined}>
          <CurrencyInput value={monthly} onChange={setMonthly} />
        </Field>
      </div>

      <div className="mt-7 rounded-2xl border border-border-soft bg-surface-sunken p-5">
        <h2 className="text-lg font-bold text-ink">{dict.tools.resultHeading}</h2>
        {/* Only the figures are announced as they change — the heading above is static. */}
        <div aria-live="polite">
          <dl className="mt-3">
            <ResultRow label={t.targetRow} value={money(result.targetFund)} strong />
            <ResultRow label={t.coveredRow} value={formatDuration(dict.duration, result.monthsCovered)} />
            {!result.funded && (
              <>
                <ResultRow label={t.shortfallRow} value={money(result.shortfall)} />
                <ResultRow
                  label={t.timeRow}
                  value={result.monthsToFund === null ? "—" : formatDuration(dict.duration, result.monthsToFund)}
                />
              </>
            )}
          </dl>
          {result.funded ? (
            <p className="mt-3 text-sm font-medium text-primary">{t.fundedNote}</p>
          ) : result.monthsToFund === null ? (
            <p className="mt-3 text-sm font-medium text-warn">{t.noSavingNote}</p>
          ) : null}
        </div>
      </div>
    </form>
  );
}
