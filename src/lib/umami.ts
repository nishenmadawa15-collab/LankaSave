// Self-hosted Umami analytics: is it switched on, and which origin does it live on?
//
// Two public variables, both BUILD-TIME (NEXT_PUBLIC_*, inlined by `next build`,
// so a new build is needed to switch this on or off — unlike the Google
// sign-in pair, which is read per request):
//
//   NEXT_PUBLIC_UMAMI_SRC         https://stats.lankasave.lk/script.js
//   NEXT_PUBLIC_UMAMI_WEBSITE_ID  the id Umami shows for the website
//
// Until BOTH are set and non-blank, nothing happens at all: no <script> in the
// served HTML, no request anywhere, and the Content-Security-Policy stays as
// tight as it is today ('self' only). Setting them widens `script-src` and
// `connect-src` to exactly one extra origin — the one the script URL names, and
// nothing else — because the tracker is fetched from that host and posts its
// pageviews back to it. next.config.ts does that widening from `UMAMI.origin`;
// no domain is written down anywhere.
//
// The script URL must be absolute http(s). A relative path would need no CSP
// change, but it would also mean Umami is proxied through this app's own
// origin, which this deployment does not do — so a value we cannot derive an
// origin from switches the tracker off rather than shipping a tag the CSP will
// block.
//
// Deliberately NOT a client component and NOT next/script: a plain deferred
// <script> in <head> (src/app/rootDocument.tsx) costs zero bytes of first-load
// JS, and the budget (600 KB raw / 190 KB gzip, prose pages at 599.0 KB) has
// room for nothing else.

/** The resolved tracker settings. */
export interface UmamiTracker {
  /** Script URL, exactly as configured. */
  src: string;
  /** Value for `data-website-id`. */
  websiteId: string;
  /** Origin of `src` — the single host the CSP has to allow. */
  origin: string;
}

/** Origin of an absolute http(s) URL. Null for blank, relative or non-http input. */
export function umamiScriptOrigin(src: string | undefined): string | null {
  const value = src?.trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

/** The tracker, or null when either variable is missing/blank or the URL is unusable. */
export function resolveUmami(src: string | undefined, websiteId: string | undefined): UmamiTracker | null {
  const url = src?.trim();
  const id = websiteId?.trim();
  if (!url || !id) return null;
  const origin = umamiScriptOrigin(url);
  return origin ? { src: url, websiteId: id, origin } : null;
}

/**
 * Read once at module load. Imported by src/app/rootDocument.tsx (which renders
 * the tag) and by next.config.ts (which widens the CSP) — one source of truth,
 * so the policy can never be narrower than the tag it has to allow.
 */
export const UMAMI = resolveUmami(process.env.NEXT_PUBLIC_UMAMI_SRC, process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID);
