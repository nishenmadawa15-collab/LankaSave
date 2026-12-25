"use client";

// Two-step verification (TOTP): enrol, confirm, backup codes, turn off.
//
// Everything goes through Better Auth's two-factor plugin, so the secret is
// generated and stored (encrypted) server-side; the browser only ever sees the
// otpauth:// URI once, during enrolment, and the backup codes once each time
// they are issued. Enrolment is not active until a working code is typed, so a
// mis-typed secret cannot lock anyone out. Turning 2FA on or off, and reissuing
// backup codes, all re-enter the password.
//
// The QR code is drawn in this browser from that URI, never by an image service:
// the URI holds the secret. The encoder is imported only when someone enrols, so
// no other visit downloads it.

import { useState, type FormEvent } from "react";
import { downloadTextFile } from "@/lib/exportPlan";
import { authClient } from "@/lib/auth-client";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { AccountUser } from "./AccountView";
import { runAuth, runAuthFor, type AuthErrorKind } from "./authErrors";
import { Notice, PasswordField, SectionCard, TextField, dangerButton, primaryButton, secondaryButton } from "./ui";

const BACKUP_CODES_FILE = "lankasave-backup-codes.txt";
const CODE_LENGTH = 6;

export default function AccountTwoFactor({
  user,
  hasPassword = true,
}: {
  user: AccountUser;
  hasPassword?: boolean;
}) {
  const dict = useDictionary();
  const t = dict.account.twoFactor;
  const enabled = Boolean(user.twoFactorEnabled);

  return (
    <SectionCard title={t.heading} titleId="account-2fa-heading">
      <p className="text-sm text-ink-muted">{t.lead}</p>
      {/* statusOff says the password is all that protects the account, which is
          not true of an account that has none — googleOnly replaces it below. */}
      {hasPassword && (
        <Notice tone={enabled ? "success" : "info"} className="mt-4">
          {enabled ? t.statusOn : t.statusOff}
        </Notice>
      )}
      {/*
        Every one of the plugin's endpoints re-enters the password, and
        Better Auth's /set-password is server-only, so a Google-only account
        cannot enrol here at all: point at Google's own 2-Step Verification
        rather than showing a password box nobody can fill.

        ponytail: the plugin's `allowPasswordless` option would let such an
        account enrol with no password at all. Not taken — enabling AND
        disabling would then rest on the session cookie alone (freshAge is 0),
        so a stolen session could enrol its own authenticator and lock the
        owner out. Ceiling: Google users have no LankaSave-side second factor.
        Upgrade path: a /set-password route of our own (step-up verified), after
        which the existing panel works unchanged.
      */}
      <div className={hasPassword ? "mt-6" : "mt-4"}>
        {!hasPassword ? (
          <Notice tone="warn">{t.googleOnly}</Notice>
        ) : enabled ? (
          <ManageTwoFactor user={user} />
        ) : (
          <EnrolTwoFactor user={user} />
        )}
      </div>
    </SectionCard>
  );
}

/** Shared error-to-message mapping for every two-factor call. */
function useMessageFor(): (kind: AuthErrorKind | "network") => string {
  const dict = useDictionary();
  const a = dict.account;
  return (kind) => {
    if (kind === "wrongPassword") return a.profile.wrongPassword;
    if (kind === "invalidCode") return a.common.errors.invalidCode;
    if (kind === "rateLimited") return a.common.errors.rateLimited;
    if (kind === "network") return a.common.errors.network;
    return a.twoFactor.error;
  };
}

