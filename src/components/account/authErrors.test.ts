import { describe, expect, it } from "vitest";
import { authErrorKind, runAuth, runAuthFor } from "./authErrors";

describe("authErrorKind", () => {
  it("detects rate limiting by status or code", () => {
    expect(authErrorKind({ status: 429 })).toBe("rateLimited");
    expect(authErrorKind({ status: 400, code: "TOO_MANY_REQUESTS" })).toBe("rateLimited");
  });

  it("maps known codes", () => {
    expect(authErrorKind({ status: 403, code: "EMAIL_NOT_VERIFIED" })).toBe("notVerified");
    expect(authErrorKind({ status: 401, code: "TOKEN_EXPIRED" })).toBe("expiredToken");
    expect(authErrorKind({ status: 401, code: "INVALID_TOKEN" })).toBe("invalidToken");
    expect(authErrorKind({ status: 401, code: "USER_NOT_FOUND" })).toBe("invalidToken");
    expect(authErrorKind({ status: 400, code: "PASSWORD_TOO_SHORT" })).toBe("passwordTooShort");
    expect(authErrorKind({ status: 400, code: "PASSWORD_TOO_LONG" })).toBe("passwordTooLong");
    expect(authErrorKind({ status: 400, code: "PASSWORD_COMPROMISED" })).toBe("passwordCompromised");
    expect(authErrorKind({ status: 400, code: "INVALID_PASSWORD" })).toBe("wrongPassword");
    expect(authErrorKind({ status: 400, code: "CREDENTIAL_ACCOUNT_NOT_FOUND" })).toBe("noPassword");
    expect(authErrorKind({ status: 400, code: "NAME_TOO_LONG" })).toBe("nameTooLong");
    expect(authErrorKind({ status: 400, code: "INVALID_EMAIL" })).toBe("invalidEmail");
    expect(authErrorKind({ status: 422, code: "USER_ALREADY_EXISTS" })).toBe("alreadyExists");
    expect(authErrorKind({ status: 400, code: "INVALID_CODE" })).toBe("invalidCode");
    expect(authErrorKind({ status: 400, code: "INVALID_BACKUP_CODE" })).toBe("invalidCode");
    expect(authErrorKind({ status: 401, code: "INVALID_TWO_FACTOR_COOKIE" })).toBe("twoFactorExpired");
  });

  it("keeps sign-in failures generic", () => {
    expect(authErrorKind({ status: 401, code: "INVALID_EMAIL_OR_PASSWORD" })).toBe("other");
    expect(authErrorKind({ status: 500 })).toBe("other");
    expect(authErrorKind(null)).toBe("other");
  });
});

describe("runAuth", () => {
  it("reports success", async () => {
    expect(await runAuth(async () => ({ error: null }))).toEqual({ ok: true });
  });
  it("classifies API errors", async () => {
    expect(await runAuth(async () => ({ error: { status: 429 } }))).toEqual({ ok: false, kind: "rateLimited" });
    expect(await runAuth(async () => ({ error: { status: 401, code: "INVALID_EMAIL_OR_PASSWORD" } }))).toEqual({
      ok: false,
      kind: "other",
    });
  });
  it("treats thrown requests as network failures", async () => {
    expect(
      await runAuth(async () => {
        throw new TypeError("Failed to fetch");
      })
    ).toEqual({ ok: false, kind: "network" });
  });
});

describe("runAuthFor", () => {
  it("keeps the response body", async () => {
    expect(await runAuthFor(async () => ({ data: { totpURI: "otpauth://x" }, error: null }))).toEqual({
      ok: true,
      data: { totpURI: "otpauth://x" },
    });
  });
  it("treats a missing body as a failure", async () => {
    expect(await runAuthFor(async () => ({ data: null, error: null }))).toEqual({ ok: false, kind: "other" });
  });
  it("classifies errors the same way runAuth does", async () => {
    expect(await runAuthFor(async () => ({ data: null, error: { status: 400, code: "INVALID_PASSWORD" } }))).toEqual({
      ok: false,
      kind: "wrongPassword",
    });
    expect(
      await runAuthFor(async () => {
        throw new TypeError("Failed to fetch");
      })
    ).toEqual({ ok: false, kind: "network" });
  });
});
