# LankaSave — launch plan

Goal: take LankaSave from the current Netlify preview to a published site on a
**Lanka hosting Node.js plan with MySQL**, with user accounts and saved plans.
The domain and hosting plan are bought at the end (Phase 3).

## Architecture

| Layer | Choice | Why |
|---|---|---|
| App | Next.js 16 (App Router), `output: "standalone"` | Runs as one Node.js process — what cPanel "Setup Node.js App" (Passenger) expects |
| Database | MySQL 8 (MariaDB 10.6+ compatible SQL) | What Lanka hosting Node.js plans provide |
| DB access | Drizzle ORM + `mysql2` | Pure JavaScript (no native engine binaries that shared hosting can't run); SQL migrations can be imported through phpMyAdmin if needed |
| Auth | Better Auth (email + password now, Google later) | Email verification, password reset, sessions in DB, built-in rate limiting; Google and 2FA are plug-ins later |
| Email | Nodemailer over the hosting's SMTP | Verification and reset emails; dev prints emails to the console |
| Build | GitHub Actions on Linux → deployable zip | Shared hosting often can't run `next build` (memory limits); building on Windows bundles the wrong `sharp` binary |

Local development: MySQL 8.4 in Docker (`lankasave-mysql`, port 3307), settings in
`.env.local` (git-ignored). Netlify stays as a public **preview** until launch; on
Netlify there is no database, so account features are switched off there via
`NEXT_PUBLIC_ACCOUNTS_ENABLED`.

## Phases

1. **Build (now, parallel agents)** — see workstreams below.
2. **Integrate & QA** — merge workstreams, end-to-end tests of sign-up → verify →
   save plan → reopen → delete account, in en/si/ta, light/dark, phone/desktop;
   security review; production build.
3. **Buy & deploy** — buy a Node.js hosting plan (Node 20+ or 22, MySQL, SSL,
   email/SMTP, SSH or terminal access preferred) and the domain; create the
   MySQL database and user in cPanel; set environment variables; upload the
   build; run migrations; point DNS; enable HTTPS; send a real test email.
4. **Launch checklist** — see bottom.

## Workstreams (Phase 1) and file ownership

Agents work in the same working tree at the same time. **Only touch files you
own.** Need a change in someone else's file? Write it in your final report instead.
Never run `npm install` (dependencies are already installed — ask in the report if
something is missing), never commit, never run `next build` while others work
(it shares `.next`); use `npx tsc --noEmit -p .`, `npx eslint`, `npx vitest run`.

### A. Hosting & deployment
Owns: `next.config.ts`, `.github/workflows/**`, `scripts/**`, `app.js` (Passenger
entry, if used), `.env.example`, `docs/DEPLOY.md`, `src/app/api/health/**`.

### B. Database & auth backend
Owns: `drizzle.config.ts`, `drizzle/**` (generated migrations), `src/db/**`,
`src/lib/auth.ts`, `src/lib/auth-client.ts`, `src/lib/email.ts`,
`src/lib/planSchema.ts`, `src/app/api/auth/**`, `src/app/api/plans/**`,
`src/app/api/account/**`, tests for these (`*.test.ts` next to them).

### C. Account UI
Owns: `src/app/(app)/account/**`, `src/app/(app)/(auth)/**` (sign-in, sign-up, verify,
forgot/reset password pages), `src/components/account/**`,
`src/components/SiteHeader.tsx`, `src/components/calculator/CalculatorWizard.tsx`,
`src/lib/i18n/dictionary.ts` (all new UI strings, en/si/ta).

### D. Publishing polish (SEO, legal, PWA)
Owns: `src/app/rootDocument.tsx` and the two root layouts
(`src/app/[locale]/layout.tsx`, `src/app/(app)/layout.tsx`),
`src/app/sitemap.ts`, `src/app/robots.ts`,
`src/app/manifest.ts`, `src/app/opengraph-image.tsx`,
`src/app/global-not-found.tsx`, `src/app/[locale]/privacy/**`,
`src/app/[locale]/terms/**`, `src/components/SiteFooter.tsx`,
`src/lib/legalContent.ts` (its own en/si/ta strings — not dictionary.ts),
`public/` icons.

## Contracts between workstreams

### Environment variables (`.env.example`, owned by A; read by B)
```
DATABASE_URL=mysql://USER:PASSWORD@HOST:3306/DBNAME
BETTER_AUTH_SECRET=            # 32+ random bytes, base64url
BETTER_AUTH_URL=https://lankasave.lk   # public site origin
NEXT_PUBLIC_ACCOUNTS_ENABLED=true      # "false" on the Netlify preview
EMAIL_TRANSPORT=smtp                   # "console" in development
SMTP_HOST= SMTP_PORT=465 SMTP_USER= SMTP_PASSWORD=
EMAIL_FROM="LankaSave <hello@lankasave.lk>"
```

### Auth (owned by B, used by C)
- Server: `src/lib/auth.ts` exports `auth` (Better Auth, Drizzle MySQL adapter).
  Mounted at `src/app/api/auth/[...all]/route.ts`.
- Email + password; **email verification required** before sign-in; password
  reset by email; minimum password length 10; Better Auth rate limiting on
  (strict on sign-in, sign-up and reset); sessions stored in DB, 30-day expiry,
  httpOnly secure SameSite=Lax cookies.
- Client: `src/lib/auth-client.ts` exports `authClient` (from `better-auth/react`)
  with `signIn.email`, `signUp.email`, `signOut`, `useSession`,
  `requestPasswordReset`, `resetPassword`, `sendVerificationEmail`,
  `changePassword`, `deleteUser`. Email links point to `/verify-email` and
  `/reset-password` pages (built by C).
- Emails sent in the user's language when known (`locale` passed through), with
  plain-text fallback.

### Saved plans API (owned by B, used by C)
Plan inputs are the calculator's `FormState` (all string fields, see
`CalculatorWizard.tsx`). `src/lib/planSchema.ts` exports the shared type
`PlanInputs`, `parsePlanInputs(unknown): PlanInputs | null` (strict allow-list,
max lengths, enum checks — same rules as `sanitizeDraftForm`) and limits
`PLAN_NAME_MAX = 80`, `PLANS_PER_USER_MAX = 50`.

