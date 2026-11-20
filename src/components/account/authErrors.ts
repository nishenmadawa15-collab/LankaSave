// Classify Better Auth client errors ({ status, code, message }) into the few
// cases the UI distinguishes. Everything else gets one generic message, so the
// screens never reveal whether an email address is registered.

export interface AuthErrorLike {
  status?: number;
  code?: string;
  message?: string;
}

export type AuthErrorKind =
  | "rateLimited"
  | "notVerified"
  | "invalidToken"
  | "expiredToken"
  | "passwordTooShort"
  | "passwordTooLong"
  | "passwordCompromised"
  | "wrongPassword"
  /** The account has no password at all (signed up through Google). */
  | "noPassword"
  | "nameTooLong"
  | "invalidEmail"
  | "alreadyExists"
  /** A TOTP or backup code that didn't check out. */
  | "invalidCode"
  /** The half-finished sign-in's two-factor cookie is gone or tampered with. */
  | "twoFactorExpired"
  | "other";

export function authErrorKind(error: AuthErrorLike | null | undefined): AuthErrorKind {
  if (!error) return "other";
  if (error.status === 429 || error.code === "TOO_MANY_REQUESTS") return "rateLimited";
  switch (error.code) {
    case "EMAIL_NOT_VERIFIED":
      return "notVerified";
    case "TOKEN_EXPIRED":
      return "expiredToken";
    case "INVALID_TOKEN":
    case "USER_NOT_FOUND":
      return "invalidToken";
    case "PASSWORD_TOO_SHORT":
      return "passwordTooShort";
    case "PASSWORD_TOO_LONG":
      return "passwordTooLong";
    case "PASSWORD_COMPROMISED":
      return "passwordCompromised";
    case "INVALID_PASSWORD":
    case "PASSWORD_REQUIRED":
      return "wrongPassword";
    case "CREDENTIAL_ACCOUNT_NOT_FOUND":
      return "noPassword";
    case "NAME_TOO_LONG":
      return "nameTooLong";
    case "INVALID_EMAIL":
      return "invalidEmail";
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "alreadyExists";
    case "INVALID_CODE":
    case "INVALID_BACKUP_CODE":
      return "invalidCode";
    case "INVALID_TWO_FACTOR_COOKIE":
      return "twoFactorExpired";
    default:
      return "other";
  }
}

export type AuthOutcome = { ok: true } | { ok: false; kind: AuthErrorKind | "network" };
export type AuthResult<T> = { ok: true; data: T } | { ok: false; kind: AuthErrorKind | "network" };

/** Shared by runAuth and runAuthFor: an unreachable server has no code to read. */
function kindOf(error: AuthErrorLike | null | undefined): AuthErrorKind | "network" {
  if (error && (error.status === 0 || error.status === undefined) && !error.code) return "network";
  return authErrorKind(error);
}

/**
 * Run a Better Auth client call and classify the result. The client resolves to
 * `{ data, error }`; a request that never completes (offline) throws instead.
 */
export async function runAuth(call: () => Promise<{ error?: AuthErrorLike | null }>): Promise<AuthOutcome> {
  try {
    const result = await call();
    if (!result?.error) return { ok: true };
    return { ok: false, kind: kindOf(result.error) };
  } catch {
    return { ok: false, kind: "network" };
  }
}

/**
 * Like runAuth, but for the calls whose response body is needed — enabling a
 * second factor returns the setup URI and the backup codes, and a missing body
 * is as much a failure as an error.
 */
export async function runAuthFor<T>(
  call: () => Promise<{ data?: T | null; error?: AuthErrorLike | null }>
): Promise<AuthResult<T>> {
  try {
    const result = await call();
    if (result?.error || result?.data == null) return { ok: false, kind: kindOf(result?.error) };
    return { ok: true, data: result.data };
  } catch {
    return { ok: false, kind: "network" };
  }
}
