"use client";

import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
} from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, animate, m, useMotionValue, useMotionValueEvent, useReducedMotion } from "framer-motion";
import { caretAfterSignificant, fixMoney, groupMoney, sanitizeMoney, significantBefore } from "@/lib/moneyInput";
import {
  calculate,
  formatLKR,
  requiredMonthlyContribution,
  roundToCents,
  type CalculationResult,
} from "@/lib/calculator";
import { clearDraft, hasSaveConsent, loadDraft, saveDraft, setSaveConsent } from "@/lib/draftStorage";
import { buildPlanCsv, downloadTextFile, planFileBaseName } from "@/lib/exportPlan";
import { matchPlans, type PlanMatch } from "@/lib/plans";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { formatDuration, formatTemplate } from "@/lib/i18n/format";
import { getPlanInfo } from "@/lib/i18n/planLabels";
import { ACCOUNTS_ENABLED } from "@/components/account/config";
import { takeOpenPlan, takeReturnForm } from "@/components/account/openPlan";
import type { LoadedPlanRef } from "@/components/account/SaveToAccount";
import PlanMatches from "./PlanMatches";
import ProjectionChart from "./ProjectionChart";

// Only reached on the review step, and only when accounts are on — and it is the
// calculator's one route to better-auth's 41 KB browser client, so it is fetched
// on render rather than bundled into the homepage's first load.
const SaveToAccount = dynamic(() => import("@/components/account/SaveToAccount"));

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

/**
 * localStorage is outside our control (old app versions, manual edits, other
 * scripts on a shared device), so a saved draft is untrusted input: keep only
 * known fields with the expected type and allowed values, defaulting the rest.
 */
