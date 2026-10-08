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

const STEP_LABELS = ["Goal", "Budget", "Contribution", "Review"];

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

function fieldError(label: string, value: string, opts?: { min?: number; max?: number; allowBlank?: boolean }): string | null {
  if (value.trim() === "") return opts?.allowBlank ? null : `Enter ${label}.`;
  const n = toNumber(value);
  if (Number.isNaN(n)) return `${label} must be a number.`;
  if (opts?.min !== undefined && n < opts.min) return `${label} must be at least ${opts.min}.`;
  if (opts?.max !== undefined && n > opts.max) return `${label} must be at most ${opts.max}.`;
  return null;
}

export default function CalculatorWizard() {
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
      const targetErr = fieldError("your target amount", form.targetAmount, { min: 1 });
      if (targetErr) errors.targetAmount = targetErr;
      const startErr = fieldError("a starting balance", form.startingBalance, { min: 0 });
      if (startErr) errors.startingBalance = startErr;
    }
    if (stepIndex === 1) {
      const incomeErr = fieldError("your monthly income", form.monthlyIncome, { min: 0 });
      if (incomeErr) errors.monthlyIncome = incomeErr;
      const expensesErr = fieldError("your monthly expenses", form.monthlyExpenses, { min: 0 });
      if (expensesErr) errors.monthlyExpenses = expensesErr;
      const debtErr = fieldError("your monthly debt repayments", form.monthlyDebt, { min: 0, allowBlank: true });
      if (debtErr) errors.monthlyDebt = debtErr;
      const bufferErr = fieldError("a monthly buffer", form.monthlyBuffer, { min: 0, allowBlank: true });
      if (bufferErr) errors.monthlyBuffer = bufferErr;
    }
    if (stepIndex === 2) {
      const monthsErr = fieldError("a deadline in months", form.months, { min: 1, max: 1200 });
      if (monthsErr) errors.months = monthsErr;
      const contribErr = fieldError("a monthly contribution", form.monthlyContribution, { min: 0 });
      if (contribErr) errors.monthlyContribution = contribErr;
      const returnErr = fieldError("an assumed annual return", form.annualReturnPct, { min: -50, max: 50 });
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

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
    <div className="rounded-2xl border border-border-soft bg-surface-card p-6 sm:p-8">
      <h3 id={headingId} className="sr-only">
        Goal calculator
      </h3>

      <ol className="flex flex-wrap items-center gap-x-2 gap-y-2 text-xs font-medium text-ink-muted" aria-label="Calculator steps">
        {STEP_LABELS.map((label, index) => (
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
            {index < STEP_LABELS.length - 1 && <span aria-hidden="true" className="mx-1 text-border-soft">—</span>}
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
            <span className="block font-medium text-ink">Save my progress in this browser</span>
            <span className="block text-ink-muted">
              Stays on this device only — nothing is sent anywhere. Don&apos;t enable this on a shared or public
              computer.
            </span>
          </span>
        </label>
        {saveEnabled && (
          <button
            type="button"
            onClick={handleClearDraft}
            className="min-h-9 shrink-0 rounded-md border border-border-soft px-3 text-xs font-medium text-ink-muted hover:bg-accent-soft"
          >
            Clear saved draft
          </button>
        )}
      </div>

      {restoredNotice && (
        <div role="status" className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-accent-soft px-4 py-2 text-xs text-ink">
          <span>Resumed your saved draft from this browser.</span>
          <button type="button" onClick={() => setRestoredNotice(false)} className="font-semibold text-primary">
            Dismiss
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
          <p className="font-semibold">Please fix the following before continuing:</p>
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
              label="Target amount"
              help="What you want to have saved, in LKR."
              error={touchedSteps.has(0) ? currentErrors.targetAmount : undefined}
            >
              <CurrencyInput value={form.targetAmount} onChange={(v) => update("targetAmount", v)} />
            </Field>
            <Field
              label="Starting balance"
              help="Money already set aside toward this goal, if any."
              error={touchedSteps.has(0) ? currentErrors.startingBalance : undefined}
            >
              <CurrencyInput value={form.startingBalance} onChange={(v) => update("startingBalance", v)} />
            </Field>
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Monthly income"
              help="Net (take-home) income, not gross salary."
              error={touchedSteps.has(1) ? currentErrors.monthlyIncome : undefined}
            >
              <CurrencyInput value={form.monthlyIncome} onChange={(v) => update("monthlyIncome", v)} />
            </Field>
            <Field
              label="Monthly essential expenses"
              help="Rent, food, utilities, transport and other recurring costs."
              error={touchedSteps.has(1) ? currentErrors.monthlyExpenses : undefined}
            >
              <CurrencyInput value={form.monthlyExpenses} onChange={(v) => update("monthlyExpenses", v)} />
            </Field>
            <Field
              label="Monthly debt repayments"
              help="Loan or credit instalments. Leave blank if none."
              error={touchedSteps.has(1) ? currentErrors.monthlyDebt : undefined}
            >
              <CurrencyInput value={form.monthlyDebt} onChange={(v) => update("monthlyDebt", v)} />
            </Field>
            <Field
              label="Monthly buffer"
              help="A safety margin to leave unallocated before saving."
              error={touchedSteps.has(1) ? currentErrors.monthlyBuffer : undefined}
            >
              <CurrencyInput value={form.monthlyBuffer} onChange={(v) => update("monthlyBuffer", v)} />
            </Field>

            <div className="sm:col-span-2 rounded-lg bg-accent-soft p-4 text-sm">
              {affordableContribution === null ? (
                <p className="text-ink-muted">
                  Affordable monthly contribution appears here once income and expenses are filled in.
                </p>
              ) : affordableContribution < 0 ? (
                <p className="font-medium text-red-700">
                  Your expenses, debt and buffer exceed your income by{" "}
                  {formatLKR(Math.abs(affordableContribution))} a month. Consider adjusting your budget before
                  committing to a savings contribution.
                </p>
              ) : (
                <p className="text-ink">
                  Affordable monthly contribution:{" "}
                  <span className="tabular-nums font-semibold">{formatLKR(affordableContribution)}</span>. You can
                  use this, or set your own, on the next step.
                </p>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Deadline (months)"
              help={`${formatMonthsAsYears(Math.max(0, Math.round(toNumber(form.months) || 0)))} from now.`}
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
              label="Monthly contribution"
              help={
                affordableContribution !== null && toNumber(form.monthlyContribution) > affordableContribution
                  ? "This is more than your affordable contribution from the previous step."
                  : "How much you plan to save each month."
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
              label="Assumed annual return"
              help="Hypothetical, not a promised return. Try 0%, 8% or 10% to compare."
              error={touchedSteps.has(2) ? currentErrors.annualReturnPct : undefined}
            >
              <AnnualReturnInput value={form.annualReturnPct} onChange={(v) => update("annualReturnPct", v)} />
            </Field>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <fieldset>
              <legend className="text-sm font-semibold text-ink">Liquidity need</legend>
              <p className="mt-1 text-xs text-ink-muted">How soon might you need to access this money?</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {[
                  { value: "anytime", label: "Anytime" },
                  { value: "some", label: "Some flexibility" },
                  { value: "locked", label: "Can lock in" },
                ].map((opt) => (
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
              <legend className="text-sm font-semibold text-ink">Loss tolerance</legend>
              <p className="mt-1 text-xs text-ink-muted">
                Could you accept this balance temporarily falling in value?
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {[
                  { value: "no", label: "No — capital stability matters most" },
                  { value: "yes", label: "Yes — I can accept temporary drops" },
                ].map((opt) => (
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
          Back
        </button>
        {step < 3 ? (
          <button
            type="button"
            onClick={goNext}
            className="min-h-11 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            Next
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
            Start over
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
  return (
    <aside className="lg:sticky lg:top-20">
      <div className="rounded-2xl border border-border-soft bg-surface-card p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
          </span>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Live preview</h4>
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
            <p className="text-sm text-ink-muted">
              Enter your target amount — your result appears here instantly, no need to finish the form first.
            </p>
          </div>
        ) : preview.mode === "required-only" ? (
          <div className="mt-4">
            <p className="text-xs text-ink-muted">To reach your goal in {formatMonthsAsYears(preview.months)}, save</p>
            <p className="tabular-nums text-2xl font-bold text-ink">
              {formatLKR(preview.requiredContribution)}
              <span className="text-sm font-medium text-ink-muted">/mo</span>
            </p>
            <p className="mt-3 rounded-md bg-accent-soft px-3 py-2 text-xs text-ink">
              Add your income and expenses to see what&apos;s actually affordable, and your full projected balance.
            </p>
            <p className="mt-3 text-[11px] text-ink-muted">
              Hypothetical {annualReturnPct}% annual return. Illustrative, not a promised outcome.
            </p>
          </div>
        ) : (
          <div className="mt-4">
            <p className="text-xs text-ink-muted">Projected balance</p>
            <p className="tabular-nums text-2xl font-bold text-ink">{formatLKR(preview.result.projectedBalance)}</p>

            <p
              className={`mt-2 text-xs font-medium ${preview.result.onTrack ? "text-primary" : "text-amber-700"}`}
            >
              {preview.result.onTrack
                ? preview.result.monthsToTarget !== null
                  ? `On track — reached in ${formatMonthsAsYears(preview.result.monthsToTarget)}`
                  : "On track for your deadline"
                : `Short by ${formatLKR(preview.targetAmount - preview.result.projectedBalance)}`}
            </p>

            <dl className="mt-4 space-y-2 border-t border-border-soft pt-4 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">Monthly contribution</dt>
                <dd className="tabular-nums font-semibold text-ink">{formatLKR(preview.monthlyContribution)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">You contribute in total</dt>
                <dd className="tabular-nums font-semibold text-ink">{formatLKR(preview.result.contributed)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">Modeled growth</dt>
                <dd
                  className={`tabular-nums font-semibold ${preview.result.modeledGrowth < 0 ? "text-red-700" : "text-ink"}`}
                >
                  {formatLKR(preview.result.modeledGrowth)}
                </dd>
              </div>
              {!preview.result.onTrack && (
                <div className="flex items-center justify-between">
                  <dt className="text-ink-muted">You&apos;d need instead</dt>
                  <dd className="tabular-nums font-semibold text-ink">{formatLKR(preview.result.requiredContribution)}/mo</dd>
                </div>
              )}
            </dl>

            {preview.usingAffordable && (
              <p className="mt-3 rounded-md bg-accent-soft px-3 py-2 text-xs text-ink">
                Using your affordable contribution as a preview — set your own amount in step 3.
              </p>
            )}

            <p className="mt-3 text-[11px] text-ink-muted">
              Hypothetical {annualReturnPct}% annual return. Illustrative, not a promised outcome.
            </p>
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
  const eligiblePlans = plans.filter((p) => p.eligible);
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
      eligiblePlans: plans,
    });
    downloadTextFile(`${planFileBaseName(generatedAt)}.csv`, csv, "text/csv;charset=utf-8");
  }

  return (
    <div className="rounded-xl border border-border-soft bg-surface-card p-5">
      <h4 className="font-semibold text-ink">Download or save your plan</h4>
      <p className="mt-1 text-xs text-ink-muted">
        A dated snapshot of this exact plan — your inputs, results and matched products. Nothing is sent anywhere;
        both files are generated in your browser.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleDownloadCsv}
          className="min-h-11 rounded-lg border border-border-soft px-5 text-sm font-semibold text-ink transition-colors hover:bg-accent-soft"
        >
          Download CSV
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-11 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          Save as PDF
        </button>
      </div>

      {/* Hidden on screen; shown only by the print stylesheet (globals.css) when "Save as PDF" triggers window.print(). */}
      <div id="print-plan-summary" className="hidden print:block">
        <h1 className="text-2xl font-bold text-ink">LankaSave — Your Savings Plan</h1>
        <p className="mt-1 text-sm text-ink-muted">Generated {generatedLabel}</p>

        <h2 className="mt-6 text-lg font-semibold text-ink">Your inputs</h2>
        <table className="mt-2 w-full border-collapse text-sm">
          <tbody>
            <PrintRow label="Target amount" value={formatLKR(preview.targetAmount)} />
            <PrintRow label="Starting balance" value={formatLKR(startingBalance)} />
            <PrintRow label="Deadline" value={formatMonthsAsYears(preview.months)} />
            <PrintRow label="Monthly contribution" value={formatLKR(preview.monthlyContribution)} />
            <PrintRow label="Assumed annual return" value={`${annualReturnPct}%`} />
          </tbody>
        </table>

        <h2 className="mt-6 text-lg font-semibold text-ink">Your results</h2>
        <table className="mt-2 w-full border-collapse text-sm">
          <tbody>
            <PrintRow label="On track" value={preview.result.onTrack ? "Yes" : "No"} />
            <PrintRow label="Projected balance" value={formatLKR(preview.result.projectedBalance)} />
            <PrintRow label="Total contributed" value={formatLKR(preview.result.contributed)} />
            <PrintRow label="Modeled growth" value={formatLKR(preview.result.modeledGrowth)} />
            {!preview.result.onTrack && (
              <PrintRow
                label="Contribution needed instead"
                value={`${formatLKR(preview.result.requiredContribution)}/mo`}
              />
            )}
          </tbody>
        </table>

        {eligiblePlans.length > 0 && (
          <>
            <h2 className="mt-6 text-lg font-semibold text-ink">Suitable plan types</h2>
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

        <p className="mt-6 text-xs text-ink-muted">
          Illustrative, deterministic calculation — not a promised return. Taxes, fees and inflation are excluded.
          Verified product rates are dated snapshots — always confirm current rates with the provider before
          investing. LankaSave is a research and product-design specification, not a licensed financial adviser.
        </p>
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
