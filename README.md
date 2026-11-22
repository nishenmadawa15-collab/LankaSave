# LankaSave

A provider-neutral savings and investment goal planner for Sri Lanka, in
Sinhala, English and Tamil. `Sri-Lanka-Savings-Website-Plan (3).md` is the
product specification; `docs/LAUNCH-PLAN.md` tracks what is built against it.

What is here now: the goal calculator, five single-purpose calculators
(emergency fund, retirement, pawning, fixed deposit, housing loan), 15 written
guides with their sources, a dated rate snapshot, the legal pages, and
optional accounts — email sign-up with verification, TOTP two-factor and saved
plans, all behind `NEXT_PUBLIC_ACCOUNTS_ENABLED`, which is read at build time.
Every page of content exists in all three languages, one URL per language.

Not done: the site is not deployed. The domain is not bought, the legal pages
carry `[[placeholder]]` markers that need the operator's registered details,
and the Sinhala and Tamil are machine-assisted and awaiting a native-speaker
review (`docs/TRANSLATION-REVIEW.md` is the brief for it).

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). On Windows with WSL or
Docker installed, 3000 is often inside a Hyper-V reserved range and `next dev`
dies with `EACCES`; `npm run dev -- --port 3826` works, and the e2e suite takes
the same port as `PORT=3826 npm run test:e2e`.

| Command | What it does |
| --- | --- |
| `npm test` | 373 tests. The 14 that talk to MySQL skip themselves unless `DATABASE_URL` is set, as an env var or in `.env.local` |
| `PORT=3826 npm run test:e2e` | 19 Playwright tests against a dev server it starts itself |
| `npm run build` | production build |
| `npm run measure` | first-load JS per route against the 600 KB raw / 190 KB gzip budget |
| `npm run db:migrate` | applies `drizzle/` to `MIGRATE_DATABASE_URL`, or `DATABASE_URL` |
| `npm run lint` | eslint |

Copy `.env.example` to `.env.local` for the local values. Accounts need MySQL 8
(or MariaDB 10.6+) and SMTP; without them the site still builds and runs with
accounts switched off.

Every version in `package.json` is exact — no `^`, no `~`. CI and the hosting
bundle always built from `package-lock.json`, so they were reproducible either
way; what a caret allowed was a plain `npm install` quietly taking a new minor
on one machine and not another. Upgrade on purpose: `npm outdated` to see what
has moved, then `npm install <name>@<version>`.

## Structure

- `src/app/[locale]/` — the public, indexable pages, one URL per language
  (`/en`, `/si`, `/ta`): homepage, calculators, guides, about, methodology,
  editorial, contact, privacy, terms
- `src/app/(app)/` — the pages with no locale segment (account, auth); noindex
- `src/app/rootDocument.tsx` — the served HTML document, shared by both root
  layouts. There is deliberately no `src/app/layout.tsx`: two root layouts
  (`[locale]/layout.tsx` and `(app)/layout.tsx`) let the server declare the
  language it actually rendered in `<html lang>`
- `src/app/api/` — `health`, which is always up, plus the account, saved-plans
  and Better Auth routes, which all return 404 when accounts are switched off
- `src/lib/i18n/` — the three dictionaries and the locale plumbing
- `src/lib/guides/` — one file per guide, with `translations/si.ts` and
  `translations/ta.ts` and the glossary every translation keeps to
- `src/lib/calculator.ts`, `calculatorTools.ts` — the maths, with unit tests
- `src/lib/products.ts` — the dated rate snapshot, each row with its own source
- `src/lib/auth.ts`, `src/db/schema.ts` — Better Auth and the Drizzle schema
- `src/app/globals.css` — design tokens (colors, type) from spec section 16
- `scripts/` — the hosting bundle packager, the Passenger boot wrapper, the
  standalone migrator, the first-load measurer
- `docs/DEPLOY.md` — the full deploy guide for a Plesk/Passenger host
