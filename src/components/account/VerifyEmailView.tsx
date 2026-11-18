"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { useLocalePath } from "@/lib/i18n/useLocalePath";
import { runAuth } from "./authErrors";
import { stripTokenFromUrl, useLinkToken } from "./linkToken";
import { AuthShell, LoadingState, Notice, ResultIcon, primaryButton, secondaryButton, TextField, textLink } from "./ui";

type Status = "verifying" | "success" | "expired" | "invalid" | "missing" | "rateLimited" | "network";

export default function VerifyEmailView({ token: queryToken }: { token?: string }) {
  const dict = useDictionary();
  const path = useLocalePath();
  const a = dict.account;
  const v = a.verify;
  // The token normally arrives in the URL fragment, which only exists client-side.
  const { token, ready } = useLinkToken(queryToken);
  const [status, setStatus] = useState<Status>("verifying");
  const started = useRef(false);

  useEffect(() => {
    if (!ready || !token || started.current) return;
    started.current = true;
    stripTokenFromUrl("/verify-email");
    void runAuth(() => authClient.verifyEmail({ query: { token } })).then((outcome) => {
      if (outcome.ok) setStatus("success");
      else if (outcome.kind === "expiredToken") setStatus("expired");
      else if (outcome.kind === "rateLimited") setStatus("rateLimited");
      else if (outcome.kind === "network") setStatus("network");
      else setStatus("invalid");
    });
  }, [ready, token]);

  // "No token at all" is derived, not stored: the fragment is read on mount, so
  // the spinner stands in until it is known either way.
  const view: Status = ready && !token ? "missing" : status;

  if (view === "verifying") {
    return (
      <AuthShell title={v.title}>
        <LoadingState label={v.verifying} />
      </AuthShell>
    );
  }

  if (view === "success") {
    return (
      <AuthShell title={v.successTitle}>
        <div className="flex flex-col items-center gap-4 text-center">
          <ResultIcon kind="check" />
          <p role="status" className="text-base text-ink">
            {v.successBody}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/account" className={primaryButton}>
              {v.goToAccount}
            </Link>
            <Link href={`${path()}#calculator`} className={secondaryButton}>
              {v.planGoal}
            </Link>
          </div>
        </div>
      </AuthShell>
    );
  }

  const copy =
    view === "expired"
      ? { title: v.expiredTitle, body: v.expiredBody }
      : view === "missing"
        ? { title: v.missingTitle, body: v.missingBody }
        : view === "rateLimited"
          ? { title: v.title, body: a.common.errors.rateLimited }
          : view === "network"
            ? { title: v.title, body: a.common.errors.network }
            : { title: v.invalidTitle, body: v.invalidBody };

  return (
    <AuthShell
      title={copy.title}
      below={
        <Link href="/sign-in" className={`${textLink} inline-flex min-h-11 items-center`}>
          {v.signInInstead}
        </Link>
      }
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <ResultIcon kind="alert" />
        <p role="alert" className="text-base text-ink">
          {copy.body}
        </p>
      </div>
      <ResendVerificationForm />
    </AuthShell>
  );
}

function ResendVerificationForm() {
  const dict = useDictionary();
  const a = dict.account;
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || state === "sending") return;
    setState("sending");
    setError(null);
    const outcome = await runAuth(() => authClient.sendVerificationEmail({ email: trimmed }));
    if (outcome.ok || (outcome.kind !== "rateLimited" && outcome.kind !== "network")) {
      // Same answer whether or not the address has an account.
      setState("sent");
      return;
    }
    setState("idle");
    setError(outcome.kind === "rateLimited" ? a.common.errors.rateLimited : a.common.errors.network);
  }

  if (state === "sent") {
    return (
      <Notice tone="success" className="mt-6">
        {a.verify.resent}
      </Notice>
    );
  }

  return (
    <form method="post" onSubmit={handleSubmit} noValidate className="mt-6 grid gap-4 border-t border-border-soft pt-6">
      {error && <Notice tone="error">{error}</Notice>}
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
        disabled={state === "sending"}
      />
      <button type="submit" disabled={state === "sending" || email.trim() === ""} className={primaryButton}>
        {state === "sending" ? a.signIn.resending : a.verify.resendSubmit}
      </button>
    </form>
  );
}
