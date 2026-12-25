# What the competition actually does

Research run on 2026-12-02, after the owner said the product "feels like a basic
website, not an app". Two parallel passes: rate-comparison sites (LankaSave's
real category) and personal-finance apps (where the "feels like an app" patterns
live). Every claim below came from a page that was actually loaded; where a site
blocked automated fetching that is said rather than guessed.

## The finding that changes the picture

**`lankarates.com` is a direct Sri Lankan competitor and it is good.** Verified
in a real browser on 2026-12-02 (it is a JS app, so search snippets and plain
fetches understate it badly — a WebFetch returns ~848 characters):

- **85 product rows across 54 institutions**, grouped the way the regulator
  does: Commercial Banks (22), Specialised Banks (5), Finance Companies (27).
- **A "Source details" affordance on every one of the 85 rows** — confirmed by
  counting them. Each opens `Last checked` to the *minute*
  (e.g. `Dec 2, 2026, 2:21 PM`), the product's conditions, and a link out to the
  bank's own rate page.
- **Filters that recompute**: min amount, tenure chips, **Listed Rate vs AER**,
  Standard/Senior/Minor, payout frequency, plus a tab for odd tenures.
- **An inline "What would you earn?" panel fed by the table's own filters**,
  which ranks institutions **in rupees, not percent**: "about Rs 155,000 per
  year — Rs 135,000 more than the lowest listed rate each year."
- No apply buttons, no affiliate links, no lead capture found.

**So the per-rate source link and checked date are not a differentiator here —
they are table stakes, and a competitor does them at minute granularity across
nine times the coverage.**

### Where the opening actually is

LankaRates has **no methodology page** (searched the rendered page: the word
does not appear), **no byline, no named author, no editorial independence
statement**. Its entire trust surface is one footer disclaimer.

LankaSave already has About, Methodology, Editorial policy, Contact and
Disclaimer pages in three languages. **The claim to make is not "we cite our
sources" — it is "we explain how we work and who did it."**

### The other Sri Lankan sites

- **kiwi-money.com** — closest to LankaSave's posture. Three columns only
  (institution, rate, AER), sorted by AER, everything else as toggles above the
  table. Institution names link to their own rate pages. Date is site-wide, not
  per row. **The only site in the whole sample with an explicit stale flag** —
  one row reads `awaiting update`, though it never explains what that means.
- **fdrateslk.com** — ranked by rate but no user sorting or filtering, bank
  names not linked to bank pages, site-wide date only. It does have
  `/methodology` and `/editorial-policy`. Monetises through an undisclosed
  credit-card section.

### Scoreboard against LankaSave's own standard

| Site | Per-rate source link | Per-rate checked date | Stale marking |
|---|---|---|---|
| LankaRates (LK) | yes | yes, to the minute | "updated within 24 hours" |
| Kiwi Money (LK) | yes | no — site-wide | yes, unexplained |
| MoneySavingExpert (UK) | no — tracked redirect | no | no |
| fdrateslk (LK) | no | no — site-wide | no |
| Finder (US) | no — tracked redirect | contradicts itself | no |
| BankBazaar (IN) | no — own pages | contradicts itself by 6 months | no |
| RinggitPlus (MY) | no | no | no |

Four of seven cannot tell a reader where a number came from. BankBazaar's page
header says "Updated 05 Oct 2026" while its own footnotes date the data to
7 April 2026. Finder's highest-scored bank (10/10) lists the lowest rates on
the page. **Labelling what could not be verified is something no site in this
sample does properly.** That part is genuinely LankaSave's.

## Patterns that are commission funnels — not models to copy

LankaSave has no provider relationships and its editorial-independence page
promises rankings are never sold, so these are unavailable and undesirable:
"Apply now" into WhatsApp lead capture (RinggitPlus); unrelated credit-product
lead magnets on a savings page (BankBazaar's "Check Your Credit Score for FREE",
six or seven times); composite scores whose inputs are undisclosed; partner-
seeded tables (Bankrate discloses that its tables mix partners with monitored
banks); tracked outbound redirects standing in for source links.

