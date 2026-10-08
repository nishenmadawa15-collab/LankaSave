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
  | "wrongPassword"
  | "nameTooLong"
  | "invalidEmail"
  | "alreadyExists"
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
    case "INVALID_PASSWORD":
    case "PASSWORD_REQUIRED":
      return "wrongPassword";
    case "NAME_TOO_LONG":
      return "nameTooLong";
    case "INVALID_EMAIL":
      return "invalidEmail";
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "alreadyExists";
    default:
      return "other";
  }
}

export type AuthOutcome = { ok: true } | { ok: false; kind: AuthErrorKind | "network" };

/**
 * Run a Better Auth client call and classify the result. The client resolves to
 * `{ data, error }`; a request that never completes (offline) throws instead.
 */
export async function runAuth(call: () => Promise<{ error?: AuthErrorLike | null }>): Promise<AuthOutcome> {
  try {
    const result = await call();
    if (!result?.error) return { ok: true };
    const status = result.error.status;
    if (status === 0 || status === undefined) {
      if (!result.error.code) return { ok: false, kind: "network" };
    }
    return { ok: false, kind: authErrorKind(result.error) };
  } catch {
    return { ok: false, kind: "network" };
  }
}
