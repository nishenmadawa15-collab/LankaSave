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
import { checkName, NAME_MAX } from "./profileName";
import { Notice, PasswordChecklist, PasswordField, primaryButton, secondaryButton, SectionCard, TextField } from "./ui";

type Feedback = { tone: "success" | "error"; text: string } | null;

export default function AccountSecurity({ user, hasPassword = true }: { user: AccountUser; hasPassword?: boolean }) {
  const dict = useDictionary();
  const pr = dict.account.profile;

  return (
    <SectionCard title={pr.heading} titleId="account-security-heading">
      <div className="grid gap-8">
        <ProfileDetails user={user} />
        <LanguagePreference />
        {hasPassword ? (
          <ChangePasswordForm user={user} />
        ) : (
          // A Google-only account has no credential row, so /change-password
          // would answer CREDENTIAL_ACCOUNT_NOT_FOUND. Say so instead of
          // offering a form that cannot work.
          <div className="border-t border-border-soft pt-6">
            <h3 className="text-base font-bold text-ink">{pr.passwordHeading}</h3>
            <Notice className="mt-3">{pr.passwordGoogle}</Notice>
          </div>
        )}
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
      <NameForm user={user} />
      <dl className="mt-6 grid gap-4">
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

/**
 * The display name, editable in place. Trimmed before it is sent, and capped at
 * the same NAME_MAX the server enforces (USER_NAME_MAX, src/lib/auth.ts), so a
 * name that is only spaces is refused here rather than saved as blank.
 *
 * Nothing has to be lifted up for the greeting to change: /update-user is one of
 * the paths Better Auth's client treats as a session change, so useSession
 * refetches and both the heading above and the header menu re-render with the
 * new name without a reload.
 */
function NameForm({ user }: { user: AccountUser }) {
  const dict = useDictionary();
  const a = dict.account;
  const pr = a.profile;
  const [name, setName] = useState(user.name);
  const [submitting, setSubmitting] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const checked = checkName(name);
  const unchanged = checked.ok && checked.name === user.name;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setFeedback(null);
    setFieldError(null);
    if (!checked.ok) {
      setFieldError(checked.reason === "required" ? a.signUp.nameRequired : a.signUp.nameTooLong);
      return;
    }
    if (unchanged) return;
    setSubmitting(true);
    const outcome = await runAuth(() => authClient.updateUser({ name: checked.name }));
    setSubmitting(false);
    if (outcome.ok) {
      setName(checked.name);
      setFeedback({ tone: "success", text: pr.nameSaved });
      return;
    }
    if (outcome.kind === "nameTooLong") {
      setFieldError(a.signUp.nameTooLong);
      return;
    }
    setFeedback({
      tone: "error",
      text:
        outcome.kind === "rateLimited"
          ? a.common.errors.rateLimited
          : outcome.kind === "network"
            ? a.common.errors.network
            : a.common.errors.generic,
    });
  }

  return (
    <form method="post" onSubmit={handleSubmit} noValidate className="grid gap-4">
      {feedback && <Notice tone={feedback.tone}>{feedback.text}</Notice>}
      <TextField
        label={pr.nameLabel}
        id="account-name"
        name="name"
        autoComplete="name"
        required
        // Room to paste and then trim; the server refuses anything over NAME_MAX.
        maxLength={NAME_MAX + 20}
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          setFieldError(null);
        }}
        help={pr.nameHelp}
        error={fieldError}
        disabled={submitting}
      />
      <button type="submit" disabled={submitting || unchanged} className={`${primaryButton} justify-self-start`}>
        {submitting ? pr.nameSaving : pr.nameSave}
      </button>
    </form>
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
                : "border-border-control text-ink-muted hover:border-primary/40 hover:text-ink"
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