One trap worth naming: a rupee-value column is worth building, but the
commission version of it (RinggitPlus's "Interest Earned RM600") hides the
principal and tenure it assumed. State the assumptions beside the number.

## From the apps pass: what makes something feel like an app

Eight apps, sequentially, with sources: Dime, Quicken Simplifi, Actual Budget,
Lunch Money, YNAB, Copilot Money, Monarch, and Snoop as a counter-example.

**The constraint that governs everything:** Sri Lanka has no open-banking rail,
so any pattern that depends on silently ingesting transactions cannot be
finished here. Snoop's own FAQ — "You need to connect at least one bank or
credit card account to use Snoop" — is the shape of what not to copy. Automatic
recurring-charge detection, auto-categorisation that learns from corrections,
and live net worth all fall the same way. The *screens* survive; the *feeds* do
not. Have the user declare the bill once instead.

**Dime is the most relevant app found**: manual entry only, no bank linking by
design, 4.8 stars. Its thesis is that if logging costs one tap from outside the
app, manual entry stops feeling like data entry.

**Two of the best-designed apps refuse to show a new user an empty screen.**
Actual puts a "Try the demo" button on its homepage pointing at a populated
budget; Copilot ships a demo mode in its iOS app. Evidence on empty states was
otherwise almost impossible to source — which is itself the finding.

Copilot's team, in Apple's own engineering interview, on why it feels native:
"all the data is kept locally, so the app is really responsive", and "we've just
managed to take core UIKit components and mold them to what we want them to look
like… It's all native; we just tweak it a lot."

## Ranked work, by improvement per unit of effort

Public side — competes with LankaRates, ships before launch:

1. **Methodology page and a named byline on the rate page.** Low effort. The
   market leader has neither.
2. **Turn the provenance already stored into an in-table affordance** — a
   per-row info button whose accessible name carries the freshness, opening
   last-checked, conditions and the source link. Low. The data exists; it reads
   as a footnote rather than an instrument.
3. **Tenure chips as the mobile strategy**, not a card collapse. Low. Validated
   in-market; nobody in the sample does per-row cards.
4. **A net-of-tax toggle.** Low–medium. Every site in the sample publishes gross
   rates; a 10% WHT means an 11% FD credits at 9.9%. Unoccupied.
5. **An AER / listed-rate toggle.** Medium. **This one is correctness, not
   polish** — without it a monthly-payout 11% and a maturity 11% are shown as
   equal when they are not. Both serious local competitors have it.
6. **Rank by rupees, in a panel fed by the table's filters.** Medium. The single
   biggest article-to-tool shift. The maths already exists in the compound-
   interest calculator; the work is wiring it to filter state.
7. **A deposit-insurance / institution-type column.** Medium. The top of every
   Sri Lankan table is finance companies at 13–15.5%, and CBSL states it has no
   legal authority to guarantee their deposits. Nobody explains this.
8. **Filter state in the URL.** Low. Makes a comparison shareable over WhatsApp,
   with no accounts and no personalisation infrastructure.

Signed-in side — only matters once accounts are on:

9. **Seed a populated demo rather than having an empty state at all.** ~1 day.
10. **A three-question first run that produces a filled-in plan before asking
    for an account.** ~1–2 days; hold it in localStorage, ask at "save".
11. **One hero number with a derived daily allowance** (Simplifi's "$2,615 left,
    or $218 per day"). ~half a day.
12. **Quick-add costing one tap**, keypad-first, category chips not a `<select>`,
    optimistic insert with undo. ~2–3 days.
13. **A projected-balance chart with a "Today" marker**, built from declared
    recurring items. ~2–3 days. Arithmetic over a recurrence table — a bank feed
    would only keep the *starting balance* current, it contributes nothing to the
    forecast. Nobody in Sri Lanka shows this.
14. CSV / statement import, desktop-first. ~3–5 days. Decide the duplicate rule
    before building: Monarch has no reconciling feature, so its manual rows
    persist alongside matching synced ones.

## Evidence gaps, stated rather than papered over

- Bankrate and NerdWallet block automated fetching (405 and 403); they are
  described at second hand only.
- Moneybox returned 403; nothing was written about it.
- Interaction detail — gestures, transitions, haptics — is poorly documented
  everywhere. Where it is not cited above, it was not found.
- No source confirms Copilot supports manual accounts or manual transactions.
  Assume it is linking-dependent.
- Snoop is live as far as could be told, but no crisp 2026 proof of life was
  found; its footer reads 2024.