function sanitizeDraftForm(raw: unknown): FormState {
  const form: FormState = { ...initialState };
  if (!raw || typeof raw !== "object") return form;
  const source = raw as Record<string, unknown>;
  const textKeys = [
    "targetAmount",
    "startingBalance",
    "monthlyIncome",
    "monthlyExpenses",
    "monthlyDebt",
    "monthlyBuffer",
    "months",
    "monthlyContribution",
    "annualReturnPct",
  ] as const;
  for (const key of textKeys) {
    const value = source[key];
    if (typeof value === "string" && value.length <= 32) form[key] = value;
    else if (typeof value === "number" && Number.isFinite(value)) form[key] = String(value);
  }
  if (source.liquidityNeed === "anytime" || source.liquidityNeed === "some" || source.liquidityNeed === "locked") {
    form.liquidityNeed = source.liquidityNeed;
  }
  if (source.lossTolerance === "no" || source.lossTolerance === "yes") form.lossTolerance = source.lossTolerance;
  return form;
}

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
  // Labels are written to sit mid-sentence ("Enter your target amount."), so a
  // template that starts with the label needs its first letter capitalised.
  const say = (template: string, values: Record<string, string | number>) => {
    const text = formatTemplate(template, values);
    return text.charAt(0).toUpperCase() + text.slice(1);
  };
  if (value.trim() === "") return opts?.allowBlank ? null : say(v.required, { label });
  const n = toNumber(value);
  if (Number.isNaN(n)) return say(v.mustBeNumber, { label });
  if (opts?.min !== undefined && n < opts.min) return say(v.mustBeAtLeast, { label, min: opts.min });
  if (opts?.max !== undefined && n > opts.max) return say(v.mustBeAtMost, { label, max: opts.max });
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
  // A plan opened from the account page (Update vs. Save as new), and its notices.
  const [loadedPlan, setLoadedPlan] = useState<LoadedPlanRef | null>(null);
  const [loadedNotice, setLoadedNotice] = useState<string | null>(null);
  const [returnedNotice, setReturnedNotice] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const headingId = useId();

  // Restore a previously saved draft, once, after mount. This intentionally sets state
  // synchronously in an effect: localStorage is a client-only external store, so the first
  // render must match SSR output (defaults) and only pick up saved data once mounted —
  // doing this during render would cause a hydration mismatch instead.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const consent = hasSaveConsent();
    if (consent) setSaveEnabled(true);
    if (ACCOUNTS_ENABLED) {
      // A plan opened from the account page wins over the browser draft, and so
      // do entries kept while the visitor signed in to save them. Both are
      // read once and removed (see takeOpenPlan / takeReturnForm).
      const opened = takeOpenPlan();
      if (opened) {
        setForm(sanitizeDraftForm(opened.inputs));
        setStep(0);
        setLoadedPlan({ id: opened.id, name: opened.name });
        setLoadedNotice(opened.name);
        return;
      }
      const returned = takeReturnForm();
      if (returned) {
        setForm(sanitizeDraftForm(returned));
        setStep(3);
        setReturnedNotice(true);
        return;
      }
    }
    if (!consent) return;
    const draft = loadDraft<unknown>();
    if (draft) {
      setForm(sanitizeDraftForm(draft.form));
      setStep(Number.isInteger(draft.step) ? Math.min(3, Math.max(0, draft.step)) : 0);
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
    forgetLoadedPlan();
  }

  function forgetLoadedPlan() {
    setLoadedPlan(null);
    setLoadedNotice(null);
    setReturnedNotice(false);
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
    <div className="rounded-3xl border border-border-soft bg-surface-card p-5 shadow-lg shadow-primary/5 sm:p-8">
      <h3 id={headingId} className="sr-only">
        Goal calculator
      </h3>

      <ol className="grid grid-cols-4 gap-2 text-xs font-medium text-ink-muted" aria-label="Calculator steps">
        {dict.wizard.stepLabels.map((label, index) => (
          <li key={label} className="flex min-w-0 flex-col gap-2">
            <span className="relative block h-1.5 overflow-hidden rounded-full bg-border-soft/70">
              <m.span
                className="absolute inset-y-0 left-0 rounded-full bg-primary"
                initial={false}
                animate={{ width: index <= step ? "100%" : "0%" }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            </span>
            <span className="flex min-w-0 items-center gap-2">
              <m.span
                aria-current={index === step ? "step" : undefined}
                animate={{ scale: index === step ? 1.08 : 1 }}
                className={`tabular-nums flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
                  index === step
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
                    : index < step
                    ? "bg-accent-soft text-primary"
                    : "border border-border-soft text-ink-muted"
                }`}
              >
                {index < step ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5">
                    <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  index + 1
                )}
              </m.span>
              <span className={`truncate ${index === step ? "text-ink" : "sr-only sm:not-sr-only"}`}>{label}</span>
            </span>
          </li>
        ))}
      </ol>

      <div className="mt-5 flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-border-soft bg-surface-sunken p-3">
        <label className="flex min-h-11 flex-1 cursor-pointer items-start gap-3 text-xs">
          <input
            type="checkbox"
            checked={saveEnabled}
            onChange={(e) => handleToggleSave(e.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-border-soft accent-primary"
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
            className="min-h-10 shrink-0 rounded-full border border-border-soft px-4 text-xs font-medium text-ink-muted hover:bg-accent-soft"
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

      {loadedNotice !== null && (
        <div role="status" className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-accent-soft px-4 py-2 text-xs text-ink">
          <span className="min-w-0 break-words">{formatTemplate(dict.account.save.loadedNotice, { name: loadedNotice })}</span>
          <button type="button" onClick={() => setLoadedNotice(null)} className="min-h-10 shrink-0 font-semibold text-primary">
            {dict.wizard.dismiss}
          </button>
        </div>
      )}

      {returnedNotice && (
        <div role="status" className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-accent-soft px-4 py-2 text-xs text-ink">
          <span>{dict.account.save.returnedNotice}</span>
          <button type="button" onClick={() => setReturnedNotice(false)} className="min-h-10 shrink-0 font-semibold text-primary">
            {dict.wizard.dismiss}
          </button>
        </div>
      )}

      {showSummary && (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="mt-5 rounded-lg border border-danger/30 bg-danger-soft p-4 text-sm text-danger"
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
          <m.div
            key={step}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
        {step === 0 && (
          <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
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
          <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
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
                <p className="font-medium text-danger">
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
          <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
            <Field
              className="sm:col-span-2"
              label={dict.wizard.step2.deadlineLabel}
              help={formatTemplate(dict.wizard.step2.deadlineHelp, {
                years: formatDuration(dict.duration, Math.max(0, Math.round(toNumber(form.months) || 0))),
              })}
              error={touchedSteps.has(2) ? currentErrors.months : undefined}
            >
              <DeadlineInput value={form.months} onChange={(v) => update("months", v)} />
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
                    className={`min-h-12 flex cursor-pointer items-center justify-center rounded-2xl border-2 px-3 text-sm font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary ${
                      form.liquidityNeed === opt.value
                        ? "border-primary bg-accent-soft text-primary"
                        : "border-border-soft text-ink-muted hover:border-primary/40 hover:text-ink"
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
                    className={`min-h-12 flex cursor-pointer items-center justify-center rounded-2xl border-2 px-3 py-2 text-center text-sm font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary ${
                      form.lossTolerance === opt.value
                        ? "border-primary bg-accent-soft text-primary"
                        : "border-border-soft text-ink-muted hover:border-primary/40 hover:text-ink"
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
                form={form}
                loadedPlan={loadedPlan}
                onLoadedPlanChange={setLoadedPlan}
              />
            )}
          </div>
        )}
          </m.div>
        </AnimatePresence>
      </div>

      {livePreview?.mode === "plan" && (step === 2 || step === 3) && (
        <ProjectionChart
          targetAmount={livePreview.targetAmount}
          startingBalance={toNumber(form.startingBalance)}
          monthlyContribution={livePreview.monthlyContribution}
          annualReturnPct={toNumber(form.annualReturnPct)}
          months={livePreview.months}
        />
      )}

      <div className="mt-8 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={goBack}
          disabled={step === 0}
          className="min-h-12 rounded-full border border-border-soft px-6 text-sm font-semibold text-ink transition-colors hover:bg-accent-soft disabled:opacity-40 disabled:hover:bg-transparent"
        >
          {dict.wizard.back}
        </button>
        {step < 3 ? (
          <button
            type="button"
            onClick={goNext}
            className="min-h-12 rounded-full bg-primary px-8 text-sm font-bold text-primary-foreground shadow-md shadow-primary/25 transition-all hover:bg-primary-hover motion-safe:hover:-translate-y-0.5"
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
              forgetLoadedPlan();
            }}
            className="min-h-12 rounded-full border border-border-soft px-6 text-sm font-semibold text-ink hover:bg-accent-soft"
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
    <aside className="lg:sticky lg:top-24">
      <div className="relative overflow-hidden rounded-3xl border border-border-soft bg-surface-card p-5 shadow-lg shadow-primary/5">
        {/* Brand-band header strip */}
        <div className="bg-hero relative -mx-5 -mt-5 mb-1 flex items-center gap-2 overflow-hidden px-5 py-3.5 text-white">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full border-[14px] border-white/10"
          />
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-75 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-gold" />
          </span>
          <h4 className="relative text-xs font-bold uppercase tracking-wider">{lp.badge}</h4>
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
              {formatTemplate(lp.requiredOnlyLead, { years: formatDuration(dict.duration, preview.months) })}
            </p>
            <p className="tabular-nums mt-1 text-2xl font-bold text-ink">
              <AnimatedLKR value={preview.requiredContribution} />
              <span className="text-sm font-medium text-ink-muted">{lp.perMonth}</span>
            </p>
            <p className="mt-3 rounded-md bg-accent-soft px-3 py-2 text-xs text-ink">{lp.requiredOnlyNote}</p>
            <p className="mt-3 text-xs text-ink-muted">{formatTemplate(lp.hypotheticalNote, { rate: annualReturnPct })}</p>
          </div>
        ) : (
          <div className="mt-4">
            <p className="text-xs text-ink-muted">{lp.projectedBalance}</p>
            <p className="tabular-nums mt-1 text-2xl font-bold text-ink">
              <AnimatedLKR value={preview.result.projectedBalance} />
            </p>

            <GoalProgress
              ratio={preview.targetAmount > 0 ? preview.result.projectedBalance / preview.targetAmount : 0}
              onTrack={preview.result.onTrack}
            />

            <p
              className={`mt-2 text-xs font-medium ${preview.result.onTrack ? "text-primary" : "text-warn"}`}
            >
              {preview.result.onTrack
                ? preview.result.monthsToTarget !== null
                  ? formatTemplate(lp.onTrackReached, { time: formatDuration(dict.duration, preview.result.monthsToTarget) })
                  : lp.onTrackDeadline
                : formatTemplate(lp.shortBy, { amount: formatLKR(preview.targetAmount - preview.result.projectedBalance) })}
            </p>

            <dl className="mt-4 space-y-2 border-t border-border-soft pt-4 text-xs">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-ink-muted">{lp.monthlyContribution}</dt>
                <dd className="tabular-nums shrink-0 text-right font-semibold text-ink">{formatLKR(preview.monthlyContribution)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-ink-muted">{lp.totalContributed}</dt>
                <dd className="tabular-nums shrink-0 text-right font-semibold text-ink">{formatLKR(preview.result.contributed)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-ink-muted">{lp.modeledGrowth}</dt>
                <dd
                  className={`tabular-nums font-semibold ${preview.result.modeledGrowth < 0 ? "text-danger" : "text-ink"}`}
                >
                  {formatLKR(preview.result.modeledGrowth)}
                </dd>
              </div>
              {!preview.result.onTrack && (
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-ink-muted">{lp.needInstead}</dt>
                  <dd className="tabular-nums shrink-0 text-right font-semibold text-ink">
                    {formatLKR(preview.result.requiredContribution)}
                    {lp.perMonth}
                  </dd>
                </div>
              )}
            </dl>

            {preview.usingAffordable && (
              <p className="mt-3 rounded-md bg-accent-soft px-3 py-2 text-xs text-ink">{lp.usingAffordableNote}</p>
            )}

            <p className="mt-3 text-xs text-ink-muted">{formatTemplate(lp.hypotheticalNote, { rate: annualReturnPct })}</p>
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
  form,
  loadedPlan,
  onLoadedPlanChange,
}: {
  preview: Extract<LivePreview, { mode: "plan" }>;
  plans: PlanMatch[];
  startingBalance: number;
  annualReturnPct: string;
  form: FormState;
  loadedPlan: LoadedPlanRef | null;
  onLoadedPlanChange: (plan: LoadedPlanRef | null) => void;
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
    <div className="rounded-2xl border border-border-soft bg-surface-sunken p-5">
      <h4 className="font-semibold text-ink">{ex.heading}</h4>
      <p className="mt-1 text-xs text-ink-muted">{ex.description}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleDownloadCsv}
          className="min-h-11 rounded-full border border-border-soft bg-surface-card px-5 text-sm font-semibold text-ink transition-colors hover:bg-accent-soft"
        >
          {ex.downloadCsv}
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-11 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          {ex.savePdf}
        </button>
      </div>

      {ACCOUNTS_ENABLED && (
        <SaveToAccount inputs={form} loadedPlan={loadedPlan} onLoadedPlanChange={onLoadedPlanChange} />
      )}

      {/* Hidden on screen; shown only by the print stylesheet (globals.css) when "Save as PDF" triggers window.print(). */}
      <div id="print-plan-summary" className="hidden print:block">
        <h1 className="text-2xl font-bold text-ink">{ex.printTitle}</h1>
        <p className="mt-1 text-sm text-ink-muted">{formatTemplate(ex.printGenerated, { date: generatedLabel })}</p>

        <h2 className="mt-6 text-lg font-semibold text-ink">{ex.printInputsHeading}</h2>
        <table className="mt-2 w-full border-collapse text-sm">
          <tbody>
            <PrintRow label={dict.wizard.step0.targetLabel} value={formatLKR(preview.targetAmount)} />
            <PrintRow label={dict.wizard.step0.startingLabel} value={formatLKR(startingBalance)} />
            <PrintRow label={dict.wizard.step2.deadlineLabel} value={formatDuration(dict.duration, preview.months)} />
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
  className,
  children,
}: {
  label: string;
  help?: string;
  error?: string;
  warn?: boolean;
  className?: string;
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

  // Subgrid rows (label / control / note) line up across side-by-side fields, so a
  // label that wraps to two lines (common in Sinhala and Tamil) no longer pushes one
  // input lower than its neighbour.
  return (
    <div className={`row-span-3 grid grid-rows-subgrid gap-y-1.5 ${className ?? ""}`}>
      <label htmlFor={inputId} className="self-end text-sm font-medium text-ink">
        {label}
      </label>
      <div>{field}</div>
      <div>
        {error ? (
          <p id={noteId} className="text-xs font-medium text-danger">
            {error}
          </p>
        ) : help ? (
          <p id={noteId} className={`text-xs ${warn ? "font-medium text-warn" : "text-ink-muted"}`}>
            {help}
          </p>
        ) : null}
      </div>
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

const inputShell =
  "flex items-center rounded-lg border border-border-soft bg-surface-card transition-[border-color,box-shadow] duration-200 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15";

/**
 * Money input that groups thousands while typing ("100,000") and settles to two
 * decimals on blur ("100,000.00"). Form state keeps the raw number string.
 */
function CurrencyInput({ value, onChange, id, ...rest }: SimpleInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingCaret = useRef<number | null>(null);
  const [focused, setFocused] = useState(false);

  const raw = sanitizeMoney(value.replace(/,/g, ""));
  const display = focused ? groupMoney(raw) : raw === "" ? "" : groupMoney(fixMoney(raw));

  // Keep the caret next to the same digit after commas are inserted or removed.
  useLayoutEffect(() => {
    if (pendingCaret.current === null || !inputRef.current) return;
    const pos = caretAfterSignificant(display, pendingCaret.current);
    inputRef.current.setSelectionRange(pos, pos);
    pendingCaret.current = null;
  });

  return (
    <div className={inputShell}>
      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder="0.00"
        value={display}
        onFocus={(e) => {
          setFocused(true);
          const el = e.currentTarget;
          requestAnimationFrame(() => el.select());
        }}
        onBlur={(e) => {
          setFocused(false);
          // Read the field itself, not this render's `raw`: a paste/autofill followed
          // immediately by blur could otherwise write back the previous value.
          const current = sanitizeMoney(e.currentTarget.value);
          if (current !== "") onChange(fixMoney(current));
        }}
        onChange={(e) => {
          const el = e.target;
          pendingCaret.current = significantBefore(el.value, el.selectionStart ?? el.value.length);
          onChange(sanitizeMoney(el.value));
        }}
        className="tabular-nums min-h-11 w-full min-w-0 bg-transparent px-3 text-base text-ink outline-none"
        {...rest}
      />
      <span className="mr-1.5 shrink-0 rounded-md bg-accent-soft px-2 py-1 text-xs font-semibold text-primary">LKR</span>
    </div>
  );
}

const DEADLINE_PRESETS = [6, 12, 24, 36, 60, 120];
const MAX_DEADLINE_MONTHS = 1200;

/** Years + months pair that writes a single total-months value back to the form. */
function DeadlineInput({ value, onChange, id, ...rest }: SimpleInputProps) {
  const dict = useDictionary();
  const s2 = dict.wizard.step2;
  const total = Math.max(0, Math.round(toNumber(value) || 0));
  const [years, setYears] = useState(() => String(Math.floor(total / 12)));
  const [months, setMonths] = useState(() => String(total % 12));
  const [syncedValue, setSyncedValue] = useState(value);

  // The total can change from outside (preset, start over, restored draft): re-split it.
  if (value !== syncedValue) {
    setSyncedValue(value);
    setYears(String(Math.floor(total / 12)));
    setMonths(String(total % 12));
  }

  function commit(nextYears: string, nextMonths: string) {
    const next = String(Math.min(MAX_DEADLINE_MONTHS, (Number(nextYears) || 0) * 12 + (Number(nextMonths) || 0)));
    setYears(nextYears);
    setMonths(nextMonths);
    setSyncedValue(next);
    onChange(next);
  }

  // On blur, carry overflow months into years (e.g. 0y 18m -> 1y 6m).
  function normalise() {
    setYears(String(Math.floor(total / 12)));
    setMonths(String(total % 12));
  }

  const digits = (s: string) => s.replace(/\D/g, "").slice(0, 4);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 sm:max-w-md">
        <UnitStepper
          id={id}
          unit={s2.yearsLabel}
          value={years}
          onChange={(y) => commit(digits(y), months)}
          onStep={(d) => commit(String(Math.max(0, (Number(years) || 0) + d)), months)}
          onBlur={normalise}
          {...rest}
        />
        <UnitStepper
          unit={s2.monthsLabel}
          value={months}
          onChange={(m) => commit(years, digits(m))}
          onStep={(d) => {
            const next = Math.max(0, total + d);
            commit(String(Math.floor(next / 12)), String(next % 12));
          }}
          onBlur={normalise}
          {...rest}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={s2.presetsLabel}>
        <span className="mr-1 text-xs font-medium text-ink-muted">{s2.presetsLabel}</span>
        {DEADLINE_PRESETS.map((preset) => {
          const active = total === preset;
          return (
            <m.button
              key={preset}
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => onChange(String(preset))}
              aria-pressed={active}
              className={`relative min-h-10 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                active
                  ? "border-primary text-primary-foreground"
                  : "border-border-soft text-ink-muted hover:border-primary/40 hover:text-ink"
              }`}
            >
              {active && (
                <m.span
                  layoutId="deadline-preset-active"
                  className="absolute inset-0 rounded-full bg-primary"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                />
              )}
              <span className="relative">
                {preset % 12 === 0
                  ? formatTemplate(s2.presetYears, { n: preset / 12 })
                  : formatTemplate(s2.presetMonths, { n: preset })}
              </span>
            </m.button>
          );
        })}
      </div>
    </div>
  );
}

function UnitStepper({
  unit,
  value,
  onChange,
  onStep,
  onBlur,
  id,
  ...rest
}: {
  unit: string;
  value: string;
  onChange: (v: string) => void;
  onStep: (delta: number) => void;
  onBlur: () => void;
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}) {
  const stepBtn =
    "flex h-11 w-10 shrink-0 items-center justify-center text-lg font-semibold text-ink-muted transition-colors hover:text-primary";
  return (
    <div className={inputShell}>
      <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => onStep(-1)} className={stepBtn}>
        −
      </button>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-label={unit}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            onStep(e.key === "ArrowUp" ? 1 : -1);
          }
        }}
        className="tabular-nums min-h-11 w-full min-w-0 bg-transparent text-center text-base font-semibold text-ink outline-none"
        {...rest}
      />
      <span className="shrink-0 text-xs text-ink-muted">{unit}</span>
      <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => onStep(1)} className={stepBtn}>
        +
      </button>
    </div>
  );
}

