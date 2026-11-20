// Display-name rules, shared by sign-up and the account page's name form.
// Pure module (no React), so both the form and its test can use it.

/** Mirrors USER_NAME_MAX in src/lib/auth.ts, which rejects anything longer. */
export const NAME_MAX = 100;

export type NameCheck = { ok: true; name: string } | { ok: false; reason: "required" | "tooLong" };

/**
 * Trim a typed name and say whether it can be saved. Whitespace-only is
 * "required", not a name: the trimmed value is what gets stored, and the
 * length limit is checked after trimming so trailing spaces never tip a
 * borderline name over.
 */
export function checkName(raw: string): NameCheck {
  const name = raw.trim();
  if (!name) return { ok: false, reason: "required" };
  if (name.length > NAME_MAX) return { ok: false, reason: "tooLong" };
  return { ok: true, name };
}