/** The codes are shown once; after this panel closes they cannot be read again. */
function BackupCodes({ codes, heading, body }: { codes: string[]; heading: string; body: string }) {
  const dict = useDictionary();
  const t = dict.account.twoFactor;
  return (
    <div className="rounded-2xl border border-warn/30 bg-warn-soft p-4">
      <h4 className="text-sm font-bold text-ink">{heading}</h4>
      <p className="mt-1 text-xs text-ink">{body}</p>
      <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {codes.map((code) => (
          <li key={code} className="rounded-lg bg-surface-card px-3 py-2 text-center font-mono text-sm text-ink">
            {code}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => downloadTextFile(BACKUP_CODES_FILE, `${codes.join("\n")}\n`, "text/plain;charset=utf-8")}
        className={`${secondaryButton} mt-3`}
      >
        {t.codesDownload}
      </button>
    </div>
  );
}

/** Null when the encoder cannot load; the setup key below it still works. */
async function qrDataUrl(uri: string): Promise<string | null> {
  try {
    const { toDataURL } = await import("qrcode");
    return await toDataURL(uri, { width: 448 });
  } catch {
    return null;
  }
}

function EnrolTwoFactor({ user }: { user: AccountUser }) {
  const dict = useDictionary();
  const a = dict.account;
  const t = a.twoFactor;
  const messageFor = useMessageFor();

  const [step, setStep] = useState<"closed" | "password" | "confirm">("closed");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [setup, setSetup] = useState<{ qr: string | null; key: string; codes: string[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setStep("closed");
    setPassword("");
    setCode("");
    setSetup(null);
    setError(null);
  }

  async function startEnrolment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError(null);
    if (!password) {
      setError(a.profile.wrongPassword);
      return;
    }
    setBusy(true);
    const result = await runAuthFor(() => authClient.twoFactor.enable({ password }));
    // Keep the password out of memory for the rest of the flow either way.
    setPassword("");
    if (!result.ok) {
      setBusy(false);
      setError(messageFor(result.kind));
      return;
    }
    const data = result.data as { totpURI?: string; backupCodes?: string[] };
    if (!data.totpURI) {
      setBusy(false);
      setError(t.error);
      return;
    }
    const qr = await qrDataUrl(data.totpURI);
    setBusy(false);
    setSetup({
      qr,
      key: new URL(data.totpURI).searchParams.get("secret") ?? "",
      codes: data.backupCodes ?? [],
    });
    setStep("confirm");
  }

  async function confirmEnrolment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError(null);
    setBusy(true);
    const outcome = await runAuth(() => authClient.twoFactor.verifyTotp({ code: code.trim() }));
    setBusy(false);
    if (!outcome.ok) {
      setError(messageFor(outcome.kind));
      return;
    }
    // Other devices are signed out by a hooks.after in src/lib/auth.ts rather
    // than from here: /revoke-other-sessions now requires the password, which
    // this panel does not have at the confirm step, and doing it server-side
    // covers any client rather than only this one.
    // useSession picks up twoFactorEnabled and this panel is replaced by the
    // "on" one, which is the confirmation.
    reset();
  }

  if (step === "closed") {
    return (
      <button type="button" onClick={() => setStep("password")} className={primaryButton}>
        {t.enableOpen}
      </button>
    );
  }

  if (step === "password") {
    return (
      <form method="post" onSubmit={startEnrolment} noValidate className="grid gap-4">
        {error && <Notice tone="error">{error}</Notice>}
        <input type="email" name="username" autoComplete="username" value={user.email} readOnly hidden />
        <PasswordField
          label={a.common.passwordLabel}
          name="current-password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={busy}
          help={t.passwordHelp}
        />
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className={primaryButton}>
            {busy ? t.enabling : t.enableSubmit}
          </button>
          <button type="button" onClick={reset} disabled={busy} className={secondaryButton}>
            {a.common.cancel}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="grid gap-5">
      <div>
        <h4 className="text-sm font-bold text-ink">{t.setupHeading}</h4>
        <p className="mt-1 text-sm text-ink-muted">{t.setupBody}</p>
        {setup?.qr && (
          // eslint-disable-next-line @next/next/no-img-element -- a data: URL has nothing for next/image to optimise
          <img src={setup.qr} alt={t.qrAlt} width={224} height={224} className="my-4 rounded-xl border border-border" />
        )}
        <TextField
          label={t.keyLabel}
          name="totp-key"
          readOnly
          value={setup?.key ?? ""}
          onFocus={(event) => event.currentTarget.select()}
          spellCheck={false}
          autoComplete="off"
          help={t.keyHelp}
        />
      </div>

      {setup && setup.codes.length > 0 && (
        <BackupCodes codes={setup.codes} heading={t.codesHeading} body={t.codesBody} />
      )}

      <form method="post" onSubmit={confirmEnrolment} noValidate className="grid gap-4">
        <h4 className="text-sm font-bold text-ink">{t.verifyHeading}</h4>
        {error && <Notice tone="error">{error}</Notice>}
        <TextField
          label={t.codeLabel}
          name="totp-code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          maxLength={CODE_LENGTH}
          required
          value={code}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
          disabled={busy}
        />
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy || code.length < CODE_LENGTH} className={primaryButton}>
            {busy ? t.verifying : t.verifySubmit}
          </button>
          <button type="button" onClick={reset} disabled={busy} className={secondaryButton}>
            {a.common.cancel}
          </button>
        </div>
      </form>
    </div>
  );
}

function ManageTwoFactor({ user }: { user: AccountUser }) {
  const dict = useDictionary();
  const a = dict.account;
  const t = a.twoFactor;
  const messageFor = useMessageFor();

  const [action, setAction] = useState<"none" | "disable" | "regenerate">("none");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [freshCodes, setFreshCodes] = useState<string[] | null>(null);

  function close() {
    setAction("none");
    setPassword("");
    setError(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError(null);
    if (!password) {
      setError(a.profile.wrongPassword);
      return;
    }
    setBusy(true);
    if (action === "disable") {
      const outcome = await runAuth(() => authClient.twoFactor.disable({ password }));
      setBusy(false);
      setPassword("");
      if (!outcome.ok) {
        setError(messageFor(outcome.kind));
        return;
      }
      // Other devices are signed out server-side; see the enrolment path above.
      // The panel is replaced by the "off" one; nothing left to show.
      close();
      return;
    }
    const result = await runAuthFor(() => authClient.twoFactor.generateBackupCodes({ password }));
    setBusy(false);
    setPassword("");
    if (!result.ok) {
      setError(messageFor(result.kind));
      return;
    }
    setFreshCodes((result.data as { backupCodes?: string[] }).backupCodes ?? []);
    close();
  }

  return (
    <div className="grid gap-4">
      {freshCodes && freshCodes.length > 0 && (
        <BackupCodes codes={freshCodes} heading={t.codesHeading} body={t.regenerated} />
      )}

      {action === "none" ? (
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => setAction("regenerate")} className={secondaryButton}>
            {t.regenerateOpen}
          </button>
          <button type="button" onClick={() => setAction("disable")} className={dangerButton}>
            {t.disableOpen}
          </button>
        </div>
      ) : (
        <form method="post" onSubmit={submit} noValidate className="grid gap-4">
          <p className="text-sm text-ink">{action === "disable" ? t.disableBody : t.regenerateBody}</p>
          {error && <Notice tone="error">{error}</Notice>}
          <input type="email" name="username" autoComplete="username" value={user.email} readOnly hidden />
          <PasswordField
            label={a.common.passwordLabel}
            name="current-password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={busy}
          />
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={busy}
              className={action === "disable" ? dangerButton : primaryButton}
            >
              {action === "disable"
                ? busy
                  ? t.disabling
                  : t.disableSubmit
                : busy
                  ? t.regenerating
                  : t.regenerateSubmit}
            </button>
            <button type="button" onClick={close} disabled={busy} className={secondaryButton}>
              {a.common.cancel}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
