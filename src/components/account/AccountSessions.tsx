"use client";

// The signed-in device list. Reads Better Auth's /list-sessions and revokes
// through /revoke-session and /revoke-other-sessions, which do the two things
// that matter: /revoke-session deletes a session only when it belongs to the
// caller, and every POST passes Better Auth's origin check against
// trustedOrigins, so a page on another site cannot revoke anything.
//
// Session tokens come back in the list response (Better Auth needs one to
// revoke by). They are kept in component state and never rendered, never put
// in a React key, and never written to storage.

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { formatTemplate } from "@/lib/i18n/format";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { runAuth } from "./authErrors";
import { deviceParts } from "./device";
import { formatShortDate } from "./format";
import { LoadingState, Notice, SectionCard, secondaryButton } from "./ui";

interface DeviceRow {
  id: string;
  token: string;
  userAgent: string | null;
  ipAddress: string | null;
  lastActive: Date | string | null;
}

type Feedback = { tone: "success" | "error"; text: string } | null;

/** `null` means the list could not be read. Kept out of the component so the
 * loading effect touches state only after awaiting. */
async function fetchDevices(): Promise<DeviceRow[] | null> {
  try {
    const result = await authClient.listSessions();
    if (result.error || !result.data) return null;
    return result.data.map((session) => ({
      id: session.id,
      token: session.token,
      userAgent: session.userAgent ?? null,
      ipAddress: session.ipAddress ?? null,
      lastActive: session.updatedAt ?? session.createdAt ?? null,
    }));
  } catch {
    return null;
  }
}

export default function AccountSessions() {
  const dict = useDictionary();
  const a = dict.account;
  const t = a.sessions;
  const { locale } = useLocale();
  const currentId = authClient.useSession().data?.session.id;

  const [rows, setRows] = useState<DeviceRow[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  /** Bumped by the retry button to run the loading effect again. */
  const [attempt, setAttempt] = useState(0);
  /** Row id being revoked, or "others" for the bulk action. */
  const [busy, setBusy] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const devices = await fetchDevices();
      if (cancelled) return;
      if (!devices) {
        setState("error");
        return;
      }
      setRows(devices);
      setState("ready");
    })();
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  function retry() {
    setState("loading");
    setFeedback(null);
    setAttempt((count) => count + 1);
  }

  function errorText(kind: string): string {
    if (kind === "rateLimited") return a.common.errors.rateLimited;
    if (kind === "network") return a.common.errors.network;
    return t.actionError;
  }

  async function revokeOne(row: DeviceRow) {
    if (busy) return;
    setBusy(row.id);
    setFeedback(null);
    const outcome = await runAuth(() => authClient.revokeSession({ token: row.token }));
    setBusy(null);
    if (!outcome.ok) {
      setFeedback({ tone: "error", text: errorText(outcome.kind) });
      return;
    }
    setRows((previous) => previous.filter((entry) => entry.id !== row.id));
    setFeedback({ tone: "success", text: t.revoked });
  }

  async function revokeOthers() {
    if (busy) return;
    setBusy("others");
    setFeedback(null);
    const outcome = await runAuth(() => authClient.revokeOtherSessions());
    setBusy(null);
    if (!outcome.ok) {
      setFeedback({ tone: "error", text: errorText(outcome.kind) });
      return;
    }
    setRows((previous) => previous.filter((entry) => entry.id === currentId));
    setFeedback({ tone: "success", text: t.revokedOthers });
  }

  // This device first, then whatever was used most recently.
  const ordered = [...rows].sort((left, right) => {
    if (left.id === currentId) return -1;
    if (right.id === currentId) return 1;
    return new Date(right.lastActive ?? 0).getTime() - new Date(left.lastActive ?? 0).getTime();
  });
  const others = ordered.filter((row) => row.id !== currentId);

  return (
    <SectionCard title={t.heading} titleId="account-sessions-heading">
      <p className="text-sm text-ink-muted">{t.lead}</p>

      {state === "loading" && <LoadingState label={t.loading} />}

      {state === "error" && (
        <div className="mt-4 grid gap-3">
          <Notice tone="error">{t.loadError}</Notice>
          <button type="button" onClick={retry} className={`${secondaryButton} justify-self-start`}>
            {t.retry}
          </button>
        </div>
      )}

      {state === "ready" && (
        <>
          {feedback && (
            <Notice tone={feedback.tone} className="mt-4">
              {feedback.text}
            </Notice>
          )}
          <ul className="mt-4 grid gap-3">
            {ordered.map((row) => (
              <DeviceItem
                key={row.id}
                row={row}
                isCurrent={row.id === currentId}
                busy={busy === row.id}
                disabled={busy !== null}
                locale={locale}
                onRevoke={() => void revokeOne(row)}
              />
            ))}
          </ul>
          {others.length === 0 ? (
            <p className="mt-4 text-sm text-ink-muted">{t.onlyThisDevice}</p>
          ) : (
            <button
              type="button"
              onClick={() => void revokeOthers()}
              disabled={busy !== null}
              className={`${secondaryButton} mt-4`}
            >
              {busy === "others" ? t.revokingOthers : t.revokeOthers}
            </button>
          )}
        </>
      )}
    </SectionCard>
  );
}

function DeviceItem({
  row,
  isCurrent,
  busy,
  disabled,
  locale,
  onRevoke,
}: {
  row: DeviceRow;
  isCurrent: boolean;
  busy: boolean;
  disabled: boolean;
  locale: Parameters<typeof formatShortDate>[1];
  onRevoke: () => void;
}) {
  const dict = useDictionary();
  const t = dict.account.sessions;
  const { browser, system } = deviceParts(row.userAgent);
  const name =
    browser && system ? formatTemplate(t.deviceOn, { browser, system }) : (browser ?? system ?? t.unknownDevice);

  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-2xl border border-border-soft p-4">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
          <span className="break-words">{name}</span>
          {isCurrent && (
            <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
              {t.current}
            </span>
          )}
        </p>
        <p className="mt-1 text-xs text-ink-muted">
          {formatTemplate(t.lastActive, { date: formatShortDate(row.lastActive, locale) })}
          {" · "}
          {row.ipAddress ? formatTemplate(t.ipLine, { ip: row.ipAddress }) : t.ipUnknown}
        </p>
      </div>
      {!isCurrent && (
        <button type="button" onClick={onRevoke} disabled={disabled} className={secondaryButton}>
          {busy ? t.revoking : t.revoke}
        </button>
      )}
    </li>
  );
}
