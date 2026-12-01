# LankaSave — master plan vs. what is actually built

The owner's two planning documents (`LankaSave Master Prompt.md` and
`LankaSave app.md`) describe a V1 scope and a Phase 0–7 execution order. This
file is the Phase 0 deliverable those documents ask for: a read-only audit
comparing the plan against the repository as it stands, so later work starts
from what exists rather than from the plan's assumptions.

Written 2026-12-01 against commit `77361e2` (branch
`etf-guide-and-tamil-rate-word`). Everything recorded as observed was read out
of the repository; nothing here is inferred from the plan.

## 1. Stack observed

| | |
|---|---|
| Framework | Next.js 16.4.6, App Router, `output: "standalone"` |
| UI | React 19.2.8, Tailwind 4, TypeScript (strict) |
| Database | MySQL/MariaDB via Drizzle ORM 0.45.3 + mysql2; migrations in `drizzle/` |
| Auth | Better Auth 1.7.25 — email+password, email verification, password reset, TOTP 2FA, Google social provider |
| Validation | hand-written schema module (`src/lib/planSchema.ts`), not Zod |
| Unit tests | Vitest — 29 test files, 361 unit tests + 14 MySQL integration tests |
| E2E | Playwright 1.57.0 — 6 spec files in `e2e/`, run in CI against the production build |
| CI | GitHub Actions on a pinned `ubuntu-24.04`: type-check, lint, unit + MySQL-container integration tests, build, first-load JS budget, Playwright e2e |

The plan listed Zod as a candidate; the project validates with its own module
instead. That is within the plan's own rule ("only if compatible and useful")
and is not a gap to close.

## 2. Public website

The plan asks for Home, About, Financial Tools, Investment Comparison,
Education, Contact, Privacy, Terms, Financial Disclaimer.

Observed routes — all three locales (`/en` `/si` `/ta`), all prerendered:

| Plan page | Built as | Status |
|---|---|---|
| Home | `/[locale]` | yes |
| About | `/[locale]/about` | yes |
| Financial Tools | `/[locale]/calculators/[tool]` — 5 tools | yes |
| Investment Comparison | `ProductExplorer` + `RateFilter` section **of the home page**, not its own route | built, different shape |
| Education | `/[locale]/guides` and `/[locale]/guides/[slug]` — 16 guides | yes |
| Contact | `/[locale]/contact` | yes |
| Privacy | `/[locale]/privacy` | yes |
| Terms | `/[locale]/terms` | yes |
| Financial Disclaimer | **inline on every calculator and guide page**, no standalone route | built, different shape |
| — | `/[locale]/methodology`, `/[locale]/editorial` | beyond the plan |

Two deliberate differences from the plan, both decided earlier in the project
and both worth keeping:

- **Comparison lives on the home page.** The product snapshot is small (a dated
  fixed-deposit / money-market / growth-fund table) and the plan's own rule is
  to show "data unavailable" rather than pad a page out. A standalone route
  would be a thin page competing with the home page for the same query.
- **The disclaimer sits where the number is.** A disclaimer the reader has to
  navigate to is one they will not read. It appears next to each calculator
  result and each guide instead. A standalone page is still worth adding for
  linking, but as a footer link, not as the only copy.

**Language scope exceeds the plan.** Both documents say "Sinhala and English
support; architecture ready for Tamil". The build is fully trilingual:
per-locale dictionary chunks, a complete Tamil guide-translation layer, hreflang
and `xhtml:link` sitemap alternates for all three. One Tamil guide translation
(the new ETF balance guide) is still unwritten and falls back to English behind
a visible review notice.

## 3. Financial tools

The plan names four calculators: savings goal, emergency fund, compound
interest, inflation.

| Plan tool | Built | Notes |
|---|---|---|
| Savings goal | yes — the plan wizard (`planSchema.ts`, `plans.ts`, stored in `saved_plans`) | the project's central feature; goes beyond the plan's spec |
| Emergency fund | yes — `/calculators/emergency-fund` | matches the spec |
| Compound interest | **no standalone tool** | compounding is inside `retirement` and the plan projection |
| Inflation | **no standalone tool** | inflation is inside `retirement` and the `tax-and-inflation-effect-on-goal` guide |

