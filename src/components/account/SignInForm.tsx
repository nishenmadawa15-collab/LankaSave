"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { runAuth, type AuthOutcome } from "./authErrors";
import GoogleButton from "./GoogleButton";
import { safeNextPath } from "./safeNext";
import { AuthShell, focusFirstInvalid, LoadingState, Notice, PasswordField, primaryButton, secondaryButton, TextField, textLink } from "./ui";

/**
 * `google` is decided server-side (googleSignIn.ts): false means the button is
 * never rendered. `oauthError` is the `error` query parameter Better Auth
 * appends when a Google callback fails — see GoogleButton's errorCallbackURL.
 */
export default function SignInForm({
  next: rawNext,
  google = false,
  oauthError,
}: {
  next?: string;
  google?: boolean;
  oauthError?: string;
}) {
  const dict = useDictionary();
  const a = dict.account;
  const s = a.signIn;
  const router = useRouter();
  const next = safeNextPath(rawNext);
  const session = authClient.useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  /** Set when sign-in answered with twoFactorRedirect: the password step is done. */
  const [needsCode, setNeedsCode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [missing, setMissing] = useState({ email: false, password: false });
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [resendState, setResendState] = useState<"idle" | "sending" | "sent">("idle");
  const [resendError, setResendError] = useState<string | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  const alreadySignedIn = !session.isPending && Boolean(session.data) && !submitting;

  // Visiting /sign-in while signed in: carry on to where they were going.
  useEffect(() => {
    if (alreadySignedIn) router.replace(next);
  }, [alreadySignedIn, next, router]);

  function messageFor(outcome: Exclude<AuthOutcome, { ok: true }>): string {
    if (outcome.kind === "rateLimited") return a.common.errors.rateLimited;
    if (outcome.kind === "network") return a.common.errors.network;
    // Same message for an unknown email and a wrong password.
    return s.failed;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setError(null);
    setUnverifiedEmail(null);
    setResendState("idle");
    setResendError(null);
    const trimmedEmail = email.trim();
    setMissing({ email: !trimmedEmail, password: !password });
    if (!trimmedEmail || !password) {
      focusFirstInvalid(event.currentTarget);
      return;
    }
    setSubmitting(true);
    // A 2FA account answers the password step with { twoFactorRedirect: true }
    // and no session: the second factor is still owed.
    let twoFactorRedirect = false;
    const outcome = await runAuth(async () => {
      const result = await authClient.signIn.email({ email: trimmedEmail, password });
      twoFactorRedirect = Boolean((result.data as { twoFactorRedirect?: boolean } | null)?.twoFactorRedirect);
      return result;
    });
    if (outcome.ok && twoFactorRedirect) {
      setSubmitting(false);
      // The password is no longer needed, and shouldn't sit in state.
      setPassword("");
      setNeedsCode(true);
      return;
    }
    if (outcome.ok) {
      // Stay in the submitting state while the next page loads.
      router.replace(next);
      return;
    }
    setSubmitting(false);
    if (outcome.kind === "notVerified") {
      setUnverifiedEmail(trimmedEmail);
      return;
    }
    setError(messageFor(outcome));
    requestAnimationFrame(() => errorRef.current?.focus());
  }

  async function handleResend() {
    if (!unverifiedEmail || resendState === "sending") return;
    setResendState("sending");
    setResendError(null);
    const outcome = await runAuth(() => authClient.sendVerificationEmail({ email: unverifiedEmail }));
    if (outcome.ok) {
      setResendState("sent");
      return;
    }
    setResendState("idle");
    setResendError(
      outcome.kind === "rateLimited"
        ? a.common.errors.rateLimited
        : outcome.kind === "network"
          ? a.common.errors.network
          : a.common.errors.generic
    );
  }

  const signUpHref = rawNext ? `/sign-up?next=${encodeURIComponent(next)}` : "/sign-up";

  // "account not linked" means the address already has a LankaSave account and
  // one of the two sides' addresses is unverified, so nothing was merged (see
  // accountLinking in src/lib/auth.ts). Everything else gets one message, so a
  // failed callback never explains more than it should.
  const oauthMessage = oauthError
    ? oauthError === "account_not_linked"
      ? a.common.google.notLinked
      : a.common.google.failed
    : null;

  return (
    <AuthShell
      title={s.title}
      lead={s.lead}
      below={
        <>
          {s.noAccount}{" "}
          <Link href={signUpHref} className={`${textLink} inline-flex min-h-11 items-center`}>
            {s.createAccount}
          </Link>
        </>
      }
    >
      {alreadySignedIn ? (
        <LoadingState label={s.alreadySignedIn} />
      ) : needsCode ? (
        <TwoFactorStep
          onVerified={() => router.replace(next)}
          onRestart={() => {
            setNeedsCode(false);
            setError(null);
          }}
        />
      ) : (
        <>
          {oauthMessage && (
            <Notice tone="error" className="mb-5">
              {oauthMessage}
            </Notice>
          )}
          {google && (
            <div className="mb-5">
              <GoogleButton next={next} />
            </div>
          )}
          <form method="post" onSubmit={handleSubmit} noValidate className="grid gap-5">
            {error && (
              <div ref={errorRef} tabIndex={-1} className="outline-none">
                <Notice tone="error">{error}</Notice>
              </div>
            )}

            {unverifiedEmail && (
              <div role="alert" className="rounded-2xl border border-warn/30 bg-warn-soft p-4 text-sm">
                <p className="font-semibold text-warn">{s.notVerifiedTitle}</p>
                <p className="mt-1 text-ink">{s.notVerifiedBody}</p>
                {resendState === "sent" ? (
                  <p role="status" className="mt-3 font-medium text-primary">
                    {s.resent}
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={resendState === "sending"}
                    className={`${secondaryButton} mt-3`}
                  >
                    {resendState === "sending" ? s.resending : s.resend}
                  </button>
                )}
                {resendError && (
                  <p role="alert" className="mt-2 text-xs font-medium text-danger">
                    {resendError}
                  </p>
                )}
              </div>
            )}

            <TextField
              label={a.common.emailLabel}
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              spellCheck={false}
              required
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={missing.email ? a.signUp.emailRequired : null}
              disabled={submitting}
            />
            <div className="grid gap-2">
              <PasswordField
                label={a.common.passwordLabel}
                name="password"
                autoComplete="current-password"
                required
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={missing.password ? s.passwordRequired : null}
                disabled={submitting}
              />
              <Link href="/forgot-password" className={`${textLink} inline-flex min-h-10 items-center justify-self-start text-sm`}>
                {s.forgot}
              </Link>
            </div>
            <button type="submit" disabled={submitting} className={primaryButton}>
              {submitting ? s.submitting : s.submit}
            </button>
          </form>
        </>
      )}
    </AuthShell>
  );
}

/**
 * The second half of a sign-in for an account with two-step verification on.
 * The password step has already created the short-lived two-factor cookie; this
 * only sends the code, so the password is no longer held anywhere.
 */
function TwoFactorStep({ onVerified, onRestart }: { onVerified: () => void; onRestart: () => void }) {
  const dict = useDictionary();
  const a = dict.account;
  const s = a.signIn;
  const [mode, setMode] = useState<"totp" | "backup">("totp");
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const trimmed = code.trim();
    if (!trimmed) return;
    const form = event.currentTarget;
    setSubmitting(true);
    setError(null);
    const outcome = await runAuth(() =>
      mode === "totp"
        ? authClient.twoFactor.verifyTotp({ code: trimmed })
        : authClient.twoFactor.verifyBackupCode({ code: trimmed })
    );
    if (outcome.ok) {
      // Stay in the submitting state while the next page loads.
      onVerified();
      return;
    }
    setSubmitting(false);
    // The field was disabled while checking, which drops the focus it had.
    requestAnimationFrame(() => form.querySelector<HTMLElement>("[name=one-time-code]")?.focus());
    setCode("");
    setError(
      outcome.kind === "invalidCode"
        ? a.common.errors.invalidCode
        : outcome.kind === "twoFactorExpired"
          ? s.twoFactorExpired
          : outcome.kind === "rateLimited"
            ? a.common.errors.rateLimited
            : outcome.kind === "network"
              ? a.common.errors.network
              : a.common.errors.generic
    );
  }

  return (
    <form method="post" onSubmit={handleSubmit} noValidate className="grid gap-5">
      <div>
        <h2 className="text-lg font-bold text-ink">{s.twoFactorTitle}</h2>
        <p className="mt-1 text-sm text-ink-muted">{mode === "totp" ? s.twoFactorBody : s.backupCodeBody}</p>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      <TextField
        // Remounted on mode change so the browser doesn't offer a stale value.
        key={mode}
        label={mode === "totp" ? s.codeLabel : s.backupCodeLabel}
        name="one-time-code"
        inputMode={mode === "totp" ? "numeric" : "text"}
        autoComplete="one-time-code"
        autoCapitalize="none"
        spellCheck={false}
        required
        autoFocus
        maxLength={mode === "totp" ? 6 : 24}
        value={code}
        onChange={(event) => setCode(mode === "totp" ? event.target.value.replace(/\D/g, "") : event.target.value)}
        disabled={submitting}
      />
      <button type="submit" disabled={submitting || code.trim().length === 0} className={primaryButton}>
        {submitting ? s.twoFactorVerifying : s.twoFactorSubmit}
      </button>
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <button
          type="button"
          onClick={() => {
            setMode(mode === "totp" ? "backup" : "totp");
            setCode("");
            setError(null);
          }}
          disabled={submitting}
          className={`${textLink} inline-flex min-h-10 items-center`}
        >
          {mode === "totp" ? s.useBackupCode : s.useAuthenticator}
        </button>
        <button
          type="button"
          onClick={onRestart}
          disabled={submitting}
          className={`${textLink} inline-flex min-h-10 items-center`}
        >
          {s.twoFactorRestart}
        </button>
      </div>
    </form>
  );
}
