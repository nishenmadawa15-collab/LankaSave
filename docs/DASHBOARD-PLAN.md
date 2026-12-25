# Dashboard plan

Written 2026-12-25, after the owner approved the direction of the clickable
prototype (`docs/prototypes/dashboard-demo.html`). It covers what gets built, in
what order, what is stored, and how that is protected.

> **2026-12-25:** steps A1 and A2 are built, at `/en/money`, `/si/money` and
> `/ta/money`. A3 (the owner's two weeks of use) is next.

## The decision that shapes everything: device first, account second

The prototype needs no server. Neither does a useful first version. So the
dashboard ships in two steps:

| | Step A: on the device | Step B: in the account |
|---|---|---|
| Works without signing in | yes | no |
| Needs the domain, Plesk and MySQL | **no** | yes |
| Where the data is | this browser only | our database, and every device signed in |
| Personal data we hold | none | income, spending, debts, goals |
| Blocked today | no | yes, on the domain |

Step A can go live on the current site. It also means step B is tested by people
who already use the screens, and that nobody is asked for an account before
seeing what it is for.

Its weakness is stated to the user, not hidden: clearing the browser, or Safari
dropping storage after a week without a visit, loses the data. So step A has a
backup file, and never saves without being asked to (the calculator's draft
already works this way, `src/lib/draftStorage.ts`).

## What the first version does

From the prototype:

1. What can be spent per day until the next income.
2. Add an expense or income in one short form, for today, an earlier day, or a
   week's total at once.
3. The balance over the next 30 days, with today marked.
4. Bills: add, change, remove, mark paid.
5. Tills (goals): add, change, remove, put money in, take it out.
6. Recent entries, with delete, and undo for the last change.

Missing from the prototype, needed for real use:

7. **First run.** Three questions (money in hand, next income and its date,
   regular bills), or "show me an example". Never an empty screen, and an
   example is always labelled as one.
8. **Income that is not a monthly salary.** Daily wages, a shop, remittances. The
   user picks "monthly, on day N" or "next expected on a date I choose".
9. **A new month.** Bills recur, instalments recur, an income day passes. The
   prototype has no clock; the real one asks "did your salary arrive?" and never
   assumes that it did.
10. **Correcting the balance.** Everyone forgets entries. "I actually have X" writes
    a visible correction instead of making them hunt for the gap.
11. Three languages, and the site's accessibility and page-size rules.

### Not in it, on purpose

- **Bank linking, reading SMS or statements.** There is no open-banking service in
  Sri Lanka to build on, and asking for bank passwords is what scams do.
- Advice, scores or product suggestions based on someone's spending.
- Shared household accounts, receipts, multiple currencies.
- Category limits, reminders and CSV import: good ideas, after people use this.

## The sums

All in a pure module, `src/lib/moneyPlan.ts`, used by the screen and by tests.

- **Balance** = opening amount + every entry dated on or after the first day. An
  expense from before it had already left the opening amount. Never stored, so it cannot disagree
  with the entries. A till's content is worked out the same way.
- **Set aside** = unpaid bills and till instalments due before the next income,
  counting every month a bill has been missed.
- **Per day** = (balance − set aside) ÷ days until the next income, rounded down,
  never below 0. When it would be negative, say how much is short.
- **Pace** = everyday spending over the last 28 days ÷ days recorded. With fewer
  than 7 days recorded there is no pace, and the chart shows only known bills and
  income, and says so.
- Money is counted in whole cents, as integers.
- "Today" is the date in Asia/Colombo. A bill on day 31 falls on the last day of
  a shorter month.

The prototype's sample is the first test: 62,000 in hand, 35,740 set aside, 11
days left, so 2,387 a day.

## What is stored (step B)

Four tables, each with `user_id` referencing `user.id` and `ON DELETE CASCADE`, as
`saved_plans` has. Deleting an account therefore needs no new code.

| Table | Columns, besides `id`, `user_id` and timestamps |
|---|---|
| `money_settings` (one per user) | opening cents, opening day, income kind (`monthly` or `date`), income cents, income day or date |
| `money_goals` | name (40), target cents, instalment cents, opening cents, archived at |
| `money_bills` | name (40), amount cents, day of month, archived at |
| `money_entries` | day, kind (`expense`, `income`, `goal`, `bill`, `adjust`), category, amount cents (signed), note (80), `goal_id`, `bill_id`, due day |

- **One movement is one row.** Putting 1,000 in a till is a single entry that lowers
  the balance and raises the till. There is no second write to fail halfway.
- **The browser makes the entry's id.** A retry after a dropped connection inserts
  nothing twice.
- `money_entries` is indexed on (`user_id`, `day`). The screen loads the current
  period and the 28 days before; older entries load on request. Totals for the
  balance come from a `SUM`, not from sending every row.
- Paying a bill records its due day, so the same month cannot be paid twice:
  unique on (`bill_id`, `due_day`).
- Limits per user: 30 tills, 50 bills, 20,000 entries.

Never asked for or stored: bank account or card numbers, NIC, bank passwords, the
name of the user's bank. The note field says so beside it.

## Protecting it

This is more sensitive than anything the site holds now. Most of what it needs
exists already and is reused, not rewritten:

| Risk | Control | State |
|---|---|---|
| Reading someone else's data | every query filters on the session's `user_id`; another user's id answers 404 | pattern exists in `src/db/plans.ts`; new tests for each endpoint |
| Linking an entry to another user's till | the till or bill must belong to the same user, checked in the same query | **new** |
| Forged requests from another site | same-origin check, JSON only | exists (`isSameOrigin`) |
| Flooding | budgets per address and per user, 16 KB body limit | exists |
| Script in a till or bill name | React escapes text; control characters are stripped | exists |
| Amounts in logs or error reports | request bodies and amounts never logged; check Sentry scrubbing | **to verify** |
| Stolen password | two-step verification, session list | exists; the dashboard suggests it once |
| A shared phone | step A asks before saving and has "erase from this device" | **new** |
| Host or database leak | amounts are readable to whoever holds the database | accepted: the key would sit on the same host. Backups must be encrypted |

Before step B is switched on:

- The privacy policy, in three languages, lists the new data, why it is held and
  for how long. Its `[[placeholders]]` are still open.
- Someone qualified in the PDPA (No. 9 of 2022) reviews it. The code comments in
  `src/lib/legalContent.ts` already require this.
- "Download my data" includes the four tables, and the export version becomes 2.
- Backup and restore are tried once for real on the host.

## API (step B)

Under `/api/money`, using the same `guard` as the plans API.

| Call | Does |
|---|---|
| `GET /api/money` | settings, tills, bills, recent entries, the balance |
| `PUT /api/money/settings` | first run, income changes |
| `POST /api/money/entries`, `DELETE …/entries/:id` | every movement of money |
| `POST`, `PATCH`, `DELETE` on `/goals` and `/bills` | the rest |
| `POST /api/money/import` | moves step A's data into an **empty** account, in one transaction |

Two devices can both add entries safely, because entries are only added or
removed. For settings, tills and bills the last change wins.

## Order of work

**A1. The sums and the store.** `moneyPlan.ts`, a validated on-device store (every
field checked on load, as `sanitizeDraftForm` does), tests.
*Done when:* the sample gives 2,387; tests cover month ends, a passed income day, a
shortfall, irregular income and damaged stored data.

**A2. The screens.** `/en/money`, `/si/money`, `/ta/money`: first run, example,
everything in the list above, backup file, erase.
*Done when:* it works by keyboard and at 320 px, in dark and light, in three
languages; the page stays inside 602 KB raw and 190 KB gzip; browser tests cover
first run, an expense, a bill, a till and undo.

**A3. Live.** A link in the menu and from the homepage till. The owner uses it for
two weeks with real numbers. What they stop using gets removed before step B.

**B0. Owner:** `lankasave.lk`, the Plesk extra account, `NEXT_PUBLIC_SITE_URL`, legal
placeholders and the PDPA review.

**B1. Tables and API,** with the ownership tests above, against MySQL in CI.

**B2. "Save to my account".** Offered on the dashboard, never automatic. Moves the
device's data once and then asks whether to erase the device copy.

**B3. Export, privacy text, two-step suggestion,** then a security review of the
whole change before it is switched on.

**C. Afterwards, by what people ask for:** category limits, reminders, CSV import,
an install shortcut that opens straight on "add expense".

## Open questions

1. Is two weeks of the owner's own use enough before step B, or should a few
   friends try it too? Recommended: five people, at least one paid daily and one
   using Tamil.
2. How long is an unused account's data kept? Recommended: email after 18 months,
   delete after 24. It must match what the privacy policy says.
