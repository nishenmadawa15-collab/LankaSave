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

## Structure

- `src/app/page.tsx` — homepage sections (hero, calculator teaser, verified
  product snapshot, how-it-works, learning guides, reviews empty state)
- `src/components/SiteHeader.tsx` — sticky nav with accessible mobile menu
- `src/components/SiteFooter.tsx` — methodology/footer links
- `src/app/globals.css` — design tokens (colors, type) from spec section 16
- `public/images/` — family hero, small-business, and logo assets

## Next steps

Per the spec's phased plan, later work is a separate effort: the real
budget/goal calculator engine, verified product data, authentication,
admin panel, trilingual (Sinhala/English/Tamil) content, and PDF/CSV export.
