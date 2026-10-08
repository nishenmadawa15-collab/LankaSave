"use client";

import { cloneElement, isValidElement, useEffect, useId, useMemo, useRef, useState, type ReactElement } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  calculate,
  formatLKR,
  formatMonthsAsYears,
  requiredMonthlyContribution,
  roundToCents,
  type CalculationResult,
} from "@/lib/calculator";
import { clearDraft, hasSaveConsent, loadDraft, saveDraft, setSaveConsent } from "@/lib/draftStorage";
import { buildPlanCsv, downloadTextFile, planFileBaseName } from "@/lib/exportPlan";
import { matchPlans, type PlanMatch } from "@/lib/plans";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { formatTemplate, type Dictionary } from "@/lib/i18n/dictionary";
import { getPlanInfo } from "@/lib/i18n/planLabels";
import PlanMatches from "./PlanMatches";

interface FormState {
  targetAmount: string;
  startingBalance: string;
  monthlyIncome: string;
  monthlyExpenses: string;
  monthlyDebt: string;
  monthlyBuffer: string;
  months: string;
  monthlyContribution: string;
  annualReturnPct: string;
  liquidityNeed: "anytime" | "some" | "locked" | "";
  lossTolerance: "no" | "yes" | "";
}

const initialState: FormState = {
  targetAmount: "1000000",
  startingBalance: "0",
  monthlyIncome: "",
  monthlyExpenses: "",
  monthlyDebt: "",
  monthlyBuffer: "0",
  months: "60",
  monthlyContribution: "",
  annualReturnPct: "8",
  liquidityNeed: "",
  lossTolerance: "",
};

type LivePreview =
  | { mode: "required-only"; requiredContribution: number; months: number }
  | {
      mode: "plan";
      result: CalculationResult;
      monthlyContribution: number;
      months: number;
      targetAmount: number;
      usingAffordable: boolean;
    };

