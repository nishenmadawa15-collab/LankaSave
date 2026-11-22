// Better Auth server instance (server-only). Mounted at /api/auth/[...all].
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware, getSessionFromCtx } from "better-auth/api";
import { twoFactor } from "better-auth/plugins/two-factor";
import { db } from "@/db";
import { authSchema } from "@/db/schema";
import { googleConfigured } from "@/components/account/googleSignIn";
import { normalizeEmailLocale, passwordResetEmail, sendEmail, verificationEmail } from "@/lib/email";
import { isPasswordPwned } from "@/lib/hibp";

const DAY = 60 * 60 * 24;
/** Both email links expire after one hour (the templates say so). */
const EMAIL_LINK_TTL = 60 * 60;
const PASSWORD_MIN = 10;
const PASSWORD_MAX = 128;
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

/**
 * Read once at module load, like every other setting here. Unset (the state
 * today — there is no domain and no OAuth client yet) means no provider is
 * registered at all, so /sign-in/social and /callback/google answer 404 and
 * nothing in the UI offers Google.
 */
const GOOGLE_ENABLED = googleConfigured();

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
    minPasswordLength: PASSWORD_MIN,
    maxPasswordLength: PASSWORD_MAX,
    autoSignIn: false,
    resetPasswordTokenExpiresIn: EMAIL_LINK_TTL,
    revokeSessionsOnPasswordReset: true,
    async sendResetPassword({ user, token }) {
      const locale = normalizeEmailLocale((user as { locale?: unknown }).locale);
      const url = pageLink("/reset-password", token);
      deliver(user.email, passwordResetEmail({ name: user.name, url, locale }), "password-reset");
    },
  },

  // A whole object or an empty one, never `{ google: undefined }`: Better Auth
  // walks the keys it is given, so a key that is present but undefined would
  // register a provider with no credentials.
  socialProviders: GOOGLE_ENABLED
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID!,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          // Google's display names are not length-checked by anyone upstream and
          // `user.name` is varchar(255); cap it where every other name is capped.
          mapProfileToUser: (profile: { name?: string }) => ({
            name: (profile.name ?? "").slice(0, USER_NAME_MAX),
          }),
        },
      }
    : {},

  account: {
    // ACCOUNT LINKING — the decision, deliberately Better Auth's own defaults,
    // written out so a future change of upstream default cannot move it quietly.
    //
    // A Google sign-in is attached to an existing LankaSave user only when BOTH
    // sides' addresses are verified: Google's id token must say
    // `email_verified: true` (trustedProviders stays empty, so "it's Google"
    // alone never counts) and our own `user.email_verified` must be true, which
    // for this site means the person already clicked a link in that mailbox.
    // Addresses must match exactly (allowDifferentEmails stays false).
    //
    // THE RISK: this trusts one claim in the id token. If Google ever returned
    // `email_verified: true` for an address the account holder does not control
    // — or if a future provider added here does — then whoever registered that
    // address at the provider would be linked into the existing password
    // account, i.e. account takeover without the password. The counterweight is
    // that nothing links into an unverified local account, so a stranger cannot
    // pre-register someone's address here and wait. If that trust ever looks
    // misplaced, set `enabled: false`: Google sign-in then only ever creates its
    // own user, and a clash answers "account not linked" (the sign-in page has
    // a message for it) instead of merging.
    accountLinking: {
      enabled: true,
      trustedProviders: [],
      requireLocalEmailVerified: true,
      allowDifferentEmails: false,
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

  plugins: [
    // TOTP second factor, plus single-use backup codes.
    //
    // No email/SMS OTP factor is configured: a code sent to the same mailbox
    // that can reset the password is not a second factor. Enrolment is left on
    // the plugin's default, unverified until the user types a working code, so
    // a mis-scanned secret can never lock someone out of their own account.
    // Nothing sends `trustDevice`, so every sign-in asks for a code.
    twoFactor({ issuer: "LankaSave" }),
  ],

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
    // Better Auth's default freshAge (1 day) would make /list-sessions fail
    // with SESSION_NOT_FRESH for six days out of seven, i.e. the device list
    // would be broken for anyone who hasn't just signed in. Freshness is the
    // wrong control here: /list-sessions only reads back data the session
    // cookie already proves ownership of, and every destructive path is
    // guarded directly — revoke checks the session belongs to the caller, and
    // change-password, delete-user, 2FA enable/disable all re-enter the
    // password. The one exception, once Google sign-in is switched on, is
    // deleting a Google-only account: there is no password to re-enter, so that
    // single path rests on the session cookie — see the /delete-user hook below.
    // /unlink-account also asked for freshness; nothing in this UI calls it.
    freshAge: 0,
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
      "/revoke-session": { window: 600, max: 30 },
      "/revoke-other-sessions": { window: 600, max: 10 },
      // No rule for /two-factor/*: the plugin registers its own (3 requests
      // per 10 seconds per IP across all of its paths), and a customRule here
      // would replace it rather than add to it. Code guessing is additionally
      // capped at 5 tries per sign-in challenge and 10 consecutive failures
      // per account, after which the plugin locks it for 15 minutes.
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
          // ...unless there is no password to re-enter. A Google-only account
          // has no credential row, so demanding one would make the account
          // impossible to delete, and Better Auth's own /set-password is
          // server-only. Such a deletion rests on the session cookie plus
          // typing DELETE in the form.
          //
          // ponytail: with GOOGLE_ENABLED off every account has a password, so
          // the lookup is skipped entirely and this path behaves exactly as it
          // did before. Ceiling: for a credential-less account a stolen session
          // can delete the account (the export is the user's only copy).
          // Upgrade path: Better Auth's deleteUser.sendDeleteAccountVerification
          // — mail a one-time link and finish at /delete-user/callback — which
          // needs an email template in all three locales.
          let passwordRequired = true;
          if (GOOGLE_ENABLED) {
            // No session is not "no password": the endpoint is about to answer
            // 401, so leave the requirement standing rather than skipping it.
            const session = await getSessionFromCtx(ctx);
            const credential = session
              ? await ctx.context.internalAdapter.findCredentialAccount(session.user.id)
              : null;
            passwordRequired = !session || Boolean(credential?.password);
          }
          if (passwordRequired) {
            throw new APIError("BAD_REQUEST", { message: "Password is required", code: "PASSWORD_REQUIRED" });
          }
        }
        if (body.token !== undefined) {
          throw new APIError("BAD_REQUEST", { message: "Unsupported", code: "UNSUPPORTED" });
        }
      }
      // freshAge is 0 below, which makes Better Auth's sensitiveSessionMiddleware
      // a no-op, and these two endpoints carry no password of their own. So
      // without this they rest on the session cookie alone — and signing every
      // other device out is exactly what someone holding a stolen cookie does
      // to keep the account and lock the owner out of it. Same shape as
      // /delete-user above, including the credential-less exception.
      if (ctx.path === "/revoke-other-sessions" || ctx.path === "/revoke-sessions") {
        const session = await getSessionFromCtx(ctx);
        // No session is not "no password": the endpoint is about to answer 401.
        if (session) {
          const credential = await ctx.context.internalAdapter.findCredentialAccount(session.user.id);
          if (credential?.password) {
            const password = typeof body.password === "string" ? body.password : "";
            if (!password) {
              throw new APIError("BAD_REQUEST", { message: "Password is required", code: "PASSWORD_REQUIRED" });
            }
            const ok = await ctx.context.password.verify({ hash: credential.password, password });
            if (!ok) {
              throw new APIError("BAD_REQUEST", { message: "Invalid password", code: "INVALID_PASSWORD" });
            }
          }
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
      // Refuse a password that already appears in a public breach corpus, on
      // every path that sets one. Only the first five characters of its SHA-1
      // hash leave the server, and the check fails open — see src/lib/hibp.ts.
      const newPassword =
        ctx.path === "/sign-up/email"
          ? body.password
          : ctx.path === "/change-password" || ctx.path === "/reset-password"
            ? body.newPassword
            : undefined;
      if (
        typeof newPassword === "string" &&
        // Not in the test suite: it signs up real users, and one of its fixture
        // passwords turned out to be in the corpus (22 breaches), which failed
        // the run — a suite that needs api.pwnedpasswords.com to be up and
        // honest about a particular phrase is a suite that breaks on its own.
        // hibp.ts itself is covered offline; this wiring is checked by hand,
        // docs/DEPLOY.md Part H.6 (`Password123!` must be refused).
        process.env.NODE_ENV !== "test" &&
        // Outside these bounds Better Auth rejects it anyway; don't spend a
        // network round trip to say so twice.
        newPassword.length >= PASSWORD_MIN &&
        newPassword.length <= PASSWORD_MAX &&
        (await isPasswordPwned(newPassword))
      ) {
        throw new APIError("BAD_REQUEST", {
          message: "This password has appeared in a known data breach",
          code: "PASSWORD_COMPROMISED",
        });
      }
    }),
    // Turning the second factor on or off must not leave sessions standing that
    // predate the change: Better Auth rotates only the caller's own, so every
    // other device would keep a session minted before the factor existed and
    // would never be asked for a code. Turning on two-step verification because
    // someone may be in the account is precisely when that matters. This mirrors
    // revokeSessionsOnPasswordReset above, which Better Auth does do.
    //
    // Server-side rather than a client call to /revoke-other-sessions, because
    // that endpoint now requires the password (see the before hook) which this
    // flow does not have in hand, and because it should hold for any client.
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/two-factor/verify-totp" && ctx.path !== "/two-factor/disable") return;
      // verify-totp mints a fresh session for this device before this runs, so
      // newSession is the one to keep; disable rotates it the same way.
      const current = ctx.context.newSession ?? (await getSessionFromCtx(ctx));
      if (!current) return;
      const keep = current.session.token;
      const others = (await ctx.context.internalAdapter.listSessions(current.user.id))
        .map((session) => session.token)
        .filter((token) => token !== keep);
      // deleteSessions takes ONE argument, the tokens to remove.
      if (others.length > 0) await ctx.context.internalAdapter.deleteSessions(others);
    }),
  },
});

export type Session = typeof auth.$Infer.Session;