Also built, beyond the plan: `retirement`, `pawning` (gold loan),
`fixed-deposit`, `housing-loan`. All calculation logic sits in
`src/lib/calculator.ts` and `src/lib/calculatorTools.ts` — pure functions kept
out of components, unit-tested for normal, zero, boundary and invalid inputs,
exactly as the plan requires.

**Gap worth closing:** standalone compound-interest and inflation calculators.
Both are cheap — the maths exists and is already tested — and both are
high-intent Sri Lankan search terms. Neither is a launch blocker.

## 4. Accounts

The plan's Phase 5 account list against what is built:

| Required | Status |
|---|---|
| Register / login / logout | built |
| Password reset (only with working email) | built — `src/lib/email.ts` forces SMTP in production |
| Email verification | built |
| User profile | built — `/account`, name editing |
| Secure session management | built — 7-day sessions, HttpOnly cookies |
| Account export / deletion process | both built — export at `/api/account/export`, deletion through Better Auth's `deleteUser` with a password re-check and a typed `DELETE` confirmation (`src/lib/auth.ts`, `src/components/account/AccountData.tsx`) |
| Two-factor auth | built (TOTP) — beyond the plan |
| Google sign-in | built, gated on credentials being present — beyond the plan |
| Breached-password check | built (`src/lib/hibp.ts`) — beyond the plan |

Data-isolation tests exist and pass: the MySQL integration suite proves user A
cannot read, update or delete user B's saved plans.

### A correction, and how the first version got it wrong

The first version of this file said account deletion was not built, and that
`/account` was "profile only". Both were wrong. Deletion is built end to end,
and `/account` also carries saved plans, two-factor setup, a signed-in device
list and the data export.

The cause is worth recording, because it is a method error rather than a typo.
The absence was inferred from scanning `src/app/api/` for a deletion route and
not finding one — but deletion does not need its own route: it goes through
Better Auth's catch-all at `/api/auth/[...all]`, configured by
`deleteUser: { enabled: true }` in `src/lib/auth.ts`. Scanning routes cannot see
a feature a library mounts.

