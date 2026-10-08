// Password rules mirrored from the server (src/lib/auth.ts: 10–128 characters),
// plus one advisory check shown in the live checklist.

export const PASSWORD_MIN = 10;
export const PASSWORD_MAX = 128;

export interface PasswordChecks {
  /** Required: at least PASSWORD_MIN characters. */
  longEnough: boolean;
  /** Required: at most PASSWORD_MAX characters. */
  notTooLong: boolean;
  /** Advisory: doesn't contain the user's name or the start of their email. */
  notPersonal: boolean;
}

export function checkPassword(password: string, personal: { email?: string; name?: string } = {}): PasswordChecks {
  const lower = password.toLowerCase();
  const pieces = [personal.email?.split("@")[0], ...(personal.name ?? "").split(/\s+/)]
    .map((p) => (p ?? "").trim().toLowerCase())
    .filter((p) => p.length >= 3);
  return {
    longEnough: password.length >= PASSWORD_MIN,
    notTooLong: password.length <= PASSWORD_MAX,
    notPersonal: password.length > 0 && !pieces.some((p) => lower.includes(p)),
  };
}

/** Whether the password meets the server's hard requirements. */
export function passwordAcceptable(password: string): boolean {
  const c = checkPassword(password);
  return c.longEnough && c.notTooLong;
}
