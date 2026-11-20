"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { formatTemplate } from "@/lib/i18n/format";
import { runAuth } from "./authErrors";
import GoogleButton from "./GoogleButton";
import { PASSWORD_MAX, PASSWORD_MIN } from "./passwordRules";
import { checkName, NAME_MAX } from "./profileName";
import { safeNextPath } from "./safeNext";
import { splitTemplate } from "./template";
import {
  AuthShell,
  Notice,
  PasswordChecklist,
  PasswordField,
  ResultIcon,
  primaryButton,
  secondaryButton,
  TextField,
  textLink,
} from "./ui";
import { useLocalePath } from "@/lib/i18n/useLocalePath";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldErrors = Partial<Record<"name" | "email" | "password" | "consent", string>>;

/** `google` is decided server-side (googleSignIn.ts); false hides the button. */
export default function SignUpForm({ next: rawNext, google = false }: { next?: string; google?: boolean }) {
  const dict = useDictionary();
  const { locale } = useLocale();
  const path = useLocalePath();
  const a = dict.account;
  const s = a.signUp;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  // After the first submit attempt, field errors are re-checked live as the user
  // types, so a message disappears as soon as that field is fixed. Errors that
  // only the server can know about are kept until the next submit.
  const [attempted, setAttempted] = useState(false);
  const [serverFieldErrors, setServerFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [resendState, setResendState] = useState<"idle" | "sending" | "sent">("idle");
  const [resendError, setResendError] = useState<string | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  function validate(): FieldErrors {
    const errors: FieldErrors = {};
    const checkedName = checkName(name);
    if (!checkedName.ok) errors.name = checkedName.reason === "required" ? s.nameRequired : s.nameTooLong;
    const trimmedEmail = email.trim();
    if (!trimmedEmail) errors.email = s.emailRequired;
    else if (!EMAIL_PATTERN.test(trimmedEmail) || trimmedEmail.length > 254) errors.email = s.invalidEmail;
    if (password.length < PASSWORD_MIN) errors.password = s.passwordTooShort;
    else if (password.length > PASSWORD_MAX) errors.password = s.passwordTooLong;
    if (!consent) errors.consent = s.consentRequired;
    return errors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setFormError(null);
    setAttempted(true);
    setServerFieldErrors({});
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setSubmitting(true);
    const trimmedEmail = email.trim();
    const outcome = await runAuth(() =>
      authClient.signUp.email({ name: name.trim(), email: trimmedEmail, password, locale })
    );
    setSubmitting(false);
    // An address that's already registered gets the same "check your inbox"
    // screen, so this page never reveals who has an account.
    if (outcome.ok || outcome.kind === "alreadyExists") {
      setSentTo(trimmedEmail);
      setPassword("");
      // The confirmation replaces a long form; bring its top into view.
      requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
      return;
    }
    switch (outcome.kind) {
      case "rateLimited":
        setFormError(a.common.errors.rateLimited);
        break;
      case "network":
        setFormError(a.common.errors.network);
        break;
      case "nameTooLong":
        setServerFieldErrors({ name: s.nameTooLong });
        break;
      case "invalidEmail":
        setServerFieldErrors({ email: s.invalidEmail });
        break;
      case "passwordTooShort":
        setServerFieldErrors({ password: s.passwordTooShort });
        break;
      case "passwordTooLong":
        setServerFieldErrors({ password: s.passwordTooLong });
        break;
      case "passwordCompromised":
        setServerFieldErrors({ password: a.common.errors.passwordCompromised });
        break;
      default:
        setFormError(a.common.errors.generic);
    }
    requestAnimationFrame(() => summaryRef.current?.focus());
  }

  async function handleResend() {
    if (!sentTo || resendState === "sending") return;
    setResendState("sending");
    setResendError(null);
    const outcome = await runAuth(() => authClient.sendVerificationEmail({ email: sentTo }));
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

  const signInHref = rawNext ? `/sign-in?next=${encodeURIComponent(safeNextPath(rawNext))}` : "/sign-in";

  if (sentTo) {
    return (
      <AuthShell title={s.checkTitle}>
        <div className="flex flex-col items-center gap-4 text-center">
          <ResultIcon kind="mail" />
          <p className="text-base leading-relaxed text-ink" role="status">
            {formatTemplate(s.checkBody, { email: sentTo })}
          </p>
          <p className="text-sm text-ink-muted">{s.checkSpam}</p>
          {resendState === "sent" ? (
            <Notice tone="success" className="w-full">
              {a.signIn.resent}
            </Notice>
          ) : (
            <button type="button" onClick={handleResend} disabled={resendState === "sending"} className={secondaryButton}>
              {resendState === "sending" ? a.signIn.resending : a.signIn.resend}
            </button>
          )}
          {resendError && (
            <Notice tone="error" className="w-full">
              {resendError}
            </Notice>
          )}
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm">
            <button
              type="button"
              onClick={() => {
                setSentTo(null);
                setResendState("idle");
                setResendError(null);
              }}
              className={`${textLink} min-h-11`}
            >
              {s.useDifferent}
            </button>
            <Link href={signInHref} className={`${textLink} inline-flex min-h-11 items-center`}>
              {s.signInLink}
            </Link>
          </div>
        </div>
      </AuthShell>
    );
  }

  const fieldErrors: FieldErrors = attempted ? { ...validate(), ...serverFieldErrors } : serverFieldErrors;
  const errorList = Object.values(fieldErrors).filter(Boolean);

  return (
    <AuthShell
      title={s.title}
      lead={s.lead}
      below={
        <>
          {s.haveAccount}{" "}
          <Link href={signInHref} className={`${textLink} inline-flex min-h-11 items-center`}>
            {s.signInLink}
          </Link>
        </>
      }
    >
      {google && (
        <div className="mb-5">
          <GoogleButton next={safeNextPath(rawNext)} />
        </div>
      )}
      <form method="post" onSubmit={handleSubmit} noValidate className="grid gap-5">
        <div ref={summaryRef} tabIndex={-1} className="outline-none empty:hidden">
          {formError && <Notice tone="error">{formError}</Notice>}
          {!formError && errorList.length > 0 && (
            <Notice tone="error">
              <ul className="list-inside list-disc">
                {errorList.map((message) => (
                  <li key={message}>{message}</li>
                ))}
              </ul>
            </Notice>
          )}
        </div>

        <TextField
          label={a.common.nameLabel}
          name="name"
          autoComplete="name"
          required
          maxLength={NAME_MAX + 20}
          value={name}
          onChange={(e) => setName(e.target.value)}
          help={s.nameHelp}
          error={fieldErrors.name}
          disabled={submitting}
        />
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
          error={fieldErrors.email}
          disabled={submitting}
        />
        <PasswordField
          label={a.common.passwordLabel}
          name="new-password"
          autoComplete="new-password"
          required
          minLength={PASSWORD_MIN}
          maxLength={PASSWORD_MAX + 20}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
          help={<PasswordChecklist password={password} email={email} name={name} />}
          disabled={submitting}
        />

        <div className="grid gap-1.5">
          <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-ink">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              aria-invalid={fieldErrors.consent ? true : undefined}
              aria-describedby={fieldErrors.consent ? "signup-consent-error" : undefined}
              disabled={submitting}
              className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-border-soft accent-primary"
            />
            <span>
              {splitTemplate(s.consent).map((part, i) =>
                "text" in part ? (
                  <span key={i}>{part.text}</span>
                ) : part.key === "terms" ? (
                  <Link key={i} href={path("/terms")} target="_blank" className={textLink}>
                    {s.termsLink}
                  </Link>
                ) : part.key === "privacy" ? (
                  <Link key={i} href={path("/privacy")} target="_blank" className={textLink}>
                    {s.privacyLink}
                  </Link>
                ) : null
              )}
            </span>
          </label>
          {fieldErrors.consent && (
            <p id="signup-consent-error" className="text-xs font-medium text-danger">
              {fieldErrors.consent}
            </p>
          )}
        </div>

        <button type="submit" disabled={submitting} className={primaryButton}>
          {submitting ? s.submitting : s.submit}
        </button>
      </form>
    </AuthShell>
  );
}

