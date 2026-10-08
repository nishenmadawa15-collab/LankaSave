"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { runAuth } from "./authErrors";
import { PASSWORD_MAX, PASSWORD_MIN } from "./passwordRules";
import { AuthShell, Notice, PasswordChecklist, PasswordField, ResultIcon, primaryButton, textLink } from "./ui";
import { stripTokenFromUrl } from "./VerifyEmailView";

export default function ResetPasswordForm({ token }: { token?: string }) {
  const dict = useDictionary();
  const a = dict.account;
  const r = a.reset;
  // Keep the token in memory only; it's removed from the address bar on mount.
  const [savedToken] = useState(token ?? "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [status, setStatus] = useState<"form" | "done" | "invalid">(token ? "form" : "invalid");
  const errorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (token) stripTokenFromUrl("/reset-password");
  }, [token]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setError(null);
    setConfirmError(null);
    if (password.length < PASSWORD_MIN) {
      setError(a.signUp.passwordTooShort);
      return;
    }
    if (password.length > PASSWORD_MAX) {
      setError(a.signUp.passwordTooLong);
      return;
    }
    if (password !== confirm) {
      setConfirmError(r.mismatch);
      return;
    }
    setSubmitting(true);
    const outcome = await runAuth(() => authClient.resetPassword({ newPassword: password, token: savedToken }));
    setSubmitting(false);
    if (outcome.ok) {
      setPassword("");
      setConfirm("");
      setStatus("done");
      return;
    }
    switch (outcome.kind) {
      case "invalidToken":
      case "expiredToken":
        setStatus("invalid");
        return;
      case "passwordTooShort":
        setError(a.signUp.passwordTooShort);
        break;
      case "passwordTooLong":
        setError(a.signUp.passwordTooLong);
        break;
      case "rateLimited":
        setError(a.common.errors.rateLimited);
        break;
      case "network":
        setError(a.common.errors.network);
        break;
      default:
        setError(a.common.errors.generic);
    }
    requestAnimationFrame(() => errorRef.current?.focus());
  }

  if (status === "done") {
    return (
      <AuthShell title={r.successTitle}>
        <div className="flex flex-col items-center gap-4 text-center">
          <ResultIcon kind="check" />
          <p role="status" className="text-base text-ink">
            {r.successBody}
          </p>
          <Link href="/sign-in" className={primaryButton}>
            {r.signIn}
          </Link>
        </div>
      </AuthShell>
    );
  }

  if (status === "invalid") {
    return (
      <AuthShell title={r.invalidTitle}>
        <div className="flex flex-col items-center gap-4 text-center">
          <ResultIcon kind="alert" />
          <p role="alert" className="text-base text-ink">
            {token ? r.invalidBody : r.missingBody}
          </p>
          <Link href="/forgot-password" className={primaryButton}>
            {r.requestNew}
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title={r.title}
      lead={r.lead}
      below={
        <Link href="/sign-in" className={`${textLink} inline-flex min-h-11 items-center`}>
          {a.forgot.backToSignIn}
        </Link>
      }
    >
      <form method="post" onSubmit={handleSubmit} noValidate className="grid gap-5">
        {error && (
          <div ref={errorRef} tabIndex={-1} className="outline-none">
            <Notice tone="error">{error}</Notice>
          </div>
        )}
        <PasswordField
          label={r.newPassword}
          name="new-password"
          autoComplete="new-password"
          required
          minLength={PASSWORD_MIN}
          maxLength={PASSWORD_MAX + 20}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          help={<PasswordChecklist password={password} />}
          disabled={submitting}
        />
        <PasswordField
          label={r.confirmPassword}
          name="confirm-password"
          autoComplete="new-password"
          required
          maxLength={PASSWORD_MAX + 20}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={confirmError}
          disabled={submitting}
        />
        <button type="submit" disabled={submitting} className={primaryButton}>
          {submitting ? r.submitting : r.submit}
        </button>
      </form>
    </AuthShell>
  );
}
