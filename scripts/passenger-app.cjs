// cPanel "Setup Node.js App" (Phusion Passenger) startup file.
// Copied into the hosting bundle as `app.js` by scripts/package-standalone.mjs.
//
// Why a wrapper instead of pointing Passenger at server.js directly:
// CloudLinux's Node.js selector (used by most cPanel hosts) keeps the app's
// npm packages in its own virtual environment and puts a `node_modules`
// SYMLINK in the application root — it complains about, or replaces, a real
// `node_modules` folder there. The Next.js standalone server ships its own
// traced `node_modules`, so it lives one level down in `server/` and this file
// just starts it (Node resolves `server/node_modules` from `server/server.js`,
// and server.js switches the working directory to `server/` itself).
//
// Passenger takes over the server's first `listen()` call, so PORT/HOSTNAME are
// ignored under Passenger. When run by hand (`node app.js`), server.js uses
// PORT (default 3000) and HOSTNAME (default 0.0.0.0) — set HOSTNAME=127.0.0.1
// to keep a manual test server private.
//
// It is also where the panel's environment variables are checked. The checks
// live here rather than in the app modules because `next build` imports those
// modules with NODE_ENV=production, so a process.exit() inside one would kill
// the build as well as a misconfigured server. This file only ever runs on the
// host, once, at boot — which is exactly when a missing variable should stop
// the app instead of producing a site that looks fine and silently cannot send
// mail or sign anyone in.
//
// ponytail: only the variables whose absence fails *silently* are checked.
// DATABASE_URL throws on first query and BETTER_AUTH_SECRET throws inside
// better-auth, so both already announce themselves.
"use strict";
/* eslint-disable @typescript-eslint/no-require-imports -- plain CommonJS, like server.js */

function checkEnvironment() {
  const problems = [];

  // Sending mail is fire-and-forget (so SMTP latency cannot be used to probe
  // which addresses exist), so a bad transport is invisible: sign-up returns
  // 200, no mail arrives, and requireEmailVerification locks everyone out.
  for (const name of ["SMTP_HOST", "EMAIL_FROM"]) {
    if (!process.env[name]) problems.push(`${name} is not set — no verification or reset email can be sent.`);
  }

  // The same invisible failure one step in. src/lib/email.ts builds the
  // transport as `auth: user ? { user, pass } : undefined`, so a set
  // SMTP_USER with an unset SMTP_PASSWORD authenticates with `pass:
  // undefined` and the server rejects it. Checked as a pair rather than
  // separately, because a relay that needs no credentials at all is a valid
  // configuration and should still start.
  if (process.env.SMTP_USER && !process.env.SMTP_PASSWORD) {
    problems.push(
      "SMTP_USER is set but SMTP_PASSWORD is not — SMTP authentication will fail and no email will be sent.",
    );
  }

  // appOrigin() falls back to http://localhost:3000, which would put localhost
  // links in every email and make the plans API reject every write with 403.
  let origin = null;
  try {
    origin = process.env.BETTER_AUTH_URL ? new URL(process.env.BETTER_AUTH_URL).origin : null;
  } catch {
    origin = null;
  }
  if (!origin || !origin.startsWith("https://")) {
    problems.push(`BETTER_AUTH_URL must be the site's https origin (got ${process.env.BETTER_AUTH_URL || "unset"}).`);
  }

  // The one that fails most silently of all. nginx APPENDS the real client to
  // whatever X-Forwarded-For the visitor sent, so with no trusted-proxy list
  // better-auth sees two entries, cannot tell which is real, and returns no
  // address at all (@better-auth/core getIPFromHeader: `if
  // (forwardedIps.length !== 1) return null`). Every /api/auth/* request then
  // shares ONE bucket, so about ten spoofed sign-in attempts lock out the whole
  // site for five minutes. And if a future proxy passes the header through
  // unmodified instead of appending, the single value is trusted as-is and an
  // attacker rotates it to get a fresh bucket per request, which bypasses every
  // auth rate limit rather than collapsing it. Both ends of that are bad and
  // neither logs an error, so refuse to start. DEPLOY.md Part F.5 has the value
  // for this host and Part H test 3 verifies it.
  if (!process.env.TRUSTED_PROXIES) {
    problems.push(
      "TRUSTED_PROXIES is not set — auth rate limiting cannot resolve a client IP, so sign-in, password-reset and verification limits are either shared site-wide (one spoofed header locks out every visitor) or bypassable. On this host the value is 127.0.0.1,::1 — see DEPLOY.md Part F.5."
    );
  }

  if (problems.length > 0) {
    console.error(`FATAL: refusing to start.\n  - ${problems.join("\n  - ")}`);
    process.exit(1);
  }
}

checkEnvironment();

require(require("node:path").join(__dirname, "server", "server.js"));
