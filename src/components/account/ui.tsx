"use client";

// Shared building blocks for the auth and account screens: page shell, labelled
// fields, password field with show/hide, live password checklist and notices.

import Link from "next/link";
import { useId, useState, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { checkPassword } from "./passwordRules";
import { useLocalePath } from "@/lib/i18n/useLocalePath";

export const primaryButton =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground shadow-md shadow-primary/25 transition-all hover:bg-primary-hover motion-safe:hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-60";
export const secondaryButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border-soft bg-surface-card px-5 text-sm font-semibold text-ink transition-colors hover:bg-accent-soft disabled:pointer-events-none disabled:opacity-60";
export const dangerButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-danger px-5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-60 dark:text-surface";
export const textLink = "font-semibold text-primary underline-offset-4 hover:underline";

const inputClass =
  "min-h-11 w-full min-w-0 rounded-lg border border-border-control bg-surface-card px-3 text-base text-ink outline-none transition-[border-color,box-shadow] duration-200 focus:border-primary focus:ring-4 focus:ring-primary/15 aria-[invalid=true]:border-danger disabled:opacity-60";

/** Brand band with the page title, and the content card overlapping it. */
export function AuthShell({
  title,
  lead,
  children,
  below,
  wide = false,
}: {
  title: string;
  lead?: string;
  children: ReactNode;
  below?: ReactNode;
  wide?: boolean;
}) {
  const width = wide ? "max-w-3xl" : "max-w-md";
  return (
    <div>
      <section className="bg-hero text-white">
        <div className={`mx-auto ${width} px-4 pb-24 pt-10 sm:px-6 sm:pt-14`}>
          <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl">{title}</h1>
          {lead && <p className="mt-3 text-base leading-relaxed text-white/80">{lead}</p>}
        </div>
      </section>
      <div className={`mx-auto -mt-16 ${width} px-4 pb-16 sm:px-6`}>
        {/* One-shot fade-up on mount — a CSS keyframe (.rise-in in globals.css). */}
        <div className="rise-in rounded-3xl border border-border-soft bg-surface-card p-5 shadow-lg shadow-primary/5 sm:p-8">
          {children}
        </div>
        {below && <div className="mt-6 text-center text-sm text-ink-muted">{below}</div>}
      </div>
    </div>
  );
}

type FieldProps = {
  label: string;
  help?: ReactNode;
  error?: string | null;
  ref?: Ref<HTMLInputElement>;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "className">;

/** After a failed submit, take the reader to the first field that needs fixing. */
export function focusFirstInvalid(form: HTMLFormElement) {
  requestAnimationFrame(() => form.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
}

export function TextField({ label, help, error, id, ...input }: FieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const noteId = `${inputId}-note`;
  return (
    <div className="grid gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || help ? noteId : undefined}
        className={inputClass}
        {...input}
      />
      {error ? (
        <p id={noteId} className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : help ? (
        <p id={noteId} className="text-xs text-ink-muted">
          {help}
        </p>
      ) : null}
    </div>
  );
}

export function PasswordField({ label, help, error, id, ...input }: FieldProps) {
  const dict = useDictionary();
  const c = dict.account.common;
  const autoId = useId();
  const inputId = id ?? autoId;
  const noteId = `${inputId}-note`;
  const [visible, setVisible] = useState(false);
  return (
    <div className="grid gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium text-ink">
        {label}
      </label>
      <div className="flex items-center rounded-lg border border-border-control bg-surface-card transition-[border-color,box-shadow] duration-200 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15 has-[input[aria-invalid=true]]:border-danger">
        <input
          id={inputId}
          type={visible ? "text" : "password"}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || help ? noteId : undefined}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="min-h-11 w-full min-w-0 bg-transparent px-3 text-base text-ink outline-none disabled:opacity-60"
          {...input}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? c.hidePassword : c.showPassword}
          aria-pressed={visible}
          aria-controls={inputId}
          className="mr-1 inline-flex min-h-10 shrink-0 items-center rounded-md px-3 text-xs font-semibold text-primary hover:bg-accent-soft"
        >
          {visible ? c.hide : c.show}
        </button>
      </div>
      {error ? (
        <p id={noteId} className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : help ? (
        <div id={noteId} className="text-xs text-ink-muted">
          {help}
        </div>
      ) : null}
    </div>
  );
}

/** Live checklist under a new-password field. */
export function PasswordChecklist({ password, email, name }: { password: string; email?: string; name?: string }) {
  const dict = useDictionary();
  const r = dict.account.common.passwordRules;
  const checks = checkPassword(password, { email, name });
  const items = [
    { ok: checks.longEnough, label: r.minLength },
    ...(checks.notTooLong ? [] : [{ ok: false, label: r.maxLength }]),
    { ok: checks.notPersonal, label: r.notPersonal },
  ];
  return (
    <div className="mt-1">
      <p className="text-xs font-medium text-ink-muted">{r.heading}</p>
      <ul className="mt-1 grid gap-1" aria-live="polite" aria-relevant="all">
        {items.map((item) => (
          <li key={item.label} className={`flex items-start gap-2 text-xs ${item.ok ? "text-primary" : "text-ink-muted"}`}>
            <span
              aria-hidden="true"
              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                item.ok ? "bg-primary text-primary-foreground" : "border border-border-soft"
              }`}
            >
              {item.ok && (
                <svg viewBox="0 0 24 24" className="h-3 w-3">
                  <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </span>
            <span>
              {item.label}
              <span className="sr-only">{item.ok ? " ✓" : ""}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-ink-muted">{r.tip}</p>
    </div>
  );
}

type Tone = "info" | "success" | "error" | "warn";

const toneClass: Record<Tone, string> = {
  info: "bg-accent-soft text-ink",
  success: "bg-accent-soft text-ink border border-primary/30",
  error: "border border-danger/30 bg-danger-soft text-danger",
  warn: "border border-warn/30 bg-warn-soft text-warn",
};

/** Inline message. Errors are announced immediately (role=alert); others politely (role=status). */
export function Notice({ tone = "info", children, className = "" }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`rounded-lg px-4 py-3 text-sm ${toneClass[tone]} ${className}`}>
      {children}
    </div>
  );
}

export function Spinner({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`animate-spin motion-reduce:animate-none ${className}`}>
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Centered "working on it" state used while a session or link is being checked. */
export function LoadingState({ label }: { label: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-8 text-center text-sm text-ink-muted">
      <Spinner className="h-6 w-6 text-primary" />
      <span>{label}</span>
    </div>
  );
}

/** Large circular icon used on result screens (inbox, success, problem). */
export function ResultIcon({ kind }: { kind: "mail" | "check" | "alert" }) {
  const paths = {
    mail: "M4 6h16v12H4zM4 7l8 6 8-6",
    check: "M5 12.5l4.5 4.5L19 7.5",
    alert: "M12 8v5M12 16.5v.5",
  } as const;
  const tone = kind === "alert" ? "bg-warn-soft text-warn" : "bg-accent-soft text-primary";
  return (
    <span className={`flex h-14 w-14 items-center justify-center rounded-full ${tone}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7">
        {kind === "alert" && <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />}
        <path d={paths[kind]} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/** Shown on every account/auth page while accounts are switched off (e.g. the Netlify preview). */
export function AccountsComingSoon() {
  const path = useLocalePath();
  const dict = useDictionary();
  const cs = dict.account.comingSoon;
  return (
    <AuthShell title={cs.title}>
      <div className="flex flex-col items-center gap-4 text-center">
        <ResultIcon kind="mail" />
        <p className="text-base leading-relaxed text-ink-muted">{cs.body}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href={`${path()}#calculator`} className={primaryButton}>
            {cs.cta}
          </Link>
          <Link href={path()} className={secondaryButton}>
            {dict.account.common.backHome}
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}

/** Card wrapper for each account section. */
export function SectionCard({
  title,
  titleId,
  children,
  aside,
}: {
  title: string;
  titleId: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section
      aria-labelledby={titleId}
      className="rounded-3xl border border-border-soft bg-surface-card p-5 shadow-lg shadow-primary/5 sm:p-8"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id={titleId} tabIndex={-1} className="text-xl font-bold text-ink outline-none sm:text-2xl">
          {title}
        </h2>
        {aside}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}