function AnnualReturnInput({ value, onChange, id, ...rest }: SimpleInputProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className={`${inputShell} w-28`}>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="tabular-nums min-h-11 w-full min-w-0 bg-transparent px-3 text-base text-ink outline-none"
          {...rest}
        />
        <span className="pr-3 text-ink-muted">%</span>
      </div>
      <div className="flex gap-1.5">
        {["0", "8", "10"].map((preset) => {
          const active = value.trim() === preset;
          return (
            <m.button
              key={preset}
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => onChange(preset)}
              aria-pressed={active}
              className={`min-h-10 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border-soft text-ink-muted hover:border-primary/40 hover:text-ink"
              }`}
            >
              {preset}%
            </m.button>
          );
        })}
      </div>
    </div>
  );
}

/** LKR amount that counts smoothly to each new value instead of jumping. */
function AnimatedLKR({ value }: { value: number }) {
  const reduceMotion = useReducedMotion();
  const motionValue = useMotionValue(value);
  const [text, setText] = useState(() => formatLKR(value));

  useMotionValueEvent(motionValue, "change", (latest) => setText(formatLKR(latest)));

  useEffect(() => {
    if (!Number.isFinite(value) || reduceMotion) {
      motionValue.jump(value);
      return;
    }
    const controls = animate(motionValue, value, { duration: 0.6, ease: [0.22, 1, 0.36, 1] });
    return () => controls.stop();
  }, [motionValue, value, reduceMotion]);

  return <span>{Number.isFinite(value) ? text : formatLKR(value)}</span>;
}

function GoalProgress({ ratio, onTrack }: { ratio: number; onTrack: boolean }) {
  const pct = Math.max(0, Math.min(1, ratio));
  return (
    <div className="mt-3">
      <div
        role="progressbar"
        aria-label="Projected progress toward target"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct * 100)}
        className="h-2 overflow-hidden rounded-full bg-accent-soft"
      >
        <m.div
          className={`h-full rounded-full ${onTrack ? "bg-primary" : "bg-gold"}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct * 100}%` }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <p className="tabular-nums mt-1 text-right text-xs font-medium text-ink-muted">
        {Math.min(999, Math.round(ratio * 100))}%
      </p>
    </div>
  );
}
