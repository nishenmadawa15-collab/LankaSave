"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { runAuth } from "./authErrors";
import { stripTokenFromUrl, useLinkToken } from "./linkToken";
import { PASSWORD_MAX, PASSWORD_MIN } from "./passwordRules";
import {
  AuthShell,
  focusFirstInvalid,
  LoadingState,
  Notice,
  PasswordChecklist,
  PasswordField,
  ResultIcon,
  primaryButton,
  textLink,
} from "./ui";

export default function ResetPasswordForm({ token: queryToken }: { token?: string }) {
  const dict = useDictionary();
  const a = dict.account;
  const r = a.reset;
  // The token normally arrives in the URL fragment, which only exists client-side.
  // It stays in memory and is removed from the address bar once read.
  const { token, ready } = useLinkToken(queryToken);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [status, setStatus] = useState<"form" | "done" | "invalid">("form");
  const errorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (token) stripTokenFromUrl("/reset-password");
  }, [token]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setError(null);
    setPasswordError(null);
    setConfirmError(null);
    const form = event.currentTarget;
    if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) {
      setPasswordError(password.length < PASSWORD_MIN ? a.signUp.passwordTooShort : a.signUp.passwordTooLong);
      focusFirstInvalid(form);
      return;
    }
    if (password !== confirm) {
      setConfirmError(r.mismatch);
      focusFirstInvalid(form);
      return;
    }
    setSubmitting(true);
    const outcome = await runAuth(() => authClient.resetPassword({ newPassword: password, token: token ?? "" }));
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
      case "passwordCompromised":
        setError(a.common.errors.passwordCompromised);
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

  // Until the fragment has been read, nothing is known about the token yet.
  if (!ready) {
    return (
      <AuthShell title={r.title}>
        <LoadingState label={a.verify.verifying} />
      </AuthShell>
    );
  }

  if (status === "form" && !token) {
    return (
      <AuthShell title={r.invalidTitle}>
        <div className="flex flex-col items-center gap-4 text-center">
          <ResultIcon kind="alert" />
          <p role="alert" className="text-base text-ink">
            {r.missingBody}
          </p>
          <Link href="/forgot-password" className={primaryButton}>
            {r.requestNew}
          </Link>
        </div>
      </AuthShell>
    );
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
            {r.invalidBody}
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
          error={passwordError}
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