This repository has already paid for the same mistake once: a guide published
here asserted that the ETF Board does not publish a contribution percentage,
because the pages that were read did not mention one. It does. **"Not where I
looked" is not "not there"** — and an audit is exactly the document where that
confusion does the most damage, because the next reader builds on it. Every
remaining "not built" above was re-checked against at least two independent
signals (the database schema, the dictionary's section list, and the routes)
before being left standing.

## 5. Dashboard — the largest gap

The plan's Phase 5 dashboard is mostly unbuilt.

| Required | Status |
|---|---|
| Savings goals | built, as saved plans |
| CSV export of own records | built for plans (`src/lib/exportPlan.ts`) |
| Income records | **not built** |
| Expense records | **not built** |
| Monthly summaries from saved records | **not built** |
| Manual portfolio: holdings and transactions | **not built** |
| Date filters and pagination | **not built** |
| Dashboard overview page | **not built** for income, expenses and portfolio — but `/account` is not bare: it carries saved plans, profile, 2FA, the signed-in device list, data export and account deletion |

## 6. Admin — entirely unbuilt, and deliberately so

Nothing in Phase 6 exists: no admin routes, no role column, no article
management, no rate-record management, no data-source update history, no admin
audit log. Content and product data are **TypeScript modules in the repository**
(`src/lib/guides/*.ts`, `src/lib/products.ts`), each carrying its own `sources[]`
and `checkedOn` date, edited through git and gated by CI.

That is a real architectural divergence from the plan, and it was the right call
for a solo operator: a git commit is already an audit log with an author, a
timestamp, a diff and a review gate, and it cannot be rewritten after the fact
without the rewrite itself being visible. An admin UI would add a database, a
permissions model, an audit table and an attack surface to replace something git
already does better. **Recommendation: keep content-as-code and treat Phase 6 as
satisfied by a different mechanism** — revisit only when a non-technical editor
needs to publish without a developer.

## 7. Data model

Tables observed in `src/db/schema.ts`: `user`, `session`, `account`,
`verification`, `two_factor`, `rate_limit`, `saved_plans`.

Of the plan's proposed entities these are absent: `user_profiles`,
`income_records`, `expense_records`, `portfolios`, `portfolio_assets`,
`portfolio_transactions`, `financial_products`, `financial_product_rates`,
`financial_data_sources`, `financial_data_update_logs`, `articles`,
`article_translations`, `admin_audit_logs`.

The plan explicitly says not to create tables before the features need them, so
most of these absences are correct rather than overdue. The product and article
tables are absent by the content-as-code decision in section 6.

## 8. Phase 0 deliverables

The master prompt asks for four documents. Current state:

| Asked for | Repository has |
|---|---|
| `docs/EXISTING_APP_AUDIT.md` | **this file** |
| `docs/ROUTE_AND_FEATURE_INVENTORY.md` | sections 2–7 of this file |
| `docs/TECHNICAL_DECISIONS.md` | `docs/LAUNCH-PLAN.md` — architecture, workstreams, inter-workstream contracts |
| `docs/DEPLOYMENT_AND_ROLLBACK.md` | `docs/DEPLOY.md` — 1,474 lines, Plesk-specific |

Four separate files covering ground `LAUNCH-PLAN.md` and `DEPLOY.md` already
cover would be duplication that drifts apart. One audit file plus the two
existing documents is the same information with fewer copies to keep in step.

## 9. Testing gates still open

The plan's Phase 7 list, honestly scored:

| Gate | Status |
|---|---|
| Unit tests | 361 passing |
| Integration tests | 14 passing (MySQL container; CI only — local Docker is RAM-blocked) |
| Authorization / data isolation | passing |
| Playwright E2E | 6 specs, running in CI against the production build |
| Production build | passing |
| Dependency and secret scanning | gitleaks over full history, clean; GitHub secret scanning and push protection on |
| Desktop and mobile checks | not formally recorded |
| Accessibility audit | not formally recorded |
| Lighthouse performance / SEO | not run |
| Backup and restore drill | **blocked — no host yet** |

## 10. What the plan could not know yet

The plan's "current unknowns" list is now mostly closed, with one correction the
planning documents do not contain:

- Hosting is **Plesk Obsidian 18.0.81** with Node 24 and git, not cPanel. A
  Next.js standalone process runs there under Passenger.
- The server is physically in **Lenexa, Kansas, USA** (66.179.190.253, AS8560),
  not Sri Lanka. Two consequences the plan's privacy section does not cover: a
  PDPA cross-border transfer disclosure is required, and Sri Lankan visitors pay
  roughly 250–300 ms of added latency — mitigable with a CDN in front, since
  every public page is prerendered.
- The domain (`lankasave.lk`) is **not yet purchased**. Everything downstream of
  it — DNS, TLS, mailbox, SPF/DKIM/DMARC, Search Console, the production
  `NEXT_PUBLIC_SITE_URL` — is blocked on that one step and nothing else.
- RAM/CPU ceilings, backup frequency and retention are still **unconfirmed by
  the provider**. The plan says to get these in writing before relying on them;
  that request has not been sent.

## 11. Recommended order from here

1. **Domain.** It unblocks more than anything else on this list.
2. ~~Run Playwright in CI.~~ Done — the six specs now run against the
   production build on every push, before packaging.
3. ~~Standalone compound-interest and inflation calculators.~~ Done, as one
   page rather than two: `/calculators/compound-interest` reports the nominal
   balance and what it is worth in today's money side by side. Splitting them
   would have let a reader take the flattering figure and leave the honest one
   on another page.
4. ~~Account deletion.~~ Already built when this file was written; see the
   correction above.
5. **A standalone disclaimer route** for footer linking, keeping the inline
   copies where they are. Worth pairing with the plain promise the security
   review rated highest-leverage of anything on its list: one sentence, in all
   three languages, saying LankaSave never asks for money, never asks for an
   NIC or bank details, and never makes contact first. It costs nothing and it
   makes every scam clone that does ask self-evidently fake.
6. **Dashboard (income/expense, portfolio).** The largest genuinely unbuilt
   block. Worth scoping as its own phase after launch, not before: it adds
   tables, authorization surface and PDPA-relevant personal data, none of which
   belongs in the same week as a first deployment.
7. **Admin UI: do not build.** See section 6.
