"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, m } from "framer-motion";
import { PLAN_NAME_MAX, PLANS_PER_USER_MAX, parsePlanName, type PlanSummary } from "@/lib/planSchema";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useMoney } from "@/lib/i18n/useMoney";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { formatDuration, formatTemplate } from "@/lib/i18n/format";
import { formatShortDate } from "./format";
import { writeOpenPlan } from "./openPlan";
import { deletePlan, getPlan, listPlans, updatePlan } from "./plansApi";
import { SIGN_IN_FOR_ACCOUNT } from "./config";
import { Notice, primaryButton, secondaryButton, dangerButton, SectionCard, TextField } from "./ui";
import { useLocalePath } from "@/lib/i18n/useLocalePath";
import TillGauge from "@/components/TillGauge";

type LoadState = "loading" | "error" | "ready";
type Feedback = { tone: "success" | "error"; text: string } | null;

const HEADING_ID = "account-plans-heading";

export default function AccountPlans() {
  const dict = useDictionary();
  const path = useLocalePath();
  const t = dict.account.plans;
  const router = useRouter();
  const [plans, setPlans] = useState<PlanSummary[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void listPlans().then((result) => {
      if (cancelled) return;
      if (result.ok) {
        setPlans(result.data);
        setLoadState("ready");
      } else if (result.status === 401) {
        router.replace(SIGN_IN_FOR_ACCOUNT);
      } else {
        setLoadState("error");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [reloadKey, router]);

  function retry() {
    setLoadState("loading");
    setReloadKey((k) => k + 1);
  }

  function focusHeading() {
    requestAnimationFrame(() => document.getElementById(HEADING_ID)?.focus());
  }

  return (
    <SectionCard
      title={t.heading}
      titleId={HEADING_ID}
      aside={
        loadState === "ready" && plans.length > 0 ? (
          <p className="tabular-nums text-xs font-medium text-ink-muted">
            {formatTemplate(t.count, { count: plans.length, max: PLANS_PER_USER_MAX })}
          </p>
        ) : null
      }
    >
      {feedback && (
        <Notice tone={feedback.tone} className="mb-4">
          {feedback.text}
        </Notice>
      )}

      {loadState === "loading" && <PlansSkeleton />}

      {loadState === "error" && (
        <div className="flex flex-wrap items-center gap-3">
          <Notice tone="error" className="flex-1">
            {t.loadError}
          </Notice>
          <button type="button" onClick={retry} className={secondaryButton}>
            {t.retry}
          </button>
        </div>
      )}

      {loadState === "ready" && plans.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border-soft bg-surface-sunken px-5 py-8 text-center">
          <TillGauge ratio={0} className="w-28" />
          <p className="text-base font-semibold text-ink">{t.empty}</p>
          <p className="max-w-md text-sm text-ink-muted">{t.emptyBody}</p>
          <Link href={`${path()}#calculator`} className={`${primaryButton} mt-1`}>
            {t.emptyCta}
          </Link>
        </div>
      )}

      {loadState === "ready" && plans.length > 0 && (
        <ul className="grid gap-3">
          <AnimatePresence initial={false}>
            {plans.map((plan) => (
              <m.li
                key={plan.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                <PlanCard
                  plan={plan}
                  onOpen={async () => {
                    setFeedback(null);
                    const result = await getPlan(plan.id);
                    if (result.ok && writeOpenPlan({ id: result.data.id, name: result.data.name, inputs: result.data.inputs })) {
                      router.push(`${path()}#calculator`);
                      return true;
                    }
                    if (!result.ok && result.status === 401) router.replace(SIGN_IN_FOR_ACCOUNT);
                    else if (!result.ok && result.status === 404) {
                      setPlans((list) => list.filter((p) => p.id !== plan.id));
                      setFeedback({ tone: "error", text: t.notFound });
                    } else setFeedback({ tone: "error", text: t.openError });
                    return false;
                  }}
                  onRenamed={(updated) => {
                    setPlans((list) => list.map((p) => (p.id === updated.id ? { ...p, ...updated } : p)));
                    setFeedback({ tone: "success", text: t.renamed });
                  }}
                  onDeleted={() => {
                    setPlans((list) => list.filter((p) => p.id !== plan.id));
                    setFeedback({ tone: "success", text: t.deleted });
                    focusHeading();
                  }}
                  onGone={() => {
                    setPlans((list) => list.filter((p) => p.id !== plan.id));
                    setFeedback({ tone: "error", text: t.notFound });
                    focusHeading();
                  }}
                  onSessionEnded={() => router.replace(SIGN_IN_FOR_ACCOUNT)}
                />
              </m.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </SectionCard>
  );
}

function PlanCard({
  plan,
  onOpen,
  onRenamed,
  onDeleted,
  onGone,
  onSessionEnded,
}: {
  plan: PlanSummary;
  onOpen: () => Promise<boolean>;
  onRenamed: (plan: PlanSummary) => void;
  onDeleted: () => void;
  onGone: () => void;
  onSessionEnded: () => void;
}) {
  const dict = useDictionary();
  const { locale } = useLocale();
  const money = useMoney();
  const t = dict.account.plans;
  const [mode, setMode] = useState<"view" | "rename" | "confirmDelete">("view");
  const [busy, setBusy] = useState<"open" | "rename" | "delete" | null>(null);
  const [draftName, setDraftName] = useState(plan.name);
  const [error, setError] = useState<string | null>(null);
  const renameInputRef = useRef<HTMLInputElement>(null);
  const renameButtonRef = useRef<HTMLButtonElement>(null);
  const deleteButtonRef = useRef<HTMLButtonElement>(null);
  const cancelDeleteRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<"rename" | "delete" | null>(null);

  // Move focus into the inline editor / confirmation when it opens, and back to
  // the button that opened it when it closes.
  useEffect(() => {
    if (mode === "rename") renameInputRef.current?.select();
    else if (mode === "confirmDelete") cancelDeleteRef.current?.focus();
    else if (returnFocus.current === "rename") renameButtonRef.current?.focus();
    else if (returnFocus.current === "delete") deleteButtonRef.current?.focus();
    if (mode === "view") returnFocus.current = null;
  }, [mode]);

  function close(from: "rename" | "delete") {
    returnFocus.current = from;
    setError(null);
    setMode("view");
  }

  async function handleOpen() {
    if (busy) return;
    setBusy("open");
    const navigated = await onOpen();
    if (!navigated) setBusy(null);
  }

  async function handleRename(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const name = parsePlanName(draftName);
    if (!name) {
      setError(t.nameInvalid);
      return;
    }
    if (name === plan.name) {
      close("rename");
      return;
    }
    setBusy("rename");
    setError(null);
    const result = await updatePlan(plan.id, { name });
    setBusy(null);
    if (result.ok) {
      returnFocus.current = "rename";
      setMode("view");
      onRenamed(result.data);
      return;
    }
    if (result.status === 401) onSessionEnded();
    else if (result.status === 404) onGone();
    else setError(result.code === "invalid_name" ? t.nameInvalid : t.actionError);
  }

  async function handleDelete() {
    if (busy) return;
    setBusy("delete");
    setError(null);
    const result = await deletePlan(plan.id);
    if (result.ok || result.status === 404) {
      onDeleted();
      return;
    }
    setBusy(null);
    if (result.status === 401) onSessionEnded();
    else setError(t.actionError);
  }

  const stat = (label: string, value: string) => (
    <div className="flex items-baseline justify-between gap-3 sm:block">
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className="tabular-nums text-sm font-semibold text-ink sm:mt-0.5">{value}</dd>
    </div>
  );

  // What the reader would put in, against the target. A starting balance is not
  // in the summary, so this says "monthly saving" and nothing wider.
  const covered =
    plan.targetAmount && plan.months && plan.monthlyContribution
      ? Math.min(1, (plan.months * plan.monthlyContribution) / plan.targetAmount)
      : null;

  return (
    <article className="rounded-2xl border border-border-soft bg-surface p-4 transition-colors hover:border-primary/30 sm:p-5">
      {mode === "rename" ? (
        <form method="post" onSubmit={handleRename} noValidate className="grid gap-3">
          <TextField
            ref={renameInputRef}
            label={t.renameLabel}
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                setDraftName(plan.name);
                close("rename");
              }
            }}
            maxLength={PLAN_NAME_MAX + 10}
            autoComplete="off"
            error={error}
            disabled={busy === "rename"}
          />
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={busy === "rename"} className={`${primaryButton} min-h-11 px-5`}>
              {busy === "rename" ? t.saving : t.save}
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftName(plan.name);
                close("rename");
              }}
              className={secondaryButton}
            >
              {dict.account.common.cancel}
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h3 className="min-w-0 break-words text-base font-bold text-ink">{plan.name}</h3>
            <p className="text-xs text-ink-muted">
              {formatTemplate(t.updated, { date: formatShortDate(plan.updatedAt, locale) })}
            </p>
          </div>

          {covered !== null && (
            <div className="mt-3 flex items-center gap-4">
              <TillGauge ratio={covered} className="w-20 shrink-0 sm:w-24" />
              <p className="text-lg font-bold leading-snug text-ink">{formatTemplate(t.covers, { pct: Math.floor(covered * 100) })}</p>
            </div>
          )}

          <dl className="mt-3 grid gap-2 border-t border-border-soft pt-3 sm:grid-cols-3 sm:gap-4">
            {stat(t.target, plan.targetAmount === null ? "—" : money(plan.targetAmount))}
            {stat(t.deadline, plan.months === null || plan.months <= 0 ? "—" : formatDuration(dict.duration, plan.months))}
            {stat(t.monthly, plan.monthlyContribution === null ? "—" : money(plan.monthlyContribution))}
          </dl>

          {mode === "confirmDelete" ? (
            <div role="group" aria-label={formatTemplate(t.deleteConfirm, { name: plan.name })} className="mt-4 rounded-xl border border-danger/30 bg-danger-soft p-4">
              <p className="text-sm font-medium text-danger">{formatTemplate(t.deleteConfirm, { name: plan.name })}</p>
              {error && (
                <p role="alert" className="mt-2 text-xs font-medium text-danger">
                  {error}
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={handleDelete} disabled={busy === "delete"} className={dangerButton}>
                  {busy === "delete" ? t.deleting : t.deleteYes}
                </button>
                <button
                  ref={cancelDeleteRef}
                  type="button"
                  onClick={() => close("delete")}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") close("delete");
                  }}
                  disabled={busy === "delete"}
                  className={secondaryButton}
                >
                  {dict.account.common.cancel}
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button type="button" onClick={handleOpen} disabled={busy === "open"} className={`${primaryButton} min-h-11 px-5`}>
                {busy === "open" ? t.opening : t.open}
                <span className="sr-only">: {plan.name}</span>
              </button>
              <button
                ref={renameButtonRef}
                type="button"
                onClick={() => {
                  setDraftName(plan.name);
                  setError(null);
                  setMode("rename");
                }}
                className={secondaryButton}
              >
                {t.rename}
                <span className="sr-only">: {plan.name}</span>
              </button>
              <button
                ref={deleteButtonRef}
                type="button"
                onClick={() => {
                  setError(null);
                  setMode("confirmDelete");
                }}
                className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-danger transition-colors hover:bg-danger-soft"
              >
                {t.delete}
                <span className="sr-only">: {plan.name}</span>
              </button>
            </div>
          )}
        </>
      )}
    </article>
  );
}

function PlansSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-3 motion-safe:animate-pulse">
      {[0, 1].map((i) => (
        <div key={i} className="rounded-2xl border border-border-soft p-4 sm:p-5">
          <div className="h-4 w-2/5 rounded-full bg-surface-sunken" />
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="h-9 rounded-lg bg-surface-sunken" />
            <div className="h-9 rounded-lg bg-surface-sunken" />
            <div className="h-9 rounded-lg bg-surface-sunken" />
          </div>
          <div className="mt-4 flex gap-2">
            <div className="h-11 w-24 rounded-full bg-surface-sunken" />
            <div className="h-11 w-24 rounded-full bg-surface-sunken" />
          </div>
        </div>
      ))}
    </div>
  );
}
