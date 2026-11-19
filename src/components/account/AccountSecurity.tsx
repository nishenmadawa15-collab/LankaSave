"use client";

import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { LOCALES, LOCALE_LABELS, type Locale } from "@/lib/i18n/locale";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { AccountUser } from "./AccountView";
import { runAuth } from "./authErrors";
import { saveAccountLocale } from "./localeSync";
import { PASSWORD_MAX, PASSWORD_MIN } from "./passwordRules";
import { Notice, PasswordChecklist, PasswordField, primaryButton, secondaryButton, SectionCard } from "./ui";

type Feedback = { tone: "success" | "error"; text: string } | null;

export default function AccountSecurity({ user }: { user: AccountUser }) {
  const dict = useDictionary();
  const pr = dict.account.profile;

  return (
    <SectionCard title={pr.heading} titleId="account-security-heading">
      <div className="grid gap-8">
        <ProfileDetails user={user} />
        <LanguagePreference />
        <ChangePasswordForm user={user} />
      </div>
    </SectionCard>
  );
}

function ProfileDetails({ user }: { user: AccountUser }) {
  const dict = useDictionary();
  const a = dict.account;
  const pr = a.profile;
  const [resend, setResend] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleResend() {
    if (resend === "sending") return;
    setResend("sending");
    setError(null);
    const outcome = await runAuth(() => authClient.sendVerificationEmail({ email: user.email }));
    if (outcome.ok) {
      setResend("sent");
      return;
    }
    setResend("idle");
    setError(
      outcome.kind === "rateLimited"
        ? a.common.errors.rateLimited
        : outcome.kind === "network"
          ? a.common.errors.network
          : a.common.errors.generic
    );
  }

  return (
    <div>
      <dl className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <dt className="text-xs font-medium text-ink-muted">{pr.nameLabel}</dt>
          <dd className="mt-0.5 break-words text-base font-semibold text-ink">{user.name}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs font-medium text-ink-muted">{pr.emailLabel}</dt>
          <dd className="mt-0.5 flex flex-wrap items-center gap-2">
            <span className="break-all text-base font-semibold text-ink">{user.email}</span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                user.emailVerified ? "bg-accent-soft text-primary" : "bg-warn-soft text-warn"
              }`}
            >
              {user.emailVerified ? pr.verified : pr.unverified}
            </span>
          </dd>
        </div>
      </dl>
      {!user.emailVerified && (
        <div className="mt-4 grid gap-3">
          {resend === "sent" ? (
            <Notice tone="success">{pr.resent}</Notice>
          ) : (
            <button type="button" onClick={handleResend} disabled={resend === "sending"} className={`${secondaryButton} justify-self-start`}>
              {resend === "sending" ? a.signIn.resending : pr.resend}
            </button>
          )}
          {error && <Notice tone="error">{error}</Notice>}
        </div>
      )}
    </div>
  );
}

function LanguagePreference() {
  const dict = useDictionary();
  const pr = dict.account.profile;
  const { locale, setLocale } = useLocale();
  const [status, setStatus] = useState<"saved" | "error" | null>(null);
  const [saving, setSaving] = useState(false);

  async function choose(next: Locale) {
    setLocale(next);
    setSaving(true);
    setStatus(null);
    const ok = await saveAccountLocale(next);
    setSaving(false);
    setStatus(ok ? "saved" : "error");
  }

  return (
    <div role="group" aria-labelledby="account-language-heading" className="border-t border-border-soft pt-6">
      <h3 id="account-language-heading" className="text-base font-bold text-ink">
        {pr.languageHeading}
      </h3>
      <p className="mt-1 text-sm text-ink-muted">{pr.languageHelp}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {LOCALES.map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => choose(code)}
            aria-pressed={locale === code}
            disabled={saving}
            lang={code}
            className={`min-h-11 rounded-full border px-5 text-sm font-semibold transition-colors disabled:opacity-60 ${
              locale === code
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border-soft text-ink-muted hover:border-primary/40 hover:text-ink"
            }`}
          >
            {LOCALE_LABELS[code]}
          </button>
        ))}
      </div>
      {status && (
        <Notice tone={status === "saved" ? "success" : "error"} className="mt-3">
          {status === "saved" ? pr.languageSaved : pr.languageError}
        </Notice>
      )}
    </div>
  );
}

function ChangePasswordForm({ user }: { user: AccountUser }) {
  const dict = useDictionary();
  const a = dict.account;
  const pr = a.profile;
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [revokeOthers, setRevokeOthers] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setFeedback(null);
    if (!current) {
      setFeedback({ tone: "error", text: pr.wrongPassword });
      return;
    }
    if (next.length < PASSWORD_MIN) {
      setFeedback({ tone: "error", text: a.signUp.passwordTooShort });
      return;
    }
    if (next.length > PASSWORD_MAX) {
      setFeedback({ tone: "error", text: a.signUp.passwordTooLong });
      return;
    }
    setSubmitting(true);
    const outcome = await runAuth(() =>
      authClient.changePassword({ currentPassword: current, newPassword: next, revokeOtherSessions: revokeOthers })
    );
    setSubmitting(false);
    if (outcome.ok) {
      setCurrent("");
      setNext("");
      setFeedback({ tone: "success", text: pr.changed });
      return;
    }
    const text =
      outcome.kind === "wrongPassword"
        ? pr.wrongPassword
        : outcome.kind === "passwordTooShort"
          ? a.signUp.passwordTooShort
          : outcome.kind === "passwordTooLong"
            ? a.signUp.passwordTooLong
            : outcome.kind === "passwordCompromised"
              ? a.common.errors.passwordCompromised
              : outcome.kind === "rateLimited"
                ? a.common.errors.rateLimited
                : outcome.kind === "network"
                  ? a.common.errors.network
                  : a.common.errors.generic;
    setFeedback({ tone: "error", text });
  }

  return (
    <form method="post" onSubmit={handleSubmit} noValidate className="grid gap-4 border-t border-border-soft pt-6">
      <h3 className="text-base font-bold text-ink">{pr.passwordHeading}</h3>
      {feedback && <Notice tone={feedback.tone}>{feedback.text}</Notice>}
      {/* Lets password managers match the change to the right saved login. */}
      <input type="email" name="username" autoComplete="username" value={user.email} readOnly hidden />
      <div className="grid gap-4 sm:grid-cols-2 sm:items-start">
        <PasswordField
          label={pr.currentPassword}
          name="current-password"
          autoComplete="current-password"
          required
          maxLength={PASSWORD_MAX + 20}
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          disabled={submitting}
        />
        <PasswordField
          label={pr.newPassword}
          name="new-password"
          autoComplete="new-password"
          required
          minLength={PASSWORD_MIN}
          maxLength={PASSWORD_MAX + 20}
          value={next}
          onChange={(e) => setNext(e.target.value)}
          help={<PasswordChecklist password={next} email={user.email} name={user.name} />}
          disabled={submitting}
        />
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-ink">
        <input
          type="checkbox"
          checked={revokeOthers}
          onChange={(e) => setRevokeOthers(e.target.checked)}
          disabled={submitting}
          className="h-5 w-5 shrink-0 cursor-pointer rounded border-border-soft accent-primary"
        />
        {pr.revokeOthers}
      </label>
      <button type="submit" disabled={submitting} className={`${primaryButton} justify-self-start`}>
        {submitting ? pr.changing : pr.changeSubmit}
      </button>
    </form>
  );
}
