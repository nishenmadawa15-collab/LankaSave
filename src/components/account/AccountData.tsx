"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, m } from "framer-motion";
import { authClient } from "@/lib/auth-client";
import { downloadTextFile } from "@/lib/exportPlan";
import { DELETE_CONFIRM_WORD, formatTemplate } from "@/lib/i18n/format";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { runAuth } from "./authErrors";
import { clearAccountExit, markAccountExit } from "./accountExit";
import { clearHandOffs } from "./openPlan";
import { fetchExport } from "./plansApi";
import { dangerButton, Notice, PasswordField, secondaryButton, SectionCard, TextField } from "./ui";

export default function AccountData({ hasPassword = true }: { hasPassword?: boolean }) {
  const dict = useDictionary();
  const d = dict.account.data;

  return (
    <SectionCard title={d.heading} titleId="account-data-heading">
      <div className="grid gap-8">
        <ExportData />
        <DeleteAccount hasPassword={hasPassword} />
      </div>
    </SectionCard>
  );
}

function ExportData() {
  const dict = useDictionary();
  const d = dict.account.data;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleExport() {
    if (busy) return;
    setBusy(true);
    setError(null);
    const result = await fetchExport();
    setBusy(false);
    if (!result.ok) {
      setError(result.code === "network" ? dict.account.common.errors.network : d.exportError);
      return;
    }
    downloadTextFile(result.data.fileName, result.data.text, "application/json;charset=utf-8");
  }

  return (
    <div>
      <h3 className="text-base font-bold text-ink">{d.exportTitle}</h3>
      <p className="mt-1 text-sm text-ink-muted">{d.exportBody}</p>
      <button type="button" onClick={handleExport} disabled={busy} className={`${secondaryButton} mt-3`}>
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4">
          <path d="M12 4v11M7 10l5 5 5-5M5 20h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {busy ? d.exporting : d.exportButton}
      </button>
      {error && (
        <Notice tone="error" className="mt-3">
          {error}
        </Notice>
      )}
    </div>
  );
}

/**
 * `hasPassword` is false only for a Google-only account, which has no password
 * to re-enter — the server-side guard in src/lib/auth.ts makes the same
 * exception, and typing DELETE is then the whole confirmation.
 */
function DeleteAccount({ hasPassword }: { hasPassword: boolean }) {
  const dict = useDictionary();
  const a = dict.account;
  const d = a.data;
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [word, setWord] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleted, setDeleted] = useState(false);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const wordRef = useRef<HTMLInputElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) (hasPassword ? passwordRef : wordRef).current?.focus();
    else if (wasOpen.current) openButtonRef.current?.focus();
    wasOpen.current = open;
  }, [open, hasPassword]);

  function cancel() {
    setPassword("");
    setWord("");
    setError(null);
    setOpen(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setError(null);
    if (hasPassword && !password) {
      setError(d.deleteWrongPassword);
      return;
    }
    if (word.trim().toUpperCase() !== DELETE_CONFIRM_WORD) {
      setError(formatTemplate(d.deleteWordMismatch, { word: DELETE_CONFIRM_WORD }));
      return;
    }
    setSubmitting(true);
    // Set before the call: the session ends as soon as the request succeeds.
    markAccountExit("deleted");
    const outcome = await runAuth(() => authClient.deleteUser(hasPassword ? { password } : {}));
    if (outcome.ok) {
      clearHandOffs();
      setPassword("");
      setDeleted(true);
      return;
    }
    clearAccountExit();
    setSubmitting(false);
    setError(
      outcome.kind === "wrongPassword"
        ? d.deleteWrongPassword
        : outcome.kind === "rateLimited"
          ? a.common.errors.rateLimited
          : outcome.kind === "network"
            ? a.common.errors.network
            : a.common.errors.generic
    );
  }

  if (deleted) {
    // This section is far down the page: bring the goodbye notice into view
    // before the redirect home.
    return (
      <div ref={(el) => el?.scrollIntoView({ block: "center", behavior: "smooth" })}>
        <Notice tone="success">{d.deleted}</Notice>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-danger/30 p-4 sm:p-5">
      <h3 className="text-base font-bold text-danger">{d.deleteTitle}</h3>
      <p className="mt-1 text-sm text-ink-muted">{d.deleteBody}</p>
      {!open && (
        <button
          ref={openButtonRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={false}
          aria-controls="delete-account-form"
          className="mt-3 inline-flex min-h-11 items-center rounded-full border border-danger/40 px-5 text-sm font-semibold text-danger transition-colors hover:bg-danger-soft"
        >
          {d.deleteOpen}
        </button>
      )}
      <AnimatePresence initial={false}>
        {open && (
          <m.form
            id="delete-account-form"
            onSubmit={handleSubmit}
            noValidate
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
            onKeyDown={(e) => {
              if (e.key === "Escape" && !submitting) cancel();
            }}
          >
            <div className="mt-4 grid gap-4">
              {error && <Notice tone="error">{error}</Notice>}
              {hasPassword ? (
                <PasswordField
                  ref={passwordRef}
                  label={d.deletePassword}
                  name="current-password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={submitting}
                />
              ) : (
                <Notice>{d.deleteNoPassword}</Notice>
              )}
              <TextField
                ref={wordRef}
                label={formatTemplate(d.deleteConfirmLabel, { word: DELETE_CONFIRM_WORD })}
                name="confirm-delete"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                value={word}
                onChange={(e) => setWord(e.target.value)}
                disabled={submitting}
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={submitting || word.trim().toUpperCase() !== DELETE_CONFIRM_WORD || (hasPassword && !password)}
                  className={dangerButton}
                >
                  {submitting ? d.deleting : d.deleteButton}
                </button>
                <button type="button" onClick={cancel} disabled={submitting} className={secondaryButton}>
                  {a.common.cancel}
                </button>
              </div>
            </div>
          </m.form>
        )}
      </AnimatePresence>
    </div>
  );
}