All routes: JSON, require a signed-in session (401 otherwise), only ever touch the
caller's own rows (404 for others' ids — never 403, to avoid leaking existence),
reject cross-origin writes (Origin must match `BETTER_AUTH_URL`), and return
`{ error: "code" }` on failure.

| Method & path | Body | Response |
|---|---|---|
| `GET /api/plans` | — | `{ plans: PlanSummary[] }` newest first |
| `POST /api/plans` | `{ name, inputs }` | `201 { plan: Plan }` (`409 {error:"limit"}` at 50) |
| `GET /api/plans/:id` | — | `{ plan: Plan }` |
| `PATCH /api/plans/:id` | `{ name?, inputs? }` | `{ plan: Plan }` |
| `DELETE /api/plans/:id` | — | `204` |
| `GET /api/account/export` | — | JSON download of the user's profile + plans |

`PlanSummary = { id, name, createdAt, updatedAt, targetAmount, months, monthlyContribution }`,
`Plan = PlanSummary & { inputs: PlanInputs }`. Ids are random (UUID), timestamps ISO strings.

Account deletion uses Better Auth `deleteUser` (with password re-entry) and must
cascade to saved plans (FK `ON DELETE CASCADE`).

### Opening a saved plan in the calculator (C)
Account page stores the plan inputs in `sessionStorage["lankasave.openPlan.v1"]`
and navigates to `/#calculator`; the calculator reads it once on mount (validated
with `parsePlanInputs`), shows a "Loaded your saved plan" notice, then clears it.

### First-load JS budget (everyone)
`npm run measure` reads the built HTML and sums the `/_next/static/*.js` each
prerendered route pulls in: **602 KB raw / 190 KB gzip**, exit 1 over either.
Raw counts as much as gzip, because parsing is the slower half on a cheap
Android. The legal and trust pages sit at 186.0 KB gzip / 600.1 KB raw, under
the line with almost nothing spare.

Raw was 600 until the financial disclaimer was added, and what tipped it is
worth recording because it is not what this budget was built to catch. Adding
one `<Link>` to `SiteFooter` cost about 0.3 KB raw on **every** page — the
footer is on all of them — which moved the calculators from 596.3 to 596.6 and
the DocumentView pages from 599.8 to 600.1. So an earlier version of this
paragraph was wrong to say that only a new client component or a new dependency
moves this number: a single footer link does too, site-wide. Prose really does
not, and that part stands — guide text travels in the RSC payload inside the
HTML, not in a JS chunk.

The ceiling was raised by 2 KB rather than 10. A generous budget hides the
regression this gate exists to catch, and 1.9 KB of headroom is enough for a
few more links without being enough to hide a component.

The auth and account pages are allowed 15 KB gzip / 50 KB raw more, because
every page that talks to `/api/auth` carries the Better Auth client and there is
no honest way to drop it. They are noindex and only exist when accounts are on.
`scripts/measure-first-load.mjs` sets that allowance out where it defines it.

## Launch checklist (Phase 4)
- [ ] Domain bought, DNS pointed, HTTPS certificate active, HTTP → HTTPS redirect
- [ ] Production env vars set in the hosting panel; secrets not in git
- [ ] Migrations applied to production MySQL; daily DB backup enabled
- [ ] Real verification and reset emails delivered (check spam; SPF/DKIM/DMARC set)
- [ ] Sign-up → verify → sign-in → save → reopen → rename → delete plan → export → delete account, on a phone and a desktop
- [ ] Security headers present; no console errors; no mixed content
- [ ] Privacy policy and terms reviewed by a person qualified in Sri Lankan law (PDPA No. 9 of 2022)
- [ ] Sinhala and Tamil text reviewed by native speakers — the brief to hand them, with the term list and the one decision to settle first, is `docs/TRANSLATION-REVIEW.md`
- [ ] Netlify preview either redirected to the domain or clearly labelled as preview
- [ ] Uptime check on `/api/health`
