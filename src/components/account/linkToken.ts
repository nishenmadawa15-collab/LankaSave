"use client";

import { useEffect, useState } from "react";

const TOKEN_MAX = 2048;

/**
 * Reads the one-time token out of a URL fragment (`#token=…`).
 *
 * Email links carry the token in the fragment rather than the query string: a
 * fragment is never sent to the server, so the token stays out of the host's
 * access log (shared hosting logs every request line) and out of Referer
 * headers. Pure, so it can be tested without a DOM.
 */
export function parseHashToken(hash: string): string | undefined {
  if (!hash.startsWith("#")) return undefined;
  const value = new URLSearchParams(hash.slice(1)).get("token");
  if (!value || value.length === 0 || value.length > TOKEN_MAX) return undefined;
  return value;
}

/** Removes the one-time token from the address bar and history once it has been read. */
export function stripTokenFromUrl(path: string) {
  try {
    window.history.replaceState(window.history.state, "", path);
  } catch {
    // ignore
  }
}

/**
 * Resolves the one-time link token for a page reached from an email link.
 *
 * `queryToken` is the fallback for a link some mail client rewrote into
 * `?token=…`; normally the token sits in the fragment, which only exists on the
 * client, so `ready` is false for the first render and the caller shows a
 * loading state until the token (or its absence) is known.
 */
export function useLinkToken(queryToken?: string): { token?: string; ready: boolean } {
  const [token, setToken] = useState(queryToken);
  const [ready, setReady] = useState(queryToken !== undefined);

  // Same pattern as LocaleProvider: the server can't see the fragment, so the
  // value is picked up once mounted rather than during render.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (ready) return;
    try {
      setToken(parseHashToken(window.location.hash));
    } catch {
      setToken(undefined);
    }
    setReady(true);
  }, [ready]);
  /* eslint-enable react-hooks/set-state-in-effect */

  return { token, ready };
}
