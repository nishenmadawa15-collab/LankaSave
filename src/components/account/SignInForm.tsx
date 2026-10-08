"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { runAuth, type AuthOutcome } from "./authErrors";
import { safeNextPath } from "./safeNext";
import { AuthShell, LoadingState, Notice, PasswordField, primaryButton, secondaryButton, TextField, textLink } from "./ui";

export default function SignInForm({ next: rawNext }: { next?: string }) {
  const dict = useDictionary();
  const a = dict.account;
  const s = a.signIn;
  const router = useRouter();
  const next = safeNextPath(rawNext);
  const session = authClient.useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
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
    if (!trimmedEmail || !password) {
      setError(s.failed);
      return;
    }
    setSubmitting(true);
    const outcome = await runAuth(() => authClient.signIn.email({ email: trimmedEmail, password }));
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
      ) : (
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
      )}
    </AuthShell>
  );
}
