"use client";

// "Continue with Google", plus the divider that separates it from the email
// form. Rendered only when the server says both Google credentials are set
// (see googleSignIn.ts), so with them unset this component never mounts.
//
// Named GoogleButton, not GoogleSignIn: a case-insensitive filesystem cannot
// hold that file name alongside googleSignIn.ts.
//
// Both sign-in and sign-up use the same button: Better Auth's /sign-in/social
// signs an existing user in and creates one otherwise, so there is nothing to
// choose between. Account linking is settled server-side — see the
// `accountLinking` comment in src/lib/auth.ts.

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { runAuth } from "./authErrors";
import { Notice, Spinner, secondaryButton } from "./ui";

/** The official Google "G", as required by their branding terms. */
function GoogleMark() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true" className="h-5 w-5 shrink-0">
      <path
        fill="#4285F4"
        d="M17.64 9.2045c0-.6381-.0573-1.2518-.1636-1.8409H9v3.4814h4.8436c-.2086 1.125-.8427 2.0782-1.7959 2.7164v2.2581h2.9087c1.7018-1.5668 2.6836-3.874 2.6836-6.615z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.4673-.806 5.9564-2.1805l-2.9087-2.2581c-.8059.54-1.8368.8591-3.0477.8591-2.344 0-4.3282-1.5831-5.0359-3.7104H.9574v2.3318C2.4382 15.9832 5.4818 18 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.9641 10.71c-.18-.54-.2823-1.1168-.2823-1.71s.1023-1.17.2823-1.71V4.9582H.9574C.3477 6.1732 0 7.5477 0 9s.3477 2.8268.9574 4.0418L3.9641 10.71z"
      />
      <path
        fill="#EA4335"
        d="M9 3.5795c1.3214 0 2.5077.4541 3.4405 1.346l2.5813-2.5814C13.4632.8918 11.426 0 9 0 5.4818 0 2.4382 2.0168.9574 4.9582L3.9641 7.29C4.6718 5.1627 6.656 3.5795 9 3.5795z"
      />
    </svg>
  );
}

/**
 * `next` is an already-validated same-site path (safeNextPath). Google sends the
 * visitor back to /api/auth/callback/google, which then redirects here; a failed
 * callback lands on /sign-in with `?error=<code>` appended, which SignInForm
 * turns into a message instead of Better Auth's bare error page.
 */
export default function GoogleButton({ next }: { next: string }) {
  const dict = useDictionary();
  const g = dict.account.common.google;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    if (busy) return;
    setBusy(true);
    setError(null);
    const errorCallbackURL = next === "/" ? "/sign-in" : `/sign-in?next=${encodeURIComponent(next)}`;
    const outcome = await runAuth(() =>
      authClient.signIn.social({ provider: "google", callbackURL: next, errorCallbackURL })
    );
    // On success the client is already navigating to Google: stay disabled so a
    // second tap cannot start another round trip.
    if (outcome.ok) return;
    setBusy(false);
    setError(outcome.kind === "network" ? dict.account.common.errors.network : g.failed);
  }

  return (
    <div className="grid gap-5">
      {error && <Notice tone="error">{error}</Notice>}
      <button
        type="button"
        onClick={start}
        disabled={busy}
        aria-busy={busy || undefined}
        // secondaryButton is already min-h-11 (44px); no height override, so
        // nothing here depends on which min-h utility CSS emits last.
        className={`${secondaryButton} w-full`}
      >
        {busy ? <Spinner /> : <GoogleMark />}
        {busy ? g.connecting : g.continue}
      </button>
      {/* Decorative: the button's own label already says what it does. */}
      <div aria-hidden="true" className="flex items-center gap-3 text-xs font-semibold uppercase text-ink-muted">
        <span className="h-px flex-1 bg-border-soft" />
        {g.divider}
        <span className="h-px flex-1 bg-border-soft" />
      </div>
    </div>
  );
}