function toNumber(value: string): number {
  const n = Number(value.replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : NaN;
}

function fieldError(
  v: Dictionary["wizard"]["validation"],
  label: string,
  value: string,
  opts?: { min?: number; max?: number; allowBlank?: boolean }
): string | null {
  if (value.trim() === "") return opts?.allowBlank ? null : formatTemplate(v.required, { label });
  const n = toNumber(value);
  if (Number.isNaN(n)) return formatTemplate(v.mustBeNumber, { label });
  if (opts?.min !== undefined && n < opts.min) return formatTemplate(v.mustBeAtLeast, { label, min: opts.min });
  if (opts?.max !== undefined && n > opts.max) return formatTemplate(v.mustBeAtMost, { label, max: opts.max });
  return null;
}

export default function CalculatorWizard() {
  const dict = useDictionary();
  const v = dict.wizard.validation;
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(initialState);
  const [touchedSteps, setTouchedSteps] = useState<Set<number>>(new Set());
  const [saveEnabled, setSaveEnabled] = useState(false);
  const [restoredNotice, setRestoredNotice] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const headingId = useId();

  // Restore a previously saved draft, once, after mount. This intentionally sets state
  // synchronously in an effect: localStorage is a client-only external store, so the first
  // render must match SSR output (defaults) and only pick up saved data once mounted —
  // doing this during render would cause a hydration mismatch instead.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!hasSaveConsent()) return;
    setSaveEnabled(true);
    const draft = loadDraft<FormState>();
    if (draft) {
      setForm({ ...initialState, ...draft.form });
      setStep(Math.min(3, Math.max(0, draft.step)));
      setRestoredNotice(true);
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Keep the saved draft in sync while save-on-this-device is enabled.
  useEffect(() => {
    if (!saveEnabled) return;
    saveDraft({ step, form });
  }, [saveEnabled, step, form]);

  function handleToggleSave(next: boolean) {
    setSaveEnabled(next);
    setSaveConsent(next);
    if (next) saveDraft({ step, form });
    setRestoredNotice(false);
  }

  function handleClearDraft() {
    clearDraft();
    setForm(initialState);
    setTouchedSteps(new Set());
    setStep(0);
    setRestoredNotice(false);
  }

  const affordableContribution = useMemo(() => {
    if (form.monthlyIncome.trim() === "" || form.monthlyExpenses.trim() === "") return null;
    const income = toNumber(form.monthlyIncome);
    const expenses = toNumber(form.monthlyExpenses);
    const debt = toNumber(form.monthlyDebt);
    const buffer = toNumber(form.monthlyBuffer);
    if ([income, expenses, debt, buffer].some(Number.isNaN)) return null;
    return income - expenses - debt - buffer;
  }, [form.monthlyIncome, form.monthlyExpenses, form.monthlyDebt, form.monthlyBuffer]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function errorsForStep(stepIndex: number): Record<string, string> {
    const errors: Record<string, string> = {};
    if (stepIndex === 0) {
      const targetErr = fieldError(v, v.labels.targetAmount, form.targetAmount, { min: 1 });
      if (targetErr) errors.targetAmount = targetErr;
      const startErr = fieldError(v, v.labels.startingBalance, form.startingBalance, { min: 0 });
      if (startErr) errors.startingBalance = startErr;
    }
    if (stepIndex === 1) {
      const incomeErr = fieldError(v, v.labels.monthlyIncome, form.monthlyIncome, { min: 0 });
      if (incomeErr) errors.monthlyIncome = incomeErr;
      const expensesErr = fieldError(v, v.labels.monthlyExpenses, form.monthlyExpenses, { min: 0 });
      if (expensesErr) errors.monthlyExpenses = expensesErr;
      const debtErr = fieldError(v, v.labels.monthlyDebt, form.monthlyDebt, { min: 0, allowBlank: true });
      if (debtErr) errors.monthlyDebt = debtErr;
      const bufferErr = fieldError(v, v.labels.monthlyBuffer, form.monthlyBuffer, { min: 0, allowBlank: true });
      if (bufferErr) errors.monthlyBuffer = bufferErr;
    }
    if (stepIndex === 2) {
      const monthsErr = fieldError(v, v.labels.months, form.months, { min: 1, max: 1200 });
      if (monthsErr) errors.months = monthsErr;
      const contribErr = fieldError(v, v.labels.monthlyContribution, form.monthlyContribution, { min: 0 });
      if (contribErr) errors.monthlyContribution = contribErr;
      const returnErr = fieldError(v, v.labels.annualReturnPct, form.annualReturnPct, { min: -50, max: 50 });
      if (returnErr) errors.annualReturnPct = returnErr;
    }
    return errors;
  }

  const currentErrors = errorsForStep(step);
  const hasErrors = Object.keys(currentErrors).length > 0;

  // Live preview: computed from whatever is filled in so far, on every step — not
  // gated behind reaching the last step. Before a contribution amount exists (typed,
  // or the affordable-contribution estimate from step 2), it still answers the one
  // question a bare target + deadline can answer: how much you'd need to save a
  // month. Once a contribution is known, it switches to a full on-track preview.
  const livePreview: LivePreview | null = useMemo(() => {
    const targetAmount = toNumber(form.targetAmount);
    const startingBalance = toNumber(form.startingBalance);
    const months = Math.round(toNumber(form.months));
    const annualReturnPct = toNumber(form.annualReturnPct);
    if (
      [targetAmount, startingBalance, months, annualReturnPct].some(Number.isNaN) ||
      targetAmount <= 0 ||
      months <= 0
    ) {
      return null;
    }

    const hasExplicitContribution = form.monthlyContribution.trim() !== "" && !Number.isNaN(toNumber(form.monthlyContribution));
    let monthlyContribution = hasExplicitContribution ? toNumber(form.monthlyContribution) : NaN;
    let usingAffordable = false;
    if (!hasExplicitContribution && affordableContribution !== null && affordableContribution >= 0) {
      monthlyContribution = affordableContribution;
      usingAffordable = true;
    }

    if (Number.isNaN(monthlyContribution)) {
      return {
        mode: "required-only",
        requiredContribution: requiredMonthlyContribution(targetAmount, startingBalance, annualReturnPct, months),
        months,
      };
    }

    return {
      mode: "plan",
      result: calculate({ targetAmount, startingBalance, months, monthlyContribution, annualReturnPct }),
      monthlyContribution,
      months,
      targetAmount,
      usingAffordable,
    };
  }, [
    form.targetAmount,
    form.startingBalance,
    form.months,
    form.monthlyContribution,
    form.annualReturnPct,
    affordableContribution,
  ]);

  const plans: PlanMatch[] = useMemo(() => {
    if (form.liquidityNeed === "" || form.lossTolerance === "") return [];
    return matchPlans(form.liquidityNeed, form.lossTolerance, Math.round(toNumber(form.months)) || 0);
  }, [form.liquidityNeed, form.lossTolerance, form.months]);

  function goNext() {
    setTouchedSteps((prev) => new Set(prev).add(step));
    const errs = errorsForStep(step);
    if (Object.keys(errs).length > 0) {
      summaryRef.current?.focus();
      return;
    }
    if (step === 1 && form.monthlyContribution.trim() === "" && affordableContribution !== null) {
      update("monthlyContribution", String(roundToCents(Math.max(0, affordableContribution))));
    }
    setStep((s) => Math.min(3, s + 1));
  }

  function goBack() {
    setStep((s) => Math.max(0, s - 1));
  }

  const showSummary = touchedSteps.has(step) && hasErrors;

  const liquidityOptions = [
    { value: "anytime", label: dict.wizard.step3.liquidityAnytime },
    { value: "some", label: dict.wizard.step3.liquiditySome },
    { value: "locked", label: dict.wizard.step3.liquidityLocked },
  ] as const;

  const lossOptions = [
    { value: "no", label: dict.wizard.step3.lossNo },
    { value: "yes", label: dict.wizard.step3.lossYes },
  ] as const;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
    <div className="rounded-2xl border border-border-soft bg-surface-card p-6 sm:p-8">
      <h3 id={headingId} className="sr-only">
        Goal calculator
      </h3>

      <ol className="flex flex-wrap items-center gap-x-2 gap-y-2 text-xs font-medium text-ink-muted" aria-label="Calculator steps">
        {dict.wizard.stepLabels.map((label, index) => (
          <li key={label} className="flex items-center gap-2">
            <span
              aria-current={index === step ? "step" : undefined}
              className={`tabular-nums flex h-7 w-7 items-center justify-center rounded-full ${
                index === step
                  ? "bg-primary text-primary-foreground"
                  : index < step
                  ? "bg-accent-soft text-primary"
                  : "border border-border-soft text-ink-muted"
              }`}
            >
              {index + 1}
            </span>
            <span className={index === step ? "text-ink" : ""}>{label}</span>
            {index < dict.wizard.stepLabels.length - 1 && <span aria-hidden="true" className="mx-1 text-border-soft">—</span>}
          </li>
        ))}
      </ol>

      <div className="mt-5 flex flex-wrap items-start justify-between gap-3 rounded-lg border border-border-soft bg-surface p-3">
        <label className="flex items-start gap-2 text-xs">
          <input
            type="checkbox"
            checked={saveEnabled}
            onChange={(e) => handleToggleSave(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-border-soft"
          />
          <span>
            <span className="block font-medium text-ink">{dict.wizard.saveTitle}</span>
            <span className="block text-ink-muted">{dict.wizard.saveDescription}</span>
          </span>
        </label>
        {saveEnabled && (
          <button
            type="button"
            onClick={handleClearDraft}
            className="min-h-9 shrink-0 rounded-md border border-border-soft px-3 text-xs font-medium text-ink-muted hover:bg-accent-soft"
          >
            {dict.wizard.clearDraft}
          </button>
        )}
      </div>

      {restoredNotice && (
        <div role="status" className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-accent-soft px-4 py-2 text-xs text-ink">
          <span>{dict.wizard.restoredNotice}</span>
          <button type="button" onClick={() => setRestoredNotice(false)} className="font-semibold text-primary">
            {dict.wizard.dismiss}
          </button>
        </div>
      )}

      {showSummary && (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <p className="font-semibold">{dict.wizard.fixErrors}</p>
          <ul className="mt-1 list-inside list-disc">
            {Object.values(currentErrors).map((msg) => (
              <li key={msg}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6" aria-labelledby={headingId}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
        {step === 0 && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label={dict.wizard.step0.targetLabel}
              help={dict.wizard.step0.targetHelp}
              error={touchedSteps.has(0) ? currentErrors.targetAmount : undefined}
            >
              <CurrencyInput value={form.targetAmount} onChange={(v) => update("targetAmount", v)} />
            </Field>
            <Field
              label={dict.wizard.step0.startingLabel}
              help={dict.wizard.step0.startingHelp}
              error={touchedSteps.has(0) ? currentErrors.startingBalance : undefined}
            >
              <CurrencyInput value={form.startingBalance} onChange={(v) => update("startingBalance", v)} />
            </Field>
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label={dict.wizard.step1.incomeLabel}
              help={dict.wizard.step1.incomeHelp}
              error={touchedSteps.has(1) ? currentErrors.monthlyIncome : undefined}
            >
              <CurrencyInput value={form.monthlyIncome} onChange={(v) => update("monthlyIncome", v)} />
            </Field>
            <Field
              label={dict.wizard.step1.expensesLabel}
              help={dict.wizard.step1.expensesHelp}
              error={touchedSteps.has(1) ? currentErrors.monthlyExpenses : undefined}
            >
              <CurrencyInput value={form.monthlyExpenses} onChange={(v) => update("monthlyExpenses", v)} />
            </Field>
            <Field
              label={dict.wizard.step1.debtLabel}
              help={dict.wizard.step1.debtHelp}
              error={touchedSteps.has(1) ? currentErrors.monthlyDebt : undefined}
            >
              <CurrencyInput value={form.monthlyDebt} onChange={(v) => update("monthlyDebt", v)} />
            </Field>
            <Field
              label={dict.wizard.step1.bufferLabel}
              help={dict.wizard.step1.bufferHelp}
              error={touchedSteps.has(1) ? currentErrors.monthlyBuffer : undefined}
            >
              <CurrencyInput value={form.monthlyBuffer} onChange={(v) => update("monthlyBuffer", v)} />
            </Field>

            <div className="sm:col-span-2 rounded-lg bg-accent-soft p-4 text-sm">
              {affordableContribution === null ? (
                <p className="text-ink-muted">{dict.wizard.step1.affordablePlaceholder}</p>
              ) : affordableContribution < 0 ? (
                <p className="font-medium text-red-700">
                  {formatTemplate(dict.wizard.step1.affordableNegative, {
                    amount: formatLKR(Math.abs(affordableContribution)),
                  })}
                </p>
              ) : (
                <p className="text-ink">
                  {formatTemplate(dict.wizard.step1.affordablePositive, { amount: formatLKR(affordableContribution) })}
                </p>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label={dict.wizard.step2.deadlineLabel}
              help={formatTemplate(dict.wizard.step2.deadlineHelp, {
                years: formatMonthsAsYears(Math.max(0, Math.round(toNumber(form.months) || 0))),
              })}
              error={touchedSteps.has(2) ? currentErrors.months : undefined}
            >
              <input
                type="text"
                inputMode="numeric"
                value={form.months}
                onChange={(e) => update("months", e.target.value)}
                className="min-h-11 w-full rounded-lg border border-border-soft bg-surface-card px-3 text-base text-ink"
              />
            </Field>
            <Field
              label={dict.wizard.step2.contributionLabel}
              help={
                affordableContribution !== null && toNumber(form.monthlyContribution) > affordableContribution
                  ? dict.wizard.step2.contributionHelpWarn
                  : dict.wizard.step2.contributionHelpDefault
              }
              error={touchedSteps.has(2) ? currentErrors.monthlyContribution : undefined}
              warn={
                affordableContribution !== null &&
                !Number.isNaN(toNumber(form.monthlyContribution)) &&
                toNumber(form.monthlyContribution) > affordableContribution
              }
            >
              <CurrencyInput value={form.monthlyContribution} onChange={(v) => update("monthlyContribution", v)} />
            </Field>
            <Field
              label={dict.wizard.step2.returnLabel}
              help={dict.wizard.step2.returnHelp}
              error={touchedSteps.has(2) ? currentErrors.annualReturnPct : undefined}
            >
              <AnnualReturnInput value={form.annualReturnPct} onChange={(v) => update("annualReturnPct", v)} />
            </Field>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <fieldset>
              <legend className="text-sm font-semibold text-ink">{dict.wizard.step3.liquidityLegend}</legend>
              <p className="mt-1 text-xs text-ink-muted">{dict.wizard.step3.liquidityHelp}</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {liquidityOptions.map((opt) => (
                  <label
                    key={opt.value}
                    className={`min-h-11 flex cursor-pointer items-center justify-center rounded-lg border px-3 text-sm font-medium ${
                      form.liquidityNeed === opt.value
                        ? "border-primary bg-accent-soft text-primary"
                        : "border-border-soft text-ink-muted"
                    }`}
                  >
                    <input
                      type="radio"
                      name="liquidityNeed"
                      value={opt.value}
                      checked={form.liquidityNeed === opt.value}
                      onChange={() => update("liquidityNeed", opt.value as FormState["liquidityNeed"])}
                      className="sr-only"
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-sm font-semibold text-ink">{dict.wizard.step3.lossLegend}</legend>
              <p className="mt-1 text-xs text-ink-muted">{dict.wizard.step3.lossHelp}</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {lossOptions.map((opt) => (
                  <label
                    key={opt.value}
                    className={`min-h-11 flex cursor-pointer items-center justify-center rounded-lg border px-3 text-center text-sm font-medium ${
                      form.lossTolerance === opt.value
                        ? "border-primary bg-accent-soft text-primary"
                        : "border-border-soft text-ink-muted"
                    }`}
                  >
                    <input
                      type="radio"
                      name="lossTolerance"
                      value={opt.value}
                      checked={form.lossTolerance === opt.value}
                      onChange={() => update("lossTolerance", opt.value as FormState["lossTolerance"])}
                      className="sr-only"
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </fieldset>

            <PlanMatches
              liquidityNeed={form.liquidityNeed}
              lossTolerance={form.lossTolerance}
              months={Math.round(toNumber(form.months)) || 0}
            />

            {livePreview?.mode === "plan" && (
              <ExportPlanSection
                annualReturnPct={form.annualReturnPct}
                startingBalance={toNumber(form.startingBalance)}
                preview={livePreview}
                plans={plans}
              />
            )}
          </div>
        )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-8 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={goBack}
          disabled={step === 0}
          className="min-h-11 rounded-lg border border-border-soft px-5 text-sm font-semibold text-ink disabled:opacity-40"
        >
          {dict.wizard.back}
        </button>
        {step < 3 ? (
          <button
            type="button"
            onClick={goNext}
            className="min-h-11 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            {dict.wizard.next}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setForm(initialState);
              setTouchedSteps(new Set());
              setStep(0);
            }}
            className="min-h-11 rounded-lg border border-border-soft px-5 text-sm font-semibold text-ink hover:bg-accent-soft"
          >
            {dict.wizard.startOver}
          </button>
        )}
      </div>
    </div>

    <LivePreviewPanel preview={livePreview} annualReturnPct={form.annualReturnPct} />
    </div>
  );
}

function LivePreviewPanel({
  preview,
  annualReturnPct,
}: {
  preview: LivePreview | null;
  annualReturnPct: string;
}) {
  const dict = useDictionary();
  const lp = dict.wizard.livePreview;

  return (
    <aside className="lg:sticky lg:top-20">
      <div className="rounded-2xl border border-border-soft bg-surface-card p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
          </span>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">{lp.badge}</h4>
        </div>

        {!preview ? (
          <div className="mt-4 flex flex-col items-center gap-3 py-6 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-primary">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6">
                <path
                  d="M4 19V10M10 19V5M16 19v-7M22 19H2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <p className="text-sm text-ink-muted">{lp.placeholder}</p>
          </div>
        ) : preview.mode === "required-only" ? (
          <div className="mt-4">
            <p className="text-xs text-ink-muted">
              {formatTemplate(lp.requiredOnlyLead, { years: formatMonthsAsYears(preview.months) })}
            </p>
            <p className="tabular-nums text-2xl font-bold text-ink">
              {formatLKR(preview.requiredContribution)}
              <span className="text-sm font-medium text-ink-muted">{lp.perMonth}</span>
            </p>
            <p className="mt-3 rounded-md bg-accent-soft px-3 py-2 text-xs text-ink">{lp.requiredOnlyNote}</p>
            <p className="mt-3 text-[11px] text-ink-muted">{formatTemplate(lp.hypotheticalNote, { rate: annualReturnPct })}</p>
          </div>
        ) : (
          <div className="mt-4">
            <p className="text-xs text-ink-muted">{lp.projectedBalance}</p>
            <p className="tabular-nums text-2xl font-bold text-ink">{formatLKR(preview.result.projectedBalance)}</p>

            <p
              className={`mt-2 text-xs font-medium ${preview.result.onTrack ? "text-primary" : "text-amber-700"}`}
            >
              {preview.result.onTrack
                ? preview.result.monthsToTarget !== null
                  ? formatTemplate(lp.onTrackReached, { time: formatMonthsAsYears(preview.result.monthsToTarget) })
                  : lp.onTrackDeadline
                : formatTemplate(lp.shortBy, { amount: formatLKR(preview.targetAmount - preview.result.projectedBalance) })}
            </p>

            <dl className="mt-4 space-y-2 border-t border-border-soft pt-4 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">{lp.monthlyContribution}</dt>
                <dd className="tabular-nums font-semibold text-ink">{formatLKR(preview.monthlyContribution)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">{lp.totalContributed}</dt>
                <dd className="tabular-nums font-semibold text-ink">{formatLKR(preview.result.contributed)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">{lp.modeledGrowth}</dt>
                <dd
                  className={`tabular-nums font-semibold ${preview.result.modeledGrowth < 0 ? "text-red-700" : "text-ink"}`}
                >
                  {formatLKR(preview.result.modeledGrowth)}
                </dd>
              </div>
              {!preview.result.onTrack && (
                <div className="flex items-center justify-between">
                  <dt className="text-ink-muted">{lp.needInstead}</dt>
                  <dd className="tabular-nums font-semibold text-ink">
                    {formatLKR(preview.result.requiredContribution)}
                    {lp.perMonth}
                  </dd>
                </div>
              )}
            </dl>

            {preview.usingAffordable && (
              <p className="mt-3 rounded-md bg-accent-soft px-3 py-2 text-xs text-ink">{lp.usingAffordableNote}</p>
            )}

            <p className="mt-3 text-[11px] text-ink-muted">{formatTemplate(lp.hypotheticalNote, { rate: annualReturnPct })}</p>
          </div>
        )}
      </div>
    </aside>
  );
}

function ExportPlanSection({
  preview,
  plans,
  startingBalance,
  annualReturnPct,
}: {
  preview: Extract<LivePreview, { mode: "plan" }>;
  plans: PlanMatch[];
  startingBalance: number;
  annualReturnPct: string;
}) {
  const dict = useDictionary();
  const ex = dict.wizard.exportSection;
  const namedPlans = plans.map((p) => ({ ...p, name: getPlanInfo(dict, p.id).name }));
  const eligiblePlans = namedPlans.filter((p) => p.eligible);
  const generatedAt = new Date();
  const generatedLabel = generatedAt.toLocaleDateString("en-LK", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  function handleDownloadCsv() {
    const csv = buildPlanCsv({
      generatedAt,
      targetAmount: preview.targetAmount,
      startingBalance,
      months: preview.months,
      monthlyContribution: preview.monthlyContribution,
      annualReturnPct: Number(annualReturnPct) || 0,
      result: preview.result,
      eligiblePlans: namedPlans,
    });
    downloadTextFile(`${planFileBaseName(generatedAt)}.csv`, csv, "text/csv;charset=utf-8");
  }

  return (
    <div className="rounded-xl border border-border-soft bg-surface-card p-5">
      <h4 className="font-semibold text-ink">{ex.heading}</h4>
      <p className="mt-1 text-xs text-ink-muted">{ex.description}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleDownloadCsv}
          className="min-h-11 rounded-lg border border-border-soft px-5 text-sm font-semibold text-ink transition-colors hover:bg-accent-soft"
        >
          {ex.downloadCsv}
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-11 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          {ex.savePdf}
        </button>
      </div>

      {/* Hidden on screen; shown only by the print stylesheet (globals.css) when "Save as PDF" triggers window.print(). */}
      <div id="print-plan-summary" className="hidden print:block">
        <h1 className="text-2xl font-bold text-ink">{ex.printTitle}</h1>
        <p className="mt-1 text-sm text-ink-muted">{formatTemplate(ex.printGenerated, { date: generatedLabel })}</p>

        <h2 className="mt-6 text-lg font-semibold text-ink">{ex.printInputsHeading}</h2>
        <table className="mt-2 w-full border-collapse text-sm">
          <tbody>
            <PrintRow label={dict.wizard.step0.targetLabel} value={formatLKR(preview.targetAmount)} />
            <PrintRow label={dict.wizard.step0.startingLabel} value={formatLKR(startingBalance)} />
            <PrintRow label={dict.wizard.step2.deadlineLabel} value={formatMonthsAsYears(preview.months)} />
            <PrintRow label={dict.wizard.step2.contributionLabel} value={formatLKR(preview.monthlyContribution)} />
            <PrintRow label={dict.wizard.step2.returnLabel} value={`${annualReturnPct}%`} />
          </tbody>
        </table>

        <h2 className="mt-6 text-lg font-semibold text-ink">{ex.printResultsHeading}</h2>
        <table className="mt-2 w-full border-collapse text-sm">
          <tbody>
            <PrintRow label={dict.wizard.livePreview.onTrackDeadline} value={preview.result.onTrack ? "Yes" : "No"} />
            <PrintRow label={dict.wizard.livePreview.projectedBalance} value={formatLKR(preview.result.projectedBalance)} />
            <PrintRow label={dict.wizard.livePreview.totalContributed} value={formatLKR(preview.result.contributed)} />
            <PrintRow label={dict.wizard.livePreview.modeledGrowth} value={formatLKR(preview.result.modeledGrowth)} />
            {!preview.result.onTrack && (
              <PrintRow
                label={dict.wizard.livePreview.needInstead}
                value={`${formatLKR(preview.result.requiredContribution)}${dict.wizard.livePreview.perMonth}`}
              />
            )}
          </tbody>
        </table>

        {eligiblePlans.length > 0 && (
          <>
            <h2 className="mt-6 text-lg font-semibold text-ink">{ex.printPlansHeading}</h2>
            {eligiblePlans.map((plan) => (
              <div key={plan.id} className="mt-3">
                <p className="font-semibold text-ink">{plan.name}</p>
                <table className="mt-1 w-full border-collapse text-sm">
                  <tbody>
                    {plan.candidateProducts.map((product) => (
                      <PrintRow
                        key={`${product.provider}-${product.category}`}
                        label={`${product.provider} · ${product.category}`}
                        value={product.rate}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </>
        )}

        <p className="mt-6 text-xs text-ink-muted">{ex.printDisclaimer}</p>
      </div>
    </div>
  );
}

function PrintRow({ label, value }: { label: string; value: string }) {
  return (
    <tr className="border-b border-border-soft">
      <td className="py-1.5 pr-4 text-ink-muted">{label}</td>
      <td className="py-1.5 text-right font-semibold text-ink">{value}</td>
    </tr>
  );
}

function Field({
  label,
  help,
  error,
  warn,
  children,
}: {
  label: string;
  help?: string;
  error?: string;
  warn?: boolean;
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

  return (
    <div>
      <label htmlFor={inputId} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <div className="mt-1.5">{field}</div>
      {error ? (
        <p id={noteId} className="mt-1.5 text-xs font-medium text-red-700">
          {error}
        </p>
      ) : help ? (
        <p id={noteId} className={`mt-1.5 text-xs ${warn ? "font-medium text-amber-700" : "text-ink-muted"}`}>
          {help}
        </p>
      ) : null}
    </div>
  );
}

interface SimpleInputProps {
  value: string;
  onChange: (v: string) => void;
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}

function CurrencyInput({ value, onChange, id, ...rest }: SimpleInputProps) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border-soft bg-surface-card px-3">
      <span className="text-sm text-ink-muted">LKR</span>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-11 w-full bg-transparent text-base text-ink outline-none"
        {...rest}
      />
    </div>
  );
}

function AnnualReturnInput({ value, onChange, id, ...rest }: SimpleInputProps) {
  return (
    <div className="flex items-center gap-2">
      <input
        id={id}
        type="text"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-11 w-24 rounded-lg border border-border-soft bg-surface-card px-3 text-base text-ink"
        {...rest}
      />
      <span className="text-ink-muted">%</span>
      <div className="ml-2 flex gap-1">
        {["0", "8", "10"].map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => onChange(preset)}
            className="min-h-9 rounded-md border border-border-soft px-2.5 text-xs font-medium text-ink-muted hover:bg-accent-soft"
          >
            {preset}%
          </button>
        ))}
      </div>
    </div>
  );
}
