# LankaSave

Landing page prototype for LankaSave — a provider-neutral Sri Lanka savings
and investment goal planner. See `Sri-Lanka-Savings-Website-Plan (3).md` for
the full product specification.

This is a static front-end prototype only: no accounts, calculator logic,
database or backend. It renders the homepage design from the spec (section
16/26) using the approved brand assets.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Every version in `package.json` is exact — no `^`, no `~`. CI and the hosting
bundle always built from `package-lock.json`, so they were reproducible either
way; what a caret allowed was a plain `npm install` quietly taking a new minor
on one machine and not another. Upgrade on purpose: `npm outdated` to see what
has moved, then `npm install <name>@<version>`.

## Structure

- `src/app/[locale]/` — the public, indexable pages, one URL per language
  (`/en`, `/si`, `/ta`): homepage, guides, privacy, terms
- `src/components/home/HomePage.tsx` — the homepage sections (hero, calculator
  teaser, verified product snapshot, how-it-works, learning guides)
- `src/app/rootDocument.tsx` — the served HTML document, shared by both root
  layouts. There is deliberately no `src/app/layout.tsx`: two root layouts
  (`[locale]/layout.tsx` and `(app)/layout.tsx`) let the server declare the
  language it actually rendered in `<html lang>`
- `src/app/(app)/` — the pages with no locale segment (account, auth); noindex
- `src/components/SiteHeader.tsx` — sticky nav with accessible mobile menu
- `src/components/SiteFooter.tsx` — methodology/footer links
- `src/lib/products.ts` — the dated rate snapshot, each row with its own source
- `src/app/globals.css` — design tokens (colors, type) from spec section 16
- `public/images/` — family hero, small-business, and logo assets

## Next steps

Per the spec's phased plan, later work is a separate effort: the real
budget/goal calculator engine, verified product data, authentication,
admin panel, trilingual (Sinhala/English/Tamil) content, and PDF/CSV export.
