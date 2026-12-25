# Sinhala and Tamil review brief

Hand this to the reviewers. It is the launch checklist's "Sinhala and Tamil text
reviewed by native speakers" item, written out: what to look at, what is
deliberate and must survive the review, and what is still untranslated.

The Sinhala and Tamil were produced with machine assistance and then checked
term by term against the departments' and banks' own pages. Every page already
says so to the reader (`reviewNotice` in `src/lib/guidesI18n.ts`). **The English
is authoritative**: where a translation and the English disagree about a fact, a
rate or a date, the English is right and the translation is the bug.

## Where the text lives

| What | File |
| --- | --- |
| UI labels, calculator strings, tool pages | `src/lib/i18n/dictionary.si.ts`, `dictionary.ta.ts` |
| Guide prose (15 guides, 136 paragraphs per language) | `src/lib/guides/translations/si.ts`, `ta.ts` |
| The glossary and the conventions every translation keeps to | `src/lib/guides/translations/types.ts` |
| Homepage, About, methodology | `src/lib/infoContent.ts` |
| Privacy policy and terms | `src/lib/legalContent.ts` |
| The guide index and article chrome | `src/lib/guidesI18n.ts` |

A reviewer who would rather not open TypeScript can read the same text on the
site at `/si/...` and `/ta/...` and send corrections by page and paragraph.

## 1. One decision the owner has to make first

**Tamil: `விகிதம்` or `வீதம்` for a rate.** The banks' own Tamil pages use
`விகிதம்`; the Central Bank's Tamil material uses `வீதம்`. The site currently
uses `விகிதம்` everywhere, consistently: **163 occurrences of the `விகித-` root
across 111 lines in six files.** No standalone `வீதம்` exists anywhere — every
`வீத` in the codebase is either `சதவீதம்` (percent, 33 inflected forms) or
`ஈட்டுவீதம்` (yield, 4), and both of those stay whatever is decided.

So this is a global find-and-replace, not a handful of labels. Decide it before
the reviewers start, not after: it is the one change they should not have to
make twice.

**Settled:** the site uses `வீதம்`; see the glossary in
`src/lib/guides/translations/types.ts`. The paragraphs above are kept as the
record of the choice.

### New since the last review (2026-12-25), not yet read by a native speaker

In `dictionary.si.ts` and `dictionary.ta.ts`:

- `products`: every string from `colReturn` to `empty` (the rate table).
  `returnNoteMonthly*` and `belowMinimum` are the newest.
- `account.twoFactor`: `setupBody`, `qrAlt`, `keyLabel`, `keyHelp` (scanning the QR code).
- `hero.disclaimer` (the small print under the homepage buttons).
- `header.back` (the button beside the logo).
- `hero.saverLabel`, `saverResult` (the amount follows it), `saverNote` (the slider under the till).
- `howItWorks.paragraph` (first sentence) and its sixth step; `account.plans.covers`; `wizard.livePreview.progressLabel` (screen readers only).
- `tools.fixedDeposit`: assumptions 1, 2 and 4, `payoutHelp`, `taxHelp` and
  `taxNote`. The meaning changed: maturity interest is **simple**, not compound.
- `header`: `homeLabel`, `primaryNavLabel`, `mobileNavLabel`; `wizard`:
  `calculatorHeading`, `stepsLabel`. These are heard by screen readers, not seen.

## 2. What must NOT be tidied up

These read like inconsistencies and are not. A well-meaning editor would unify
them and break something.

- **`නේවාසික නොවන` vs `නිවැසි නොවන`** (Sinhala). The first is part of the
  *account name* NRFC carries; the second is *tax residence*. Two near-identical
  phrases doing different jobs.
- **`ඵලදාව` vs `ප්‍රතිලාභය`** (Sinhala). Yield vs return. Kept apart on purpose;
  the whole point of the AER guide dies if they merge.
- **`ஈட்டுவீதம்`** (Tamil, yield) was built specifically so it cannot collapse
  into `விகிதம்`. Whatever replaces it must keep that distinction.
- **`ගතානුගතික`** for "conservative" (Sinhala). Never `සුරක්ෂිත` — that reads as
  *safe* and inverts a warning into a reassurance.
- **`කලාප` / `පියවර`** for a tax band vs a step within it.
- Percentages are written as words with the digit kept, statutes are named in
  each language's own order, months are Gregorian, and no number is regrouped
  into lakhs. The full list is the conventions block at the top of
  `src/lib/guides/translations/types.ts`.

## 3. Tamil terms to confirm

Highest value first. The count in brackets is how often it appears.

- `உண்மையான வருமான வீதம்` — real annual return, and `பெயரளவு` for nominal, in
  the compound-interest calculator's copy. New, and the pair carries the whole
  point of that page: one figure is what the statement says, the other is what
  the money buys. If a reader cannot tell the two apart at a glance, the page
  argues against itself. `வீதம்` throughout for *rate*, never `விகிதம்` — see
  the note at the top of `translations/types.ts` for why.
