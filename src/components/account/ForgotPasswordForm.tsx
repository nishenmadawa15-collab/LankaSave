"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { formatTemplate } from "@/lib/i18n/format";
import { runAuth } from "./authErrors";
import { AuthShell, focusFirstInvalid, Notice, ResultIcon, primaryButton, TextField, textLink } from "./ui";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordForm() {
  const dict = useDictionary();
  const a = dict.account;
  const f = a.forgot;
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const trimmed = email.trim();
    setError(null);
    setEmailError(null);
    if (!EMAIL_PATTERN.test(trimmed)) {
      setEmailError(trimmed ? a.signUp.invalidEmail : a.signUp.emailRequired);
      focusFirstInvalid(event.currentTarget);
      return;
    }
    setSubmitting(true);
    const outcome = await runAuth(() => authClient.requestPasswordReset({ email: trimmed }));
    setSubmitting(false);
    // Always the same answer, registered or not; only throttling and being
    // offline are reported, since they say nothing about the address.
    if (!outcome.ok && outcome.kind === "rateLimited") {
      setError(a.common.errors.rateLimited);
      return;
    }
    if (!outcome.ok && outcome.kind === "network") {
      setError(a.common.errors.network);
      return;
    }
    setSentTo(trimmed);
  }

  const backLink = (
    <Link href="/sign-in" className={`${textLink} inline-flex min-h-11 items-center`}>
      {f.backToSignIn}
    </Link>
  );

  if (sentTo) {
    return (
      <AuthShell title={f.sentTitle} below={backLink}>
        <div className="flex flex-col items-center gap-4 text-center">
          <ResultIcon kind="mail" />
          <p role="status" className="text-base leading-relaxed text-ink">
            {formatTemplate(f.sentBody, { email: sentTo })}
          </p>
          <p className="text-sm text-ink-muted">{a.signUp.checkSpam}</p>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title={f.title} lead={f.lead} below={backLink}>
      <form method="post" onSubmit={handleSubmit} noValidate className="grid gap-5">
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
          error={emailError}
          disabled={submitting}
        />
        <button type="submit" disabled={submitting} className={primaryButton}>
          {submitting ? f.submitting : f.submit}
        </button>
      </form>
    </AuthShell>
  );
}
