"use client";

// "Save to my account" block on the calculator's review step. Signed out: a
// short note and a sign-in link that keeps the current entries for the return
// trip. Signed in: name the plan and save it (or update the plan that was
// opened from the account page).

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { PLAN_NAME_MAX, PLANS_PER_USER_MAX, parsePlanName, type PlanInputs } from "@/lib/planSchema";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { formatTemplate } from "@/lib/i18n/dictionary";
import { SIGN_IN_TO_SAVE_HREF } from "./config";
import { formatShortDate } from "./format";
import { writeReturnForm } from "./openPlan";
import { createPlan, updatePlan, type ApiResult } from "./plansApi";
import type { Plan } from "@/lib/planSchema";
import { useLocalePath } from "@/lib/i18n/useLocalePath";

export interface LoadedPlanRef {
  id: string;
  name: string;
}

type Feedback =
  | { tone: "success"; text: string }
  | { tone: "error"; text: string; signIn?: boolean }
  | null;

const fieldShell =
  "min-h-11 w-full min-w-0 rounded-lg border border-border-soft bg-surface-card px-3 text-base text-ink outline-none transition-[border-color,box-shadow] duration-200 focus:border-primary focus:ring-4 focus:ring-primary/15 aria-[invalid=true]:border-danger";

export default function SaveToAccount({
  inputs,
  loadedPlan,
  onLoadedPlanChange,
}: {
  inputs: PlanInputs;
  loadedPlan: LoadedPlanRef | null;
  onLoadedPlanChange: (plan: LoadedPlanRef | null) => void;
}) {
  const dict = useDictionary();
  const path = useLocalePath();
  const sv = dict.account.save;
  const { data, isPending } = authClient.useSession();
  const signedIn = Boolean(data?.user);

  return (
    <div className="mt-5 border-t border-border-soft pt-5">
      <h5 className="flex items-center gap-2 text-sm font-semibold text-ink">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 text-primary">
          <path d="M6 4h12v16l-6-4-6 4z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </svg>
        {sv.heading}
      </h5>
      {isPending && !signedIn ? (
        <p role="status" className="mt-2 text-xs text-ink-muted">
          {sv.checking}
        </p>
      ) : signedIn ? (
        <SignedInSave inputs={inputs} loadedPlan={loadedPlan} onLoadedPlanChange={onLoadedPlanChange} />
      ) : (
        <div className="mt-2">
          <p className="text-xs text-ink-muted">{sv.signedOutBody}</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Link
              href={SIGN_IN_TO_SAVE_HREF}
              onClick={() => writeReturnForm(inputs)}
              className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              {sv.signInCta}
            </Link>
            <Link
              href={`/sign-up?next=${encodeURIComponent(`${path()}#calculator`)}`}
              onClick={() => writeReturnForm(inputs)}
              className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              {sv.createAccount}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function SignedInSave({
  inputs,
  loadedPlan,
  onLoadedPlanChange,
}: {
  inputs: PlanInputs;
  loadedPlan: LoadedPlanRef | null;
  onLoadedPlanChange: (plan: LoadedPlanRef | null) => void;
}) {
  const dict = useDictionary();
  const { locale } = useLocale();
  const sv = dict.account.save;
  const defaultName = () =>
    loadedPlan?.name ?? formatTemplate(sv.defaultName, { date: formatShortDate(new Date(), locale) });
  const [name, setName] = useState(defaultName);
  const [syncedPlanId, setSyncedPlanId] = useState(loadedPlan?.id ?? null);
  const [busy, setBusy] = useState<"save" | "update" | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [nameError, setNameError] = useState<string | null>(null);

  // A different plan was loaded (or the link to one was dropped): start from its name.
  if ((loadedPlan?.id ?? null) !== syncedPlanId) {
    setSyncedPlanId(loadedPlan?.id ?? null);
    if (loadedPlan) setName(loadedPlan.name);
  }

  function handleResult(result: ApiResult<Plan>, kind: "save" | "update") {
    if (result.ok) {
      onLoadedPlanChange({ id: result.data.id, name: result.data.name });
      setSyncedPlanId(result.data.id);
      setName(result.data.name);
      setFeedback({ tone: "success", text: kind === "update" ? sv.updated : sv.saved });
      return;
    }
    if (result.status === 409 || result.code === "limit") {
      setFeedback({ tone: "error", text: formatTemplate(sv.limit, { max: PLANS_PER_USER_MAX }) });
    } else if (result.status === 401) {
      setFeedback({ tone: "error", text: sv.sessionEnded, signIn: true });
    } else if (result.status === 404 && kind === "update") {
      onLoadedPlanChange(null);
      setFeedback({ tone: "error", text: sv.notFound });
    } else if (result.code === "invalid_name") {
      setNameError(sv.nameInvalid);
    } else {
      setFeedback({ tone: "error", text: sv.error });
    }
  }

  async function submit(kind: "save" | "update") {
    if (busy) return;
    setFeedback(null);
    setNameError(null);
    const cleanName = parsePlanName(name);
    if (!cleanName) {
      setNameError(sv.nameInvalid);
      return;
    }
    setBusy(kind);
    const result =
      kind === "update" && loadedPlan
        ? await updatePlan(loadedPlan.id, { name: cleanName, inputs })
        : await createPlan(cleanName, inputs);
    setBusy(null);
    handleResult(result, kind);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit(loadedPlan ? "update" : "save");
  }

  const nameId = "save-plan-name";
  const noteId = "save-plan-name-note";

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="mt-3 grid gap-3">
      {loadedPlan && (
        <p className="text-xs text-ink-muted">{formatTemplate(sv.editing, { name: loadedPlan.name })}</p>
      )}
      <div className="grid gap-1.5">
        <label htmlFor={nameId} className="text-sm font-medium text-ink">
          {sv.nameLabel}
        </label>
        <input
          id={nameId}
          type="text"
          autoComplete="off"
          maxLength={PLAN_NAME_MAX + 10}
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={nameError ? true : undefined}
          aria-describedby={nameError ? noteId : undefined}
          disabled={busy !== null}
          className={fieldShell}
        />
        {nameError && (
          <p id={noteId} className="text-xs font-medium text-danger">
            {nameError}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-3">
        {loadedPlan ? (
          <>
            <button
              type="submit"
              disabled={busy !== null}
              className="inline-flex min-h-11 max-w-full items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
            >
              <span className="truncate">
                {busy === "update" ? sv.saving : formatTemplate(sv.update, { name: loadedPlan.name })}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void submit("save")}
              disabled={busy !== null}
              className="min-h-11 rounded-full border border-border-soft bg-surface-card px-5 text-sm font-semibold text-ink transition-colors hover:bg-accent-soft disabled:opacity-60"
            >
              {busy === "save" ? sv.saving : sv.saveAsNew}
            </button>
          </>
        ) : (
          <button
            type="submit"
            disabled={busy !== null}
            className="min-h-11 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
          >
            {busy === "save" ? sv.saving : sv.save}
          </button>
        )}
      </div>
      {feedback && (
        <div
          role={feedback.tone === "error" ? "alert" : "status"}
          className={`flex flex-wrap items-center justify-between gap-2 rounded-lg px-4 py-2 text-xs ${
            feedback.tone === "error" ? "border border-danger/30 bg-danger-soft text-danger" : "bg-accent-soft text-ink"
          }`}
        >
          <span>{feedback.text}</span>
          {feedback.tone === "success" ? (
            <Link href="/account" className="inline-flex min-h-10 items-center font-semibold text-primary">
              {sv.viewPlans}
            </Link>
          ) : feedback.signIn ? (
            <Link
              href={SIGN_IN_TO_SAVE_HREF}
              onClick={() => writeReturnForm(inputs)}
              className="inline-flex min-h-10 items-center font-semibold text-primary"
            >
              {sv.signInCta}
            </Link>
          ) : null}
        </div>
      )}
    </form>
  );
}