- `பணவாட்டம்` — deflation [1]. Appears once, in the assumption that says falling
  prices are deliberately not modelled.

- `அறங்காவலர்` — trustee [3 in `ta.ts`]. The whole "what stands behind a fund"
  section of the unit-trust guide turns on it.
- `ஈட்டுவீதம்` — yield [4]. Assembled rather than read off a provider's page.
  See the warning in section 2.
- `மீள-நிர்ணயம்` — re-designation [glossary; the guide text uses the inflected
  forms]. The NRFC → PFCA guide is built on this word.
- `கடல்கடந்த வங்கியியல் அலகு` — Offshore Banking Unit [3].
- `வாணிபத் தாள்` — commercial paper [2].
- `கண்காணிப்பாளர்` — the EPF's Superintendent. See section 5: this is a postal
  address, and a wrong title costs a returned envelope.
- `முற்கூட்டிய` vs `முன்கூட்டிய` for *advance* in AIT.
- `கடந்து செல்லும்` for pass-through.
- The ETF's Tamil name, and the Seylan and Habib transliterations.

## 4. Sinhala terms to confirm

- `සංයුක්ත පොලී` — compound interest, and `නාමික` / `සැබෑ` for nominal and real,
  in the compound-interest calculator's copy. New. The glossary in
  `translations/types.ts` already settled `සංයුක්ත වීම` for compounding and
  `නාමික / සැබෑ ප්‍රතිලාභය` for the return pair, so this copy follows it rather
  than inventing a second set — please confirm that reads naturally as a page
  heading rather than only inside a sentence.
- `අවධමනය` — deflation [1]. Used once, for the assumption that says falling
  prices are not modelled.

- `අත්තිකාරම් ආදායම් බද්ද` — Advance Income Tax [5 in `si.ts`, plus the glossary]. **Highest value
  on this page.** Please check it against an actual Sinhala IRD circular rather
  than a dictionary.
- `අධිකාරී` — the EPF's Superintendent [2]. Postal address; see section 5.
- `ඵලදාව`, `ගතානුගතික`, `කලාප`, `පියවර`, `නේවාසික නොවන` — all in section 2.
  Confirm the choices; do not merge them.

## 5. Names and addresses (both languages)

A wrong word here costs a reader a wasted trip or a returned letter, so these
are worth more care than the prose around them.

- The EPF's Whiteaways Building address, transliterated.
- NSB's and BOC's **own** Sinhala and Tamil names for the Gaurawa and Pensioners
  accounts — not a translation of the English name, the name the bank prints.
- The Superintendent's title in both languages (sections 3 and 4).

## 6. Left in Latin on purpose

Not an oversight. Each is waiting for a source good enough to translate from,
and a guess would be worse than the English word:

- **Offshore Banking Unit** and **Inward Investment Account** in Sinhala
  (`වෙරළාතීර` reads as *coastal*, which is wrong).
- **pass-through**.

If a reviewer can point at an official Sinhala or Tamil page using these, that
settles it.

## 7. Never reviewed at all

These were machine-translated and never checked against anything:

- The whole **My money** page, both languages (`src/lib/moneyCopy.ts`), plus
  `nav.money`, `hero.moneyLink` and the My money line in the privacy policy.
  Written 2026-12-25. Worth asking about first: `කැටය කඩන්න` / `உண்டியலை உடை`
  for closing a till, `අතේ ඇති මුදල` / `கையில் உள்ள பணம்` for cash and bank
  balance together, and `උපස්ථයක්` / `காப்புப் பிரதி` for a backup.
- `account.signIn.passwordRequired` (2026-12-25), both languages.
- `tools.pawning.*` — the whole block, both languages.
- `tools.retirement.chart.summary`.
- The **Visitor statistics** section of the privacy policy
  (`src/lib/legalContent.ts`).
- Tamil `themeLight` / `themeDark` — the two theme toggle labels
  (`ஒளி` / `இருள்`).

## 8. Sending changes back

Any form is fine — a marked-up document, a list of "page, paragraph, replace X
with Y", or a pull request.

One rule for anything pasted from a browser or a PDF: **it must be byte-clean,
not just correct to read.** Three things are invisible on screen and break
search, de-duplication and find-and-replace:

- decomposed vowel signs (`ெ` + `ா` instead of `ொ`),
- a zero-width joiner anywhere outside Sinhala,
- a character from the wrong script inside a word — a Sinhala al-lakuna
  (U+0DCA) at the end of a Tamil word instead of the Tamil virama (U+0BCD)
  renders identically and is a different string.

All three were found in this codebase, so all three are now enforced:
`src/lib/i18n/encoding.test.ts` checks every Sinhala and Tamil file on every
`npm test`. A paste that carries one of them fails the build and names the word.
