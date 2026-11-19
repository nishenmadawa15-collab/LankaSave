// Breached-password check against the Have I Been Pwned "Pwned Passwords"
// range API. Server-only: never import this from a client component.
//
// k-anonymity: the password is SHA-1'd here and only the first five hex
// characters of that hash are sent. HIBP answers with every hash suffix
// sharing the prefix (hundreds of lines) and the match is made in memory, so
// neither the password nor its full hash ever leaves this process.
//
// ponytail: better-auth ships a `haveIBeenPwned` plugin, but it fails CLOSED
// (an HIBP outage becomes a 500 on every sign-up and password change) and sets
// no timeout. This module fails OPEN with a short timeout instead: a breached
// password is a risk, a sign-up form that stops working is an outage. Upgrade
// path if HIBP ever becomes reliable enough to depend on: swap this for the
// plugin and delete the module.

import { createHash } from "node:crypto";

const RANGE_URL = "https://api.pwnedpasswords.com/range/";
/** Short on purpose: this sits in the sign-up request's critical path. */
const TIMEOUT_MS = 2000;

/**
 * How many breaches contain the password whose SHA-1 hash ends in `suffix`,
 * read from a range response. Lines are "SUFFIX:COUNT"; `Add-Padding` mixes in
 * decoy lines with a count of 0, which fall out of this naturally.
 */
export function pwnedCount(body: string, suffix: string): number {
  const wanted = suffix.trim().toUpperCase();
  if (!wanted) return 0;
  for (const line of body.split("\n")) {
    const colon = line.indexOf(":");
    if (colon < 0) continue;
    if (line.slice(0, colon).trim().toUpperCase() !== wanted) continue;
    const count = Number.parseInt(line.slice(colon + 1).trim(), 10);
    return Number.isFinite(count) && count > 0 ? count : 0;
  }
  return 0;
}

/**
 * Whether `password` appears in the Pwned Passwords corpus.
 *
 * Returns `false` when the check could not be made (timeout, network error,
 * HTTP error). Failures are logged with the error's *name* only — never the
 * password, its hash, or the request URL (which carries the hash prefix).
 */
export async function isPasswordPwned(password: string): Promise<boolean> {
  const hash = createHash("sha1").update(password, "utf8").digest("hex").toUpperCase();
  try {
    const response = await fetch(`${RANGE_URL}${hash.slice(0, 5)}`, {
      headers: { "Add-Padding": "true", "User-Agent": "LankaSave" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      // Next.js patches fetch with a data cache; a password check must not be
      // served from, or written to, it.
      cache: "no-store",
    });
    if (!response.ok) {
      console.warn(`[auth] pwned-password check unavailable: HTTP ${response.status}`);
      return false;
    }
    return pwnedCount(await response.text(), hash.slice(5)) > 0;
  } catch (error) {
    console.warn(`[auth] pwned-password check unavailable: ${error instanceof Error ? error.name : "unknown error"}`);
    return false;
  }
}
