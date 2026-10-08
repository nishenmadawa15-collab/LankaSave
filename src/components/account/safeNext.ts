/**
 * Validate a post-sign-in redirect target taken from the URL (`?next=`).
 *
 * Only same-site relative paths are allowed: they must start with a single "/"
 * (so not "//evil.example" or "/\evil.example", which browsers treat as
 * protocol-relative), contain no backslashes, control characters or whitespace
 * tricks, and must still resolve to our own origin. Anything else falls back.
 */
export function safeNextPath(raw: string | null | undefined, fallback = "/account"): string {
  if (typeof raw !== "string") return fallback;
  if (raw.length === 0 || raw.length > 512) return fallback;
  if (!raw.startsWith("/") || raw.startsWith("//")) return fallback;
  if (raw.includes("\\")) return fallback;
  // Control characters (tabs and newlines are stripped by URL parsers, which can
  // turn "/\t/evil.example" into "//evil.example"), spaces and line separators.
  if (hasControlOrSpace(raw)) return fallback;

  const base = "https://lankasave.invalid";
  try {
    const url = new URL(raw, base);
    if (url.origin !== base) return fallback;
    const path = `${url.pathname}${url.search}${url.hash}`;
    // Dot segments can collapse into "//host" ("/..//evil.example").
    if (!path.startsWith("/") || path.startsWith("//")) return fallback;
    // Never bounce back into the auth pages themselves.
    if (/^\/(sign-in|sign-up|verify-email|forgot-password|reset-password)(\/|$|\?|#)/.test(path)) return fallback;
    return path;
  } catch {
    return fallback;
  }
}

/** C0/C1 control characters, space, and the Unicode line/paragraph separators. */
function hasControlOrSpace(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code <= 0x20 || (code >= 0x7f && code <= 0x9f) || code === 0x2028 || code === 0x2029) return true;
  }
  return false;
}
