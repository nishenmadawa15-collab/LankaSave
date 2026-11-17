// Better Auth server instance (server-only). Mounted at /api/auth/[...all].
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { db } from "@/db";
import { authSchema } from "@/db/schema";
import { normalizeEmailLocale, passwordResetEmail, sendEmail, verificationEmail } from "@/lib/email";

const DAY = 60 * 60 * 24;
/** Both email links expire after one hour (the templates say so). */
const EMAIL_LINK_TTL = 60 * 60;
export const USER_NAME_MAX = 100;
export const SUPPORTED_LOCALES = ["en", "si", "ta"] as const;

const isProduction = process.env.NODE_ENV === "production";

/** Public site origin, e.g. https://lankasave.lk (BETTER_AUTH_URL). */
export function appOrigin(): string {
  const raw = process.env.BETTER_AUTH_URL;
  if (!raw) return "http://localhost:3000";
  try {
    return new URL(raw).origin;
  } catch {
    return "http://localhost:3000";
  }
}

/**
 * Link to a page of this site carrying a single one-time token.
 *
 * The token rides in the URL *fragment*, never the query string: a fragment is
 * never sent to the server, so the token stays out of the host's access log
 * (shared hosting records every request line) and out of Referer headers. The
 * pages still accept `?token=` as a fallback, for mail clients that rewrite
 * links. See src/components/account/linkToken.ts.
 */
function pageLink(path: "/verify-email" | "/reset-password", token: string): string {
  const url = new URL(path, appOrigin());
  url.hash = new URLSearchParams({ token }).toString();
  return url.toString();
}

/**
 * Email delivery is fire-and-forget: awaiting SMTP inside a request would make
 * "request password reset" measurably slower for registered addresses (a user
 * enumeration oracle), and an SMTP outage shouldn't fail sign-up. Failures are
 * logged without the link/token.
 */
function deliver(to: string, message: { subject: string; text: string; html: string }, kind: string) {
  sendEmail({ to, ...message }).catch((error: unknown) => {
    console.error(`[auth] failed to send ${kind} email:`, error instanceof Error ? error.message : error);
  });
}

// Minimal Standard Schema validator for the `locale` additional field.
const localeValidator = {
  "~standard": {
    version: 1 as const,
    vendor: "lankasave",
    validate(value: unknown) {
      if (value === null || value === undefined) return { value };
      if (typeof value === "string" && (SUPPORTED_LOCALES as readonly string[]).includes(value)) return { value };
      return { issues: [{ message: "locale must be one of en, si, ta" }] };
    },
  },
};

const trustedProxies = (process.env.TRUSTED_PROXIES ?? "")
  .split(",")
  .map((entry) => entry.trim())
  .filter(Boolean);

export const auth = betterAuth({
  appName: "LankaSave",
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  basePath: "/api/auth",
  trustedOrigins: [appOrigin()],
  database: drizzleAdapter(db, { provider: "mysql", schema: authSchema }),

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 10,
    maxPasswordLength: 128,
    autoSignIn: false,
    resetPasswordTokenExpiresIn: EMAIL_LINK_TTL,
    revokeSessionsOnPasswordReset: true,
    async sendResetPassword({ user, token }) {
      const locale = normalizeEmailLocale((user as { locale?: unknown }).locale);
      const url = pageLink("/reset-password", token);
      deliver(user.email, passwordResetEmail({ name: user.name, url, locale }), "password-reset");
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: false,
    // The verification token is the one token that still travels in a query
    // string (better-auth's /verify-email is GET-only), so it reaches the
    // host's access log. Minting a session from it would turn a log read into
    // account takeover; verifying only sets emailVerified, and the user signs
    // in once afterwards.
    autoSignInAfterVerification: false,
    expiresIn: EMAIL_LINK_TTL,
    async sendVerificationEmail({ user, token }) {
      const locale = normalizeEmailLocale((user as { locale?: unknown }).locale);
      const url = pageLink("/verify-email", token);
      deliver(user.email, verificationEmail({ name: user.name, url, locale }), "verification");
    },
  },

  user: {
    additionalFields: {
      locale: {
        type: "string",
        required: false,
        input: true,
        validator: { input: localeValidator },
      },
    },
    deleteUser: { enabled: true },
    changeEmail: { enabled: false },
  },

  session: {
    // Short for a site holding financial plans: session tokens are stored
    // unhashed, so a leaked database dump is an impersonation kit for exactly
    // this long. Rolls forward a day at a time while someone keeps using it.
    expiresIn: 7 * DAY,
    updateAge: DAY,
  },

  rateLimit: {
    enabled: true,
    // Stored in MySQL: Passenger restarts/idles the Node process, which would
    // wipe an in-memory store.
    storage: "database",
    window: 60,
    max: 100,
    // Per client IP. Kept moderate because many Sri Lankan mobile users share
    // carrier-NAT addresses.
    customRules: {
      "/sign-in/email": { window: 300, max: 10 },
      "/sign-up/email": { window: 3600, max: 10 },
      "/request-password-reset": { window: 3600, max: 5 },
      "/send-verification-email": { window: 3600, max: 5 },
      "/reset-password": { window: 600, max: 10 },
      "/change-password": { window: 600, max: 10 },
      "/delete-user": { window: 600, max: 10 },
      "/verify-email": { window: 600, max: 20 },
    },
  },

  advanced: {
    useSecureCookies: isProduction,
    defaultCookieAttributes: { httpOnly: true, sameSite: "lax", secure: isProduction },
    ipAddress: {
      ipAddressHeaders: ["x-forwarded-for"],
      ...(trustedProxies.length > 0 ? { trustedProxies } : {}),
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const body = (ctx.body ?? {}) as Record<string, unknown>;
      // Account deletion must always re-enter the password (Better Auth would
      // otherwise accept a "fresh" session alone).
      if (ctx.path === "/delete-user") {
        if (typeof body.password !== "string" || body.password.length === 0) {
          throw new APIError("BAD_REQUEST", { message: "Password is required", code: "PASSWORD_REQUIRED" });
        }
        if (body.token !== undefined) {
          throw new APIError("BAD_REQUEST", { message: "Unsupported", code: "UNSUPPORTED" });
        }
      }
      if (typeof body.email === "string" && body.email.length > 254) {
        throw new APIError("BAD_REQUEST", { message: "Email is too long", code: "INVALID_EMAIL" });
      }
      if ((ctx.path === "/sign-up/email" || ctx.path === "/update-user") && typeof body.name === "string") {
        if (body.name.length > USER_NAME_MAX) {
          throw new APIError("BAD_REQUEST", { message: "Name is too long", code: "NAME_TOO_LONG" });
        }
      }
    }),
  },
});

export type Session = typeof auth.$Infer.Session;
