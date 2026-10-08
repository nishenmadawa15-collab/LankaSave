# LankaSave — Sri Lanka Savings & Investment Goal Planner

Research and product plan — 4 October 2026 · Version 4: proposed LankaSave brand, researched SEO plan, mobile-first trilingual platform

This expanded version incorporates three suitable plan choices, downloadable plans, authentication, administration, reviews, the latest family and small-business imagery, mandatory mobile acceptance, Sinhala/English/Tamil switching, private user profiles, restrained animation and a researched naming/SEO proposal. Sections 14–32 provide the implementation detail for the earlier research. All security controls, live feeds and interface behaviors described here are requirements to implement and verify; they are not claims about an already running service.

Latest design decision: use an approachable, light, people-centered visual identity. The family photograph is the main homepage asset; the small-business photograph supports business goals. These replace the earlier abstract stone/glass artwork as the primary website imagery. Mobile usability is a release requirement, not a later enhancement.

## Recommendation

Build a Sri Lanka-first, provider-neutral planner that answers: **“Given my income and expenses, how much can I save, when can I reach my target, and which available products fit my circumstances?”**

Recommended working brand: **LankaSave**. Preliminary public search checks found no clear exact-name finance brand in the retrieved results; this does not establish availability. Domain registration, company-name and trademark checks remain incomplete. Section 32 explains the selection and SEO plan.

සිංහලෙන්: වැටුප, වියදම්, ණය සහ ඉලක්කය ඇතුළත් කරලා මාසිකව ඉතිරි කළ හැකි මුදලත්, ඉලක්කයට යන කාලයත්, ගැළපෙන savings/investment optionsත් පෙන්වන website එකක්.

The strongest starting product is a budget-to-goal calculator with verified savings and fixed-deposit comparisons. Add unit trusts, gold and stock-market data progressively. A high quoted return alone does not establish suitability.

This is a researched build specification, not a deployed website or an established live data service. Published rates below are a limited source snapshot, not an exhaustive ranking of Sri Lanka's investment market. Future returns, website traffic and advertising income have not been established.

## 1. What the research establishes

Official bank rate pages publish different maturities, payout methods, minimum deposits and effective dates. Fund pages use different return periods. CAL already has an investment calculator; UTASL publishes industry performance comparisons; CSE offers its own app. A calculator by itself is therefore insufficient differentiation. [1–8]

The proposed advantage is the connected journey: **affordable monthly saving → goal feasibility → eligible product comparisons → progress tracking**, with sources and dates visible throughout. This is a product hypothesis, not a verified claim of unmet demand or search volume.

Before a large build, interview 10–15 prospective Sri Lankan users and test a mobile prototype. Ask them to complete a real savings goal, identify expenses, interpret a return figure and compare withdrawal conditions. Record confusion and completion, rather than asking only whether they like the idea. Later validate search demand with country-specific keyword data; this research did not obtain reliable search-volume estimates.

## 2. Published product snapshot

All sources checked on 4 October 2026. An effective date is distinct from the date the website was inspected. Confirm availability and account conditions with the provider before investing.

| Product | Published figure | Basis and date | Eligibility / comparison note |
|---|---:|---|---|
| People's Bank standard 12-month LKR FD, paid at maturity | 8.50% | Annual rate and AER; effective 9 June 2026 | Page states standard FD minimum LKR 5,000. [1] |
| Seylan standard 12-month LKR FD, paid at maturity | 10.00% | Annual rate and AER; effective 22 July 2026 | Standard minimum not established in the inspected rate table; verify. [2] |
| NSB 12-month LKR FD, paid at maturity | 7.25% | Annual rate and effective rate; effective 2 June 2026 | Minimum LKR 1,000. [3] |
| NDB Wealth Money Fund | 6.1% | Historical YTD, non-annualized; as at 1 October 2026 | Variable fund return; not a contracted annual deposit rate. [4] |
| NDB Wealth Money Plus Fund | 6.2% | Historical YTD, non-annualized; as at 1 October 2026 | Verify fund minimum, fees and redemption terms. [4] |
| NDB Wealth Growth Fund | -8.0% | Historical YTD, non-annualized; as at 1 October 2026 | Useful evidence that growth investments can lose value. [4] |

Among the three directly inspected 12-month maturity FD rows, Seylan publishes the highest rate. That does not prove it is the best bank, the best product for a particular user, or the highest rate across the entire market.

UTASL's latest displayed performance report was August 2026. It can support historical, same-period fund comparisons but must not be labeled today's yield. CAL's calculator was accessible, but its dynamic current rate fields were not captured in the retrieved page, so no current CAL yield is asserted. Some other bank pages could not be reliably retrieved; absent figures should remain unavailable rather than filled from old search snippets. [5–6]

## 3. LKR 45,000 salary → LKR 1,000,000

Assumptions: no starting balance; fixed contributions at each month-end; constant hypothetical effective annual return; monthly equivalent compounding; no withdrawals. Taxes, fees, inflation and an initial emergency-fund build are excluded from this simple example. These are mathematical scenarios, not promised returns or simulations of a specific bank FD.

| Monthly saving | Salary share | At 0% return | At hypothetical 8% | At hypothetical 10% |
|---|---:|---|---|---|
| LKR 5,000 | 11.1% | 16 years 8 months | 10 years 9 months | 10 years 1 month |
| LKR 9,000 | 20.0% | 9 years 4 months | 7 years 1 month | 6 years 8 months |
| LKR 10,000 | 22.2% | 8 years 4 months | 6 years 6 months | 6 years 2 months |
| LKR 15,000 | 33.3% | 5 years 7 months | 4 years 8 months | 4 years 6 months |

At a hypothetical 8% effective annual return, reaching LKR 1 million in five years requires approximately **LKR 13,710 each month**, or 30.5% of that salary. Whether this is affordable depends on actual household expenses and debt.

At LKR 10,000 per month and the 8% assumption, the first month above the target is month 78: approximately LKR 1,008,898, comprising LKR 780,000 contributed and LKR 228,898 modeled growth.

Increasing contributions from LKR 9,000 to LKR 15,000 shortens the 8% scenario by 29 months. Increasing the assumed return from 8% to 10% while saving LKR 9,000 shortens it by five months. Sustainable contributions deserve prominent placement in the interface.

The 50/30/20 rule may be offered as an editable starting template: LKR 22,500 needs, LKR 13,500 discretionary expenses, LKR 9,000 savings. It should never override the user's actual essential costs.

## 4. Planning and suitability sequence

1. Establish spendable income and actual recurring costs. Distinguish net salary from gross salary, irregular freelance income, bonuses and debt repayments.
2. Calculate an affordable contribution, leaving a user-selected monthly buffer. If cash flow is negative, show the shortfall and actions to adjust the budget; do not manufacture an investment solution.
3. Evaluate debt costs and an emergency reserve before assigning money to a long lock-in. Offer 3–6 months of essential expenses as an editable planning heuristic, adjusted for job stability, dependants and existing support.
4. Establish target amount, deadline, existing goal balance, liquidity needs, ability to absorb losses and willingness to accept volatility. Separate emergency savings from the target pot.
5. Filter products by verified eligibility, minimum deposit, horizon, withdrawal conditions and currency. Unknown material conditions prevent a product receiving a verified suitability label.
6. Show relevant alternatives with reasons, costs and limitations. Rank comparable eligible products transparently; keep sponsored placements separately labeled.
7. If the deadline is infeasible under the chosen assumptions, show the required contribution, later deadline or lower target. Do not solve the problem by silently increasing assumed returns.

For personalized securities recommendations, establish the Sri Lankan regulatory position and work with an appropriately registered adviser where required. The SEC publishes a registered investment adviser list; this research does not determine the website operator's licensing obligations. [9]

## 5. How investment categories should appear

| Category | Role in comparisons | Information required |
|---|---|---|
| Bank savings / bank money-market account | Accessible cash, cash accumulation before a deposit minimum is reached | Balance tiers, variable deposit rate, fees, access, eligible deposit protection |
| Fixed deposits and a deposit ladder | Defined maturity and cash-flow planning | Minimum, maturity, nominal rate, AER, payout method, early withdrawal penalty, rollover assumption |
| Treasury bills / bonds | Government-security cash flows and maturity matching | Executable bank/dealer quote, price, yield basis, settlement date, fees, maturity and early-sale valuation |
| Money-market unit trusts | Comparison of pooled short-term investments | Current NAV date, same-period total return, credit exposure, fees and redemption terms |
| Equity funds / direct shares | Long-horizon growth scenarios for users able to absorb losses | Total returns including distributions, diversification, dealing costs, valuation date and drawdown scenarios |
| Physical gold | Price exposure and diversification scenarios | Purity, weight, purchase quote, resale quote, making charges, spread and storage cost |
| Wealth management | A service arranging an underlying portfolio | Actual assets, minimum account size, mandate, management/performance fees, custody and exit conditions |

Wealth management is not a single return-generating asset class. A bank money-market account and a money-market unit trust must also remain distinct products.

CBSL describes Treasury bills with standard 91-, 182- and 364-day maturities and purchase access through licensed banks/primary dealers. No latest executable Treasury-bill yield was verified in this research. Early sale, inflation and reinvestment remain relevant planning risks even where government repayment is expected. [10]

SLDIS currently provides coverage up to LKR 1.1 million per depositor per institution for eligible deposits, aggregated across accounts including accrued interest. This is not a separate allowance for every account and should not be applied to unit trusts, shares or physical gold. [11]

## 6. User experience and pages

Main flow: **Enter your budget → Set your goal → Compare up to three suitable plans → Select and inspect a plan → Download or save → Update progress → Review your experience.**

| Page / tool | What it does | First release? |
|---|---|---|
| Home | Explains the promise with LKR examples and a clear “Plan my goal” action | Yes |
| Budget & goal planner | Income, costs, buffer, contribution, starting balance, target and deadline | Yes |
| Goal results | Target date, required contribution, amount contributed versus modeled growth, editable assumptions | Yes |
| Emergency reserve & debt planner | Reserve size and cash-flow impact; transparent debt-first scenarios | Yes |
| FD / savings comparison | Verified product cards with conditions, rates, payout basis and source dates | Yes |
| FD ladder calculator | Separate deposit batches with their own maturity dates and renewal assumptions | Yes, after core accuracy checks |
| Progress dashboard | Actual balance/contributions versus the saved forecast; missed-month adjustments | Yes, simple guest version |
| Profile & preferences | Optional private photo/name, Sinhala/English/Tamil, theme and relevant planning preferences | Yes, signed-in version |
| Unit-trust explorer | NAV dates, fund categories, common-period performance, fees and withdrawal rules | Phase 2 |
| Gold calculator | Purity/weight valuation and actual buy-versus-resale break-even | Phase 2 |
| Stock research / watchlist | Disclosures and dated market data; portfolio scenarios | Phase 3 |
| Learning guides | Original Sri Lankan examples reviewed for accuracy | Yes |
| Methodology & sources | Calculations, product coverage, data freshness and corrections | Yes |

Keep account creation optional initially. A guest can calculate without entering a name, NIC or bank credentials. Show a clear saving choice; avoid storing sensitive finance inputs in shared URLs or advertising/analytics payloads.

## 7. Daily updates: realistic data plan

“Checked today,” “effective from,” and “market observation date” are separate fields. A rate published in June can still be in force in October, but fetching its page today does not make its effective date October.

| Data | Proposed source | Update policy | Dependency / limit |
|---|---|---|---|
| Deposit rates | Official bank pages, provider-approved feed, verified admin entry | Check daily; publish changes after validation | Parsing terms and product conditions vary; a public page is not proof of redistribution rights |
| Fund NAV / unit prices | Fund managers; UTASL as a cross-check | After each provider publishes a business-day observation | Preserve actual NAV date; confirm usage rights and fund distribution adjustments |
| Historical fund performance | Manager reports / UTASL | According to reporting frequency, often monthly | Never label monthly YTD reports a daily live yield |
| Treasury quotes | Bank / primary dealer feed | At quote frequency with expiry and settlement date | Auction averages are not automatically executable retail quotes |
| Gold benchmark | CBSL gold reference and permitted FX feed | Business-day reference updates | Benchmark is not a jeweller's executable buy/sell price |
| Jewellery / bullion quotes | Participating dealers | Quote-specific timestamps | Purity, weight and resale spread must be explicit |
| Shares / index | Approved CSE, broker or market-data supplier feed | Start with end-of-day data; live only after an appropriate feed agreement | No free authorized redistribution API was verified |
| Inflation / tax rules | Official statistics and IRD notices | On publication; version changes | Do not pretend these change daily |

Use Asia/Colombo time and the relevant holiday/trading calendar. Do not synthesize new observations on weekends or closed-market days. CSE's own app offers real-time information, which is not evidence that another site can freely redistribute the feed. [8]

CBSL's gold figure is derived from international USD gold and an indicative USD/LKR exchange rate at the start of a business day. Label it a reference value. Jeweller prices, making charges, purity and buyback spreads differ. Pawning values and gold-loan interest are lending terms, not investment returns. [12]

Data flow: **Approved source → Retrieve → Parse and normalize → Validate → Review exceptions → Publish version → Recalculate selected scenarios.**

On a failed retrieval, keep the last valid observation with its real date. Do not overwrite it with zero or relabel it current. A stale or unverified product must not appear as today's top-ranked verified offer. Retry, alert the administrator and show the coverage limitation.

## 8. Required product data

Each product record needs provider name, category, regulator/registry link where relevant, currency, eligibility, minimum initial investment, top-up minimum, maturity, payout method, raw rate, rate basis, quoted AER, performance start/end dates, whether fees/taxes are already reflected, withdrawal terms, source URL, provider observation date, effective date, last checked timestamp and validation status.

Store data versions and retain a source extract/hash for audit subject to permitted use. Unknown is a valid state. A saved plan preserves its original assumptions and data version; offer a separately identified recalculation when rates change.

## 9. Calculation requirements

For a simple constant-return illustration:

```
r = (1 + effective_annual_return)^(1/12) - 1
FV = starting_balance * (1+r)^n
     + monthly_contribution * ((1+r)^n - 1) / r
```

Contributions are at month-end. At zero return, use `FV = starting_balance + monthly_contribution * n`. Required contribution for a deadline is `(target - starting_balance*(1+r)^n) * r / ((1+r)^n - 1)`, clamped to zero where the starting funds already achieve the target under the selected scenario. The target-month result is the first whole month whose projected balance reaches the target.

Production calculations need separate engines for actual FD maturities, monthly paid-out interest, reinvestment, variable fund returns and share/gold valuations. A monthly contribution cannot simply be added to an existing locked FD unless its terms permit top-ups. AER comparisons often imply reinvestment at the same rate; future rollover rates must remain explicit assumptions.

Model monthly contributions, missed contributions, withdrawals, changing rates, contribution increases, fees and applicable tax events. Keep full calculation precision, then format LKR for display. Distinguish capital supplied by the user from returns.

For inflation-adjusted planning, either increase a target expressed in today's rupees by the selected inflation assumption, or show future balances in today's purchasing power. State which method is used. Real return is `(1+nominal_return)/(1+inflation)-1`.

Gold reference valuation: `USD_per_troy_ounce * LKR_per_USD / 31.1034768 * grams * purity_fraction`. Its inputs must use the same observation time where practicable. Calculate resale value separately using an actual or clearly assumed dealer bid; do not promise recovery of jewellery making charges.

The IRD's March 2026 notice describes eligibility for a resident individual's bank-interest self-declaration where total assessable income is LKR 1.8 million or less and no taxable income is expected. Salary alone does not establish eligibility. Tax rules must be effective-date versioned and specific to the asset/investor; do not subtract a blanket tax percentage from all returns or double-count costs already included in fund NAV. [13]

## 10. Explainable outputs

Show a feasibility assessment, affordable contribution, estimated date and the assumptions used. Offer user-adjustable low/base/high scenarios as illustrations, without calling them statistical confidence intervals.

Examples of useful stress scenarios: lower future renewal rates, three missed contributions, a salary reduction, an early withdrawal and an illustrative 30% equity drawdown. The 30% figure is a stress assumption, not a prediction.

An optional AI explanation can explain deterministic results in Sinhala, English or Tamil, using only verified product records and reviewed financial terminology. Core interface translations must come from reviewed language catalogs rather than ad hoc AI output. It must not invent rates, guarantee future outcomes or produce unsupported securities recommendations.

## 11. Implementation and release sequence

Suggested stack: responsive TypeScript/React frontend, server-side calculation and comparison services, PostgreSQL for products/versions/plans, scheduled ingestion jobs, and an administrator review screen. Keep the calculation engine independent of the UI and the data feeds. Maintain versioned planning rules with review ownership.

| Phase | Deliverable | Release gate |
|---|---|---|
| 1: Secure foundation | Mobile-first trilingual budget/goal tools, up to three eligible plans, verified deposits, localized PDF/CSV, secure Google/password authentication and MFA, private profile/photos, admin review, genuine reviews and progress; restrained motion | Calculation, authorization, recovery, media/export privacy, all three languages, accessibility and mobile checks pass; source/regulatory scope reviewed |
| 2: Expanded comparisons | Approved recurring updates, fund NAV/history, fees, gold reference and dealer quote support | Source access/usage resolved; failures and stale observations handled; comparisons use common periods |
| 3: Market research | Approved CSE data, portfolio/watchlist, corporate disclosures; adviser-assisted service if appropriate | Market-data rights and service regulatory position established; no misleading live label |

No reliable budget or duration estimate is available without development capacity, provider access and a defined implementation scope. Source maintenance and permitted market-data access are the key dependencies.

## 12. Acceptance checks

- Independently compare compound-interest results with iterative month-by-month accumulation; verify the salary example above.
- Cover zero rates, negative-return scenarios, starting target already achieved, zero contributions, infeasible deadlines and invalid amounts.
- Verify beginning/end-of-month contribution timing, FD interest payouts, non-top-up products, reinvestment and early exits.
- Keep nominal annual rate, AER, 30-day annualized return, YTD return and price movement separately typed. Never silently rank them together.
- Check minimum deposits, balance tiers, age eligibility, payout choices, unknown conditions and currency units.
- Verify fee/tax treatment, including costs reflected in fund NAV; avoid double deductions.
- Simulate a changed page, missing rate, conflicting date, delayed NAV, weekend and failed source. Old data must not become a fresh quote.
- Confirm saved forecast versions remain intact, sensitive inputs are excluded from analytics, and users can remove saved data.

## 13. Revenue and content

Offer free core calculators and original guides. Potential later revenue: premium multi-goal tracking, clearly disclosed sponsorships or provider referrals subject to applicable rules. Do not let commission determine a supposedly neutral ranking.

The application must fully support Sinhala, English and Tamil. Google currently lists English and Tamil among supported AdSense content languages; Sinhala is not listed. Eligible public English/Tamil educational pages may carry ads subject to approval, while Sinhala-only pages must not load Google ads under the current language policy. Private profile/dashboard/security/report pages remain ad-free in every language. Advertising eligibility must never restrict Sinhala users' access to planning tools. Approval and income are not guaranteed. [14]

Original guide topics: saving LKR 1 million from a salary; FD maturity versus monthly payout; AER explained; bank money-market accounts versus unit trusts; gold purchase and resale costs; emergency savings; and how tax/inflation affect goals. Publish named authors/reviewers, sources, corrections and substantive explanations rather than thin pages generated for every salary amount.

Track completed plans, calculator comprehension, repeat progress updates, source coverage and correction frequency. Validate organic traffic and actual advertising revenue before forecasting profitability.

## 14. Three investment-plan choices

Present **up to three suitable plans**, not the same three investments for every person. The user chooses after comparing cash flows, risks and access conditions. These are proposed product-design labels, not preapproved portfolios or personal investment advice.

| Plan label | Purpose | Candidate components, subject to suitability | Key limitation |
|---|---|---|---|
| Capital Preservation | A defined goal with relatively limited tolerance for losses | Accessible reserve plus eligible bank deposits / maturity-matched Treasury securities | Inflation, renewal rates and early-exit conditions affect the result; the label is not a no-loss guarantee |
| Flexible Savings | Regular contributions with a stronger need to access money | Appropriate bank savings products and eligible money-market funds | Fund returns and credit/liquidity exposure differ from bank deposits |
| Long-Term Growth | A longer goal and ability to absorb losses | A reviewed combination of cash/fixed income and diversified equity exposure; optional gold comparison where relevant | Capital can fall and the goal date can move; exact allocations need sufficient user information and regulatory review |

The three labels are display templates. Multiple conservative alternatives can fill all three slots when growth exposure is unsuitable. If only one or two defensible plans exist, show those and explain why other slots are unavailable. If no plan fits, return a budget/goal adjustment path.

Do not create fixed allocations such as “everyone should put 30% into stocks.” Do not place direct stock buy/sell recommendations in the public launch until the necessary adviser arrangement and regulatory scope are established.

### Selection rules

Apply hard eligibility gates first: product availability, verified source, currency, minimum investment, contribution compatibility, user eligibility, maturity/access needs, loss capacity and acceptable conditions. Reserve and debt allocations must not be counted again as goal investments.

For surviving plans, compare affordability, deadline fit, liquidity, loss exposure, diversification, fees/taxes and source completeness. Publish the criteria and version. When an expected-return model is used, show the assumptions and stress outcomes; historical returns are evidence, not forecasts. User preferences can select a trade-off such as access versus maturity. Sponsorship and review stars must not alter financial suitability.

Deduplicate options that differ only in name. Show the covered providers and number of products checked; never imply a whole-market search when coverage is limited. Recalculate on substantive input changes and preserve the user's prior selected version.

### Each plan card must show

- Plan name, suitability explanation and material reason an alternative may be less appropriate.
- Monthly contribution, initial amount, target/deadline, projected balance and required contribution where applicable.
- Candidate products, allocation amounts if reviewed, minimums and whether monthly top-ups are possible.
- Nominal/AER/historical return labels; current contracted period versus future assumptions; fees, tax treatment and withdrawal timing.
- Scenario comparison, potential capital loss, emergency-fund separation and any unresolved information.
- Effective date, observation date, last checked, source links, coverage limitations and ranking-method version.
- Actions: Compare, View details, Select plan, Download PDF and Save to dashboard.

Selecting a plan records a planning choice. It does not buy a product, open a brokerage account or transfer money. Product application links open the official provider destination; label outbound referrals and verify destination URLs.

## 15. Downloadable plans and portfolio lifecycle

**PDF is the default user plan download. CSV exports the monthly schedule.** Markdown exports can be optional for advanced users; the website development specification remains a separate document from a user's financial plan.

The PDF must include the goal and budget summary, selected plan, alternatives compared, contribution schedule, principal versus modeled return, fees/tax/inflation assumptions, stress scenarios, withdrawal rules, dated source references, calculation version, plan version and generated-at timestamp. A cover should be useful and brief, not consume a page with decorative art. Offer Sinhala, English and Tamil report languages; use appropriately licensed embedded fonts and a shaping-capable renderer supporting Sinhala and Tamil. Provide an accessible table alongside charts. Changing report language must not change the calculation.

Guest users can calculate and download without registration; use a narrowly scoped temporary guest session and only its own data. Sign-in is required to persist a plan, sync devices, receive alerts or submit a review. Importing a guest plan into an account requires explicit consent and a server-validated calculation.

Authenticated exports require owner authorization at request time and download time. Keep temporary files private, disable public indexing and shared caches, use short-lived download links and delete temporary exports on a defined schedule. Never expose the plan through a guessable public URL. Generate reports from a validated snapshot; a rate update during export must not create a mixed-date report.

The export renderer must not fetch arbitrary user-provided URLs or run embedded scripts. Sanitize names/comments and escape HTML. CSV must neutralize spreadsheet-formula injection, including cells starting with dangerous formula prefixes. Rate-limit expensive export jobs, cap rows/file sizes and make retries idempotent. A report error leaves the saved plan intact.

Lifecycle: **Draft → Selected → Active tracking → Completed / Paused / Archived.** “Completed” means the user's recorded goal balance reached the target, not verified provider performance. Allow user corrections with history and separate actual values from projections. No hidden background changes to selected allocations.

## 16. UI / UX specification

Visual direction: approachable, professional Sri Lankan finance product with natural photographs of everyday family and working life. Use warm ivory/light surfaces, deep navy text and restrained teal/emerald actions. The photos should make the product relatable; clear calculations and transparent sources establish credibility. Strong contrast and clear numbers matter more than decorative animation. Avoid expensive lifestyle promises, fake profitability badges or invented bank endorsements. Bank screenshots supplied by the user are composition references, not templates to copy or evidence of a partnership.

Suggested design tokens:

| Token | Starting value / rule |
|---|---|
| Main ink | #0B1825 |
| Main background / light surface | #FAF8F3 / #FFFFFF |
| Primary action | #087F5B, with contrast-verified foreground |
| Secondary surface / accent | Soft teal #E8F2EE; gold is optional minor decoration only |
| Typography | Readable, licensed fonts tested in Sinhala, English and Tamil; tabular numerals for currency |
| Layout | 8px spacing rhythm; 16–24px card padding; mobile gutters of 16px as a starting value |
| Motion | Short functional transitions; respect reduced-motion preference |

Light theme is the default. Optional dark mode must use deliberately tested surfaces, not invert photographs. The desktop results page has a summary above up to three comparison cards and a detailed comparison below. On mobile, show all available plans as stacked cards with the same core fields; a separate detailed comparison can use an accessible contained table. Never hide the third option inside a swipe-only carousel. Keep the selected plan and its assumptions visible near the download action.

Desktop hero: text/primary action on the left and the family image on the right, with generous spacing. Mobile hero: real HTML heading, short explanation and primary action first; the photograph occupies a separate responsive frame below. Do not overlay required text or controls across faces or visually busy parts of a photo. A user must understand the product even when an image has not loaded.

Homepage order: navigation → focused hero → interactive calculator entry → verified product explorer → how planning works → tools/learning → published user reviews → source/methodology links → footer. The review section is near the end as requested; use only approved genuine reviews. Until real reviews exist, show an honest empty state.

Dashboard: goal progress, this month's contribution, original forecast versus actual balance, source-change notification and clear next action. Security settings: sign-in methods, MFA/passkeys, recovery codes, sessions/devices, recent security events, export and delete account.

Build a distinct admin layout focused on data freshness, pending approvals and exceptions rather than decorative investing visuals.

Target WCAG 2.2 AA and verify it; do not claim conformance from design alone. Use visible labels, keyboard navigation, meaningful focus states, text error explanations, sufficient contrast and accessible tables for charts. Starting touch-target design is at least 44px where practical. Preserve usability at zoom and on narrow screens. Never convey risk only by red/green. [S8]

LKR inputs must support clear thousands separators and unambiguous decimals; explain gross versus net income. Sinhala, English and Tamil are supported launch languages for the user application, including security and report flows. Use professionally checked financial terminology and native labels: සිංහල · English · தமிழ். Avoid language mixing that changes a product's meaning. Full localization requirements are in section 29.

Every workflow needs loading, empty, validation-error, offline, expired-session and stale-data states. Do not show seeded sample figures as live rates. Performance targets: measure core web vitals on realistic Sri Lankan mobile connections, keep decorative images off critical calculator paths, and optimize the hero before release.

## 17. Authentication and account security

Use a maintained identity service or framework with documented Google OIDC, MFA, recovery, session revocation and server-side assurance checks. Select the provider against these requirements rather than assuming a familiar brand implements everything automatically. Application authorization remains our responsibility.

### Sign-in methods

Offer Google sign-in prominently, email/password as an alternative and passkeys where the chosen identity system supports them. Google login must use Google's official consent/authentication flow. Request only identity scopes needed for sign-in; do not request Gmail, Drive, bank access or unrelated permissions.

Validate the identity response on the server: signature, issuer, audience, expiry, relevant authorized-party value and request binding. Use stable issuer/provider subject identifiers, not email alone, for account identity. State/nonce protections and registered redirect URIs must match the selected integration. Never merely decode a JWT and trust it. [S2]

The website never collects, stores or changes a Google password. Google account password/2-Step Verification settings are managed at Google; provide clearly labeled official account-settings links. Google Password Manager can generate/store a user's local website password on their device; our site must support autofill and paste.

Do not assume every Google sign-in proves MFA occurred. Enforce app-managed step-up or a verified supported assurance mechanism for protected actions. Social-account linking/unlinking requires reauthentication and verified control of both methods; matching email addresses alone is insufficient.

### Local password policy

Project policy: minimum 15 characters for local passwords; permit at least 64 characters, spaces and password-manager-generated values. Block common/compromised passwords. Avoid arbitrary composition rules and scheduled 30/90-day password changes; require change for suspected compromise and support user-requested changes. Never silently truncate a password or forbid paste. These principles follow current NIST guidance; they do not constitute a formal NIST certification. [S1]

Use the identity provider's secure verifier storage. If self-hosting is necessary, use a maintained password library and a reviewed salted, memory-hard scheme such as Argon2id with cost tuned for the deployment; never plaintext, reversible encryption or fast general-purpose hashes. Keep any pepper outside the database and record algorithm/version for upgrades. [S3]

### MFA, passkeys and recovery

Require phishing-resistant authentication for administrators, preferably user-verifying WebAuthn passkeys/security keys. For regular users, offer passkeys and TOTP authenticator MFA. Require step-up for changing sign-in methods, disabling MFA, changing email and account deletion. An email-verification message is not the same as an independent second factor.

If TOTP is supported, protect its secret with managed encryption, limit attempts and prevent accepted-code replay. Generate one-use recovery codes, show them once, store only secure verifiers and permit replacement after reauthentication. Regeneration invalidates previous codes. Provide a tested recovery path that cannot bypass mandatory admin assurance through a weaker fallback. Notify the user about authenticator changes. [S4]

### Limited login attempts

Implement distributed server-side throttling across account, IP/network and suspicious-device signals. Proposed starting policy, to tune with production evidence: after five failed password attempts in a rolling 15-minute account window, introduce progressively increasing cooldown/challenge and notify on sustained suspicious activity. Apply separate limits to OTP, reset, verification and recovery endpoints. This is a project policy, not an OWASP-mandated numeric threshold.

Do not permanently lock an account after a few failures or let reset-email requests disable it. An attacker must not be able to deny service by repeatedly submitting a victim's email. Use generic responses and a safe recovery route; CAPTCHA is supplementary, not the sole control. Shared NATs and mobile networks require careful tuning. [S5]

### Password change / reset

Changing a local password requires recent authentication and the appropriate second factor when enrolled. Forgotten-password flows use generic responses, throttled email delivery and cryptographically random, short-lived, single-use tokens bound to the account. Store token verifiers; avoid token leakage through URLs/logs/referrers. Proposed expiry: 15 minutes, subject to usability testing. After reset, revoke existing sessions and notify the user; do not automatically log them in. Google-only users should be directed to the correct provider recovery route without leaking account existence. [S6]

### Sessions

Use TLS, Secure/HttpOnly cookies and an appropriate SameSite policy tested against the chosen Google callback flow. Prefer server-revocable sessions; rotate identifiers after login and privilege changes, and protect state-changing endpoints against CSRF. Do not put persistent auth bearer tokens in browser localStorage.

Starting project timeout policy: regular session 30-minute idle / 24-hour absolute; admin 15-minute idle / 8-hour absolute; recent step-up at most five minutes old for protected operations. Any remember-device flow must be separately designed and approved in security review. Enforce expiries on the server, display warnings where useful and do not count background polling as deliberate activity. [S7]

Provide “log out this device” and “log out all devices.” Revoke sessions when roles change, accounts are disabled or compromise is suspected. App logout does not log the user out of their entire Google account.

## 18. Authorization, privacy and threat controls

Roles: user, support agent, review moderator, data editor, data approver, financial-content reviewer, security administrator and owner. Role grants are invitation-based and audited. No self-service admin signup, client-controlled role flags or hard-coded default administrator password.

Enforce least privilege, deny-by-default and resource ownership on every server request, including downloads, background jobs and realtime subscriptions. UUIDs make discovery harder but do not replace authorization. Database row-level controls are defense in depth, not a substitute for service checks. [S9]

| Threat / missing requirement | Required control |
|---|---|
| Another user reads or exports a plan | Owner checks for plans, revisions, export jobs and files; cross-user tests |
| Review XSS or malicious export text | Output encoding, safe plain-text reviews and isolated renderer |
| SQL injection / mass assignment | Parameterized queries, schemas, explicit writable fields and server-owned roles |
| Forged data source / malicious URL | Allowlisted provider sources, safe parser, restricted worker egress and no user-controlled fetch URLs |
| Stolen sessions / CSRF | Cookie protections, rotation, server revocation and CSRF defenses |
| Feed tampering / misleading top plans | Versioned source evidence, anomaly quarantine, approval separation and rollback |
| Administrator abuse | Limited roles, step-up, protected audit log and dual approval of material financial changes |
| Credential stuffing / export floods | Layered throttling, bounded jobs, monitoring and security alerts |
| Sensitive data reaches ad networks | No ad/analytics scripts on private dashboards, security pages or reports; sanitized public analytics |
| Dependency or secret compromise | Supported dependencies, scanning, secret manager, least-privilege service credentials and patch ownership |

Collect only what is needed for planning. Default review display is a user-selected public alias; do not expose salary, exact goal, legal name, email or account activity. Keep finances out of URLs, logs, crash reports and support screenshots by default. No NIC, bank password or banking credentials in the initial scope.

Use encryption in transit and at rest, managed keys, restricted backups and an explicit retention/deletion policy. Record consent for optional cloud saving, reminders and public reviews separately. Account deletion should cover active data and queued jobs, with disclosed handling for backups and legally necessary records. Review current Sri Lankan privacy obligations, cross-border processors and consumer/investment-advice requirements before public launch; this specification does not assert a legal-compliance certification.

Do not promise “100% secure” or display unearned certification badges. Make a security contact and vulnerability-reporting process available. Users can see meaningful security events without exposing internal anti-abuse details.

## 19. Admin panel and financial governance

| Admin area | Capabilities | Restrictions |
|---|---|---|
| Overview | Freshness coverage, ingestion failures, pending changes, support queues | Aggregate metrics; no unnecessary finance exposure |
| Products & sources | Add/edit providers, minima, fees, conditions, source rights and schedules | Data editor drafts; approver publishes material changes |
| Plan rules | Maintain eligibility, comparison criteria, assumptions and methodology versions | Financial review + second approval; no silent live changes |
| Feed monitoring | Preview differences, quarantine anomalies, retry jobs, pause sources | Immutable observations; failed fetches cannot zero valid rates |
| Users & support | Disable compromised accounts, initiate safe recovery, view support scope | No viewing passwords/TOTP secrets, impersonation or unrestricted exports |
| Reviews | Moderate, publish, redact with history, respond, handle appeals | Cannot invent positive reviews or alter star ratings secretly |
| Learning content | Draft/review/publish original articles and corrections | Reviewer attribution and source records |
| Audit & incidents | Inspect authorized events, revoke sessions, coordinate recovery | Protected logs; restricted retention and export |

Material product/ranking changes use draft → validation → independent approval → publication → audit. A publisher cannot approve their own change. A solo-operator deployment needs a contracted second reviewer or limits publication to independently validated feed rules; it must not advertise dual control while one person bypasses it.

Log actor, action, resource, timestamp, reason and redacted before/after values. Send audit events to a separately protected append-only destination. Never log passwords, recovery tokens or full private financial inputs. Define rollback to a prior approved product/rule version without erasing the history.

Support access should be narrowly scoped and time-bound. Disabling a compromised user must preserve their data, notify appropriately and invalidate sessions. New privileged accounts require invitation, assurance enrollment and independent review.

## 20. User reviews, feedback and completed-plan reviews

Support separate review types: **website/tool experience** and **provider/product experience**. Do not imply that saving a plan verifies the user invested with a provider. “Verified planner user” means authenticated use of a relevant planning workflow; a provider-investor verification badge requires separate credible evidence and privacy controls.

Invite an optional review after a useful planning session or when a tracked goal is completed. Fields: review type, 1–5 stars, title/comment, optional product link, optional display alias and publication consent. Tell users not to include sensitive financial details.

Use pending → approved / rejected / flagged / withdrawn states. Allow author edits, withdrawal and reporting; edits return to moderation when material. Rate-limit submissions and prevent repeated ratings from one account overwhelming a product. Moderation criteria should address spam, abuse, private data and unsupported claims while retaining fair criticism. Keep an appeal/correction route.

Homepage review cards display actual rating, date and approved excerpt. Aggregate ratings must disclose the review count and distinguish review types. Do not prefill testimonials, purchase favorable reviews, show fake completed goals or create fabricated investor results. Provider responses are labeled and cannot overwrite the reviewer.

Reviews are subjective experience, not evidence of future return, solvency or financial suitability. They never influence the investment eligibility gates or conceal unfavorable source data.

## 21. Architecture, entities and endpoints

Reference architecture: responsive web client → authenticated backend services → PostgreSQL/private object storage. Separate calculation/ranking modules, identity integration, export worker, ingestion worker and admin publication service. Put a CDN/WAF before public endpoints and a distributed rate-limit store behind them. Use managed infrastructure where possible; choose current supported versions at build time and lock dependencies.

Browser inputs and cached financial data are untrusted. The backend validates every saved/exported calculation, authorizes every resource and signs/verifies the selected identity integration. Service secrets never ship to the browser.

Core entities:

| Entity | Required relationship / invariant |
|---|---|
| User / ExternalIdentity | Internal user ID; unique provider issuer+subject; verified linking history |
| UserProfile / Preferences | Owner, display name, preferred locale/theme and optional private photo; financial fields remain scoped to planning inputs |
| MediaAsset | Owner, purpose, validation state, private derivative references and deletion status; no public exposure by default |
| Session / Authenticator | User ownership, assurance and expiry; credential material handled by identity service |
| Goal / Budget | Owner, currency, input version, separate reserve/debt amounts |
| Product / ProductObservation | Provider, source, condition/rate basis, effective/as-of/check dates, validation version |
| RuleVersion / ComparisonRun | Immutable rules, eligible inputs, covered providers and reasons for exclusion |
| Plan / PlanRevision | Owner, selected comparison, model version, original forecast and user-approved revisions |
| Contribution / BalanceEntry | User-recorded actual values and correction history |
| ExportJob | Plan revision, owner or guest capability, expiry and private output reference |
| Review / ModerationEvent | Author, type, publication consent, status and change history |
| AdminApproval / AuditEvent | Independent actor where required; protected publication and redacted audit trail |

Illustrative endpoint contracts, to implement with documented schemas:

| Endpoint group | Authorization / behavior |
|---|---|
| `POST /api/calculate`, `/api/compare` | Public bounded inputs; deterministic result; up to three eligible plans; rate limits |
| `GET /api/products`, `/api/data-status` | Public approved data only; coverage, dates and status included |
| `POST /api/plans`, `GET/PATCH /api/plans/:id` | Signed-in owner; version check prevents lost updates |
| `POST /api/plans/:id/contributions` | Owner; idempotency prevents duplicate entries |
| `POST /api/exports`, `GET /api/exports/:id` | Owner/guest scope; private revision and expiring output |
| `POST/PATCH /api/reviews` | Verified signed-in author; consent and moderation workflow |
| `GET /api/reviews` | Approved public fields only |
| `/api/account/security/*` | Identity-backed flow, CSRF and step-up on protected changes |
| `/api/admin/*` | Correct role, current assurance, resource policy and approval checks |

No frontend-only admin protection, unauthenticated write endpoint or public service-role key. Prefer schema-generated contracts, standard authorization middleware and documented errors. Never expose raw ingestion responses with credentials.

Live presentation should show approved current observations using polling or server-sent events at a sensible frequency. It cannot refresh faster than the upstream data meaningfully changes. Show market-closed, delayed, reference-only, stale and verified states explicitly. Feed a single approved snapshot into each comparison.

## 22. Operations, security verification and release criteria

Use separate development, staging and production environments; synthetic test accounts and finance inputs in staging. Restrict database/network access, enforce security headers/CSP suitable for the chosen identity flow, and limit third-party scripts. Scan code, dependencies and secrets in CI. Protect deployment permissions and review migrations with rollback plans.

Before production, map applicable controls to OWASP ASVS 5.0.0, with Level 2 as the proposed verification target for accounts and private financial planning data. Record actual requirement IDs from the standard when implementing; do not invent them. A mapping is not a passed audit. [S10]

Required release evidence:

- Calculation engine independently checked against month-by-month fixtures, including taxes/fees, deposit rollover and negative scenarios.
- Three-plan rules tested for zero, one, two and three suitable options; no forced risk escalation or duplicate offers.
- Identity validation, account linking, MFA/recovery, throttling, session revocation and protected-action step-up tested end-to-end.
- Cross-user and cross-role tests for every plan, export, review, admin action and realtime subscription.
- XSS, CSRF, injection, source-fetch/renderer SSRF, file/export abuse and signed-link replay tested appropriately.
- Dual publication approval and audit protection exercised, including rule rollback and compromised editor scenarios.
- Genuine-review moderation, rating aggregation and author privacy verified.
- Mobile, keyboard, screen-reader, Sinhala/Tamil font shaping, all three report languages, contrast and report-pagination checks completed.
- Approved source access/usage recorded; source outage and changed HTML cannot produce a fake fresh rate.
- Independent security review/pentest findings resolved according to severity and context before launch.

Define availability and source-freshness objectives separately. Initial proposed operations objectives: automated encrypted daily backups with additional point-in-time database recovery where available; recovery point objective one hour and recovery time objective four hours. These are goals to validate against purchased infrastructure, not guaranteed capabilities. Test restores before launch and periodically after launch.

Monitor suspicious authentication, admin changes, comparison anomalies, job failures and stale source coverage using redacted events. Set alert ownership and an incident playbook: detect → contain → revoke exposed sessions/keys → preserve evidence → correct data → communicate appropriately → recover and review. Notifications to users must be separately authorized and respect applicable requirements.

## 23. Delivery milestones and decisions still needed

| Milestone | Concrete output |
|---|---|
| A: Design and access | Mobile-first screens at 320/390/430px, tablet/desktop variants, people-image crop review, threat model, provider coverage, source permissions, identity-provider capability checklist |
| B: Accurate planner | Budget/goal logic, eligibility rules, three-plan comparison, deterministic scenarios, private PDF/CSV |
| C: Secure accounts | Google/password sign-in, app MFA/passkeys, recovery, sessions, private profiles/photos, ownership and privacy controls |
| D: Governed content | Admin roles, source publication/rollback, reviews, learning guides, source status |
| E: Verified public launch | Mobile acceptance matrix from section 28, security/calculation evidence, monitoring/restores, reviewed terms/privacy/methodology and genuine data |
| F: Market expansion | Fund/gold integrations followed by approved CSE feed and appropriately reviewed adviser features |

Need decisions at implementation: final brand/domain, hosting region and privacy arrangements, identity-service plan and supported assurance flows, contracted data providers, licensed/adviser scope, covered initial providers, budget, notification provider and maintenance owner. These choices do not prevent preparing this specification. No implementation schedule or provider-cost estimate is asserted without quotes.

If integrations are unavailable in a development preview, show explicitly labeled sample data or an unavailable state. A preview must never pretend that Google login, MFA, admin authorization, testimonials or live investment feeds work when they do not.

## 24. People-centered images and asset handoff

The selected assets are the latest original family and small-business photographs generated in this conversation. They are illustrative campaign images, not real customer testimonials, staff portraits, bank endorsements or screenshots of a built website. Earlier abstract artwork is not part of the default visual direction.

| Intended project asset | Role | Original supplied separately |
|---|---|---|
| `family-savings-hero.png` | Main homepage; family/education savings goals | `generated_images/exec-1590fa0f-210a-42de-acbe-089b809b2187.png` |
| `small-business-goals.png` | Business-goal section or relevant planning landing page | `generated_images/exec-4c82c6ef-3b84-4f9a-ac97-865eb830301b.png` |

Both original images are 1672 × 941 pixels. The Markdown file does not embed the image bytes. During project setup, place the supplied originals in the repository's asset directory under the intended project filenames. Conversation-local paths are not deployable asset URLs and will not exist automatically on another machine. Do not upscale and advertise them as genuine 4K originals.

### Composition and mobile treatment

The people occupy the right-hand side and the left contains space for desktop copy. On mobile, text belongs above the image in a solid surface, not across the subjects. Use an intentional separate image frame, initially 3:2, with a crop chosen per asset. Maintain every important face, plausible framing of hands, and a useful view of the family activity. Do not force these wide images into tall 9:16 backgrounds.

Begin testing with the original full frame, then adjust `object-position` toward the subject if needed. For the family, ensure mother, father and child remain visible; for the shop owner, preserve the face and enough context to understand the scene. Crop values are design starting points, not verified universal settings. If a requested frame cannot preserve the subjects, retain the full image or commission a separate mobile composition rather than hiding a person.

Use semantic images with a meaningful short description when the photograph adds information; use empty alt text when it is purely decorative and repeats adjacent content. Keep rates, headings, buttons, charts, logos and financial claims as real accessible UI. Never label the generated subjects as actual investors or place their faces beside a fabricated review.

### Image delivery

Create responsive AVIF/WebP derivatives and a compatible fallback at implementation time, with `picture`/`srcset`/`sizes` selected for the actual layout. Preserve originals. Use width/height or aspect-ratio reservation to avoid layout jumps. Only generate sizes justified by the source resolution; useful starting widths are 480, 768, 1024 and 1600 pixels. [M1]

Proposed compressed delivery budgets: mobile hero around 150KB or less, desktop hero around 250KB or less, subject to face-quality review. These are engineering targets, not current measured file sizes. Avoid preloading both photographs. Prioritize the actual visible LCP image; do not lazy-load that element. Lazy-load genuinely below-fold supporting images. [M2]

The sign-in page should prioritize fast, readable authentication. A small companion photograph is optional on desktop and can be omitted on mobile. No large decorative image may prevent login, MFA or recovery from being usable.

### Recreation prompts and visual brief

Use the previously supplied bank screenshots only as general inspiration for approachable people photography; create new people and settings without copying logos, navigation or institutional branding.

**Family image brief:** original 16:9 editorial lifestyle photograph of a naturally smiling Sri Lankan mother, father and school-age daughter planning their future at a small table in a modest, tidy home. Soft cream walls, a simple wooden window, ordinary beige sofa, subtle teal clothing and warm daylight. A plain notebook and laptop suggest planning; no legible financial numbers or promises. People on the right, calm space on the left, realistic anatomy and natural skin texture; no logos, UI or fake endorsements.

**Small-business image brief:** original 16:9 editorial lifestyle photograph of a Sri Lankan small-business owner in a modest stationery/printing shop, relaxed at a simple counter with an unbranded laptop and notebook. Muted teal casual clothing, soft daylight, ordinary shelves and warm neutral surfaces. Person on the right, generous left-hand space, natural expression and realistic texture; no bank uniform, brand marks, fabricated performance claims or website controls.

## 25. Development brief and definition of done

Build the website against this full specification. Deliver complete responsive user and admin flows, real authenticated backend controls, reproducible calculations, approved dated sources and honest integration states. Implement the three-option suitability process before promising “best investments.” Preserve educational versus personalized-advice scope as reviewed.

Deliver source code, environment-variable template without secrets, database migrations, calculation/ranking documentation, source-adapter documentation, identity setup instructions, access-role matrix, automated meaningful tests, deployment/rollback instructions, backup/restore runbook and maintenance responsibilities.

Definition of done: a user on a supported phone or desktop, in Sinhala, English or Tamil, can calculate an affordable goal, understand and choose an eligible option, download the exact selected plan, securely save and track it, manage a private profile/account security and submit a genuine review; an authorized administrator can maintain approved data and moderate content without bypassing ownership, assurance or publication controls. Required security, correctness, localization and mobile acceptance evidence from sections 28–31 must exist before claiming production readiness.

## 26. Mandatory mobile-first interaction specification

Mobile is the primary design canvas. Design and review the 390px-wide layout first, ensure it works at 320px, then enhance tablet and desktop. A scaled-down desktop screenshot is not an acceptable mobile design.

### Responsive layout rules

| Viewport width, CSS pixels | Starting layout rule |
|---|---|
| 320–479 | One column, 16px gutters, compact header, stacked plan cards, full-width primary actions |
| 480–767 | One column with comfortable maximum form width; adapt spacing rather than stretching text |
| 768–1023 | Content-driven tablet layout; use two columns only where labels and controls comfortably fit |
| 1024 and above | Split desktop hero; up to three comparison cards; constrained content width |

These are project breakpoints, not standards imposed by device brands. Long Sinhala/Tamil labels, enlarged text and actual content can trigger earlier wrapping. Use flexible grids, `min-width: 0` where appropriate and wrapping currency values. Do not hide overflow to conceal broken layouts. The body should not require horizontal scrolling; a meaningful detailed data table may have its own clearly indicated scroll container and accessible alternative. [M3]

### Navigation and homepage

- Header: readable brand, an accessible menu button and one concise sign-in action. Put secondary links and language/theme choices in the menu rather than crowding a 320px row.
- Menu: proper focus management, Escape/back dismissal, accessible labels and restoration of focus; no gesture-only controls.
- Homepage sequence: heading → brief purpose → “Plan my goal” action → separate family photo → calculator entry → verified products/tools → how it works → genuine reviews → methodology/footer. A short secondary action can jump to tools.
- Keep the main call to action early at normal text size; do not force a large image, multi-screen animation or marketing carousel before it. Do not cap hero text height when users enlarge fonts.
- Supporting business photography belongs in the business-goal section, not an automatically rotating second hero.

### Calculator and onboarding

Use a short four-step flow: (1) goal and starting balance, (2) income/expenses/debt, (3) deadline and affordable contribution, (4) liquidity/risk and review. Show progress, Back and Next, allow corrections, and explain why each material input matters. Only advance when required fields are valid; identify the exact problem beside the field and in a focused summary.

Offer direct editing for experienced users without maintaining a second contradictory calculation model. User-entered contribution and the affordable budget contribution must be distinguishable; alert when the former exceeds the latter. Do not force a growth investment because a user sets an aggressive date.

Use visible labels, concise help, 16px or larger input text as the starting design, appropriate numeric keyboards and a normal text alternative for values that cannot be entered with a device's keyboard. Currency units stay visible. Avoid making sliders the only way to enter money or risk preferences. Preserve typed values through validation and browser Back; do not reformat the field on every keystroke in a way that moves the cursor.

Guest drafts stay in memory by default. Offer explicit save-on-this-device consent if persistent storage is provided; warn about shared devices and provide clear removal. Authenticated cloud saves use the private owner-controlled workflow. Returning from Google authentication must not lose the calculation or silently publish it.

### Three-plan results and selection

Show the goal summary and feasibility before the cards. Every mobile card displays the same core fields: name, suitability reason, contribution, projected date, return basis, key risk, withdrawal timing, fees/conditions and source freshness. Additional details may expand inside each card but must remain keyboard/screen-reader accessible.

Clearly mark selection with text and state, not color alone. Provide all available cards in normal page flow; no swipe-only third option. Never conceal material risks inside an accordion by default. The comparison action can open a full-screen accessible comparison view, with stacked attributes as the preferred narrow-screen presentation.

Only use a sticky bottom action when it materially helps selection/download. Reserve space for it, respect device safe areas, and keep focused fields/errors above it. Hide or reposition it when the virtual keyboard would obstruct the active input. Do not stack bottom navigation, cookie banner, chat bubble and sticky action over one another. Important actions remain accessible when sticky behavior is disabled.

### Dashboard, charts and progress

Order: goal balance and progress → this month's contribution → next action → actual-versus-forecast → product/source changes → history. Put contribution entry ahead of large decorative charts. Display full currency values and periods; do not substitute unlabeled abbreviations such as “1M” where misunderstanding is possible.

Charts need a readable text summary and accessible value table. Downsample long histories for display without changing calculations. Tooltips cannot require hover; offer tap/focus equivalents. Use clear axis labels and distinguish user contributions from investment growth. Realtime updates must not jump scroll position, steal focus or silently change a selected plan.

### Sign-in, MFA and downloads

Sign-in and security screens are one-column forms with visible labels, autofill, paste and password-manager support. Google sign-in uses the supported secure redirect/popup flow tested on mobile; do not open it inside a custom insecure webview. OTP entry supports paste and accessible correction, and does not expose secrets in analytics. Recovery codes should be readable and explicitly saved by the user; never automatically put them on the clipboard.

After exporting, show clear generating/ready/failed states and a retry that does not duplicate saved entries. Test PDF opening/downloading in iOS Safari and Android Chrome. Keep Download PDF and Download CSV distinct; offer a browser-compatible fallback when the normal download opens a preview. Sharing is user-initiated and must not turn a private plan into a permanent public link. Avoid filenames containing salary, email or other private values.

### Reviews and admin on phones

Reviews: comfortably spaced cards, actual date/count/rating, short excerpt and “Read more”; no automatic motion or hidden negative reviews. Review submission fits one column, with labeled star controls and publication consent.

Admin: prioritize feed status and pending work as cards; retain complete edit/approval views. Editors must be able to inspect changed source values and dates without horizontal page overflow. If a complex task genuinely needs a wider screen, explain that limitation and support read-only inspection; do not display a tiny unusable desktop panel. Server authorization and approval separation are identical at every viewport.

## 27. Gaps corrected and product completeness requirements

| Gap identified | Required resolution |
|---|---|
| Earlier image direction did not match the user's bank-style human references | Main identity now uses original everyday family/business photographs; update hero, section imagery and asset briefs consistently |
| “Responsive” was stated without acceptance criteria | Section 26 defines each mobile workflow; section 28 makes device/accessibility evidence a release gate |
| Wide images could lose faces on phones | Use separate mobile frames and review each crop; preserve all important subjects; no forced portrait background |
| Plan choices could be visually hidden or confused with guarantees | Stack all eligible cards, use consistent fields, disclose risk and show zero/one/two-option states honestly |
| Login could interrupt an unfinished plan | Preserve a private draft through sign-in, obtain cloud-save consent and validate import server-side |
| Slower connections could cause lost inputs or duplicate saves | Use visible saving/error states, safe retry/idempotency, local calculation feedback and server validation when committing |
| Financial “live” labels might be misleading | Display actual observation time and covered sources; market-closed, stale and unavailable states remain explicit |
| Illustrative people might be mistaken for actual satisfied customers | Keep campaign imagery separate from reviews and performance evidence; no invented identities/testimonials |
| Multiple floating elements could block a phone screen | One coordinated overlay/action policy; reserve space and support keyboard/safe areas |
| Export may succeed on desktop but fail on a phone | Test native browser preview/download and provide clear fallback without weakening private access |

Add complete support and information routes: About, Contact/support, Privacy, Terms, methodology, data coverage/freshness, risk explanations, fee/tax assumptions, complaints/corrections and account-security help. Names and review credentials must be genuine. Clearly explain whether the site supplies education/comparisons or a separately reviewed adviser service; selecting a plan is not placing an investment.

Provide not-found, maintenance, disabled-account and interrupted-authentication screens with useful recovery actions. Source outages should degrade comparison availability without preventing access to existing private plans. A saved plan must retain its original forecast and offer an explicit updated calculation.

Treat network failure honestly: no successful-save message before server confirmation and no newly verified offer while offline. In-memory guest calculations can continue under the displayed assumptions, but official-data comparisons keep their last actual date/status. Do not cache private dashboards or sensitive exports in a public service worker/CDN. Any persistent offline financial data needs separate user consent and security design.

Plan reminders are optional, with separately recorded channel consent and unsubscribe controls. Do not schedule email, SMS or push messages merely because a person completed a calculator. Public analytics should measure workflow completion without collecting salary, debt, exact goals, free-text reviews or security secrets.

Accessibility, confidentiality and data accuracy remain requirements when changing layouts; none may be traded away to make the page look simpler.

## 28. Mobile acceptance, performance and handoff evidence

This document specifies the required checks; a written checklist is not evidence that a website has passed them. At implementation, record browser/device, viewport, language, flow, expected outcome, result and screenshot or test reference. Resolve material failures before release.

| Test group | Required coverage | Passing behavior |
|---|---|---|
| Narrow phones | 320, 360, 375, 390, 412 and 430 CSS-pixel widths | No body overflow, clipped values, missing cards or inaccessible controls |
| Larger layouts | 480, 768, 1024 and 1440 widths; portrait/landscape | Intentional adaptation, readable forms and complete navigation |
| Real mobile browsers | At least one actual Android/Chrome device and one iPhone/Safari device plus emulation | Calculator, Google auth, MFA, reset, PDF/CSV and private-session flows function end-to-end |
| Crop and loading | Family/business frames at all target widths; image missing/delayed | Important faces preserved; copy and actions usable independently of image |
| Keyboard and safe areas | Keyboard open, orientation change, browser bars and notched devices | Focused input and submit/back remain reachable; overlays do not cover content |
| Text/accessibility | 200% text enlargement, reflow at 320px equivalent, keyboard, TalkBack/VoiceOver, reduced motion | Meaningful order, labels, visible focus, usable charts and no required gesture-only action |
| Localization | All Sinhala/English/Tamil flows; switching mid-form, long labels, LKR/date formatting, reports | Correct wrapping, preserved inputs and equivalent calculations; no truncated risk/security explanation |
| Profile/photo | Upload, remove, ownership, malicious/oversized image, Google-photo consent and shared-device logout | Private validated images only; no automatic public profile or leaked financial details |
| Motion | Normal and reduced-motion settings; slow devices; focused forms | Optional smooth enhancement; equivalent function without motion and no focus/layout jumps |
| Financial results | Zero/one/two/three options, infeasible budget, long durations and large values | All states explained; full values/assumptions visible; no manufactured third plan |
| Connection failures | Slow mobile network, interrupted save/export, offline, expired session | Honest state, recoverable input, no duplicate writes or private-data leakage |
| Admin/reviews | Authorized and unauthorized users; approval and moderation on narrow viewports | Same server-side policies; genuine approved public content only |

Performance goals: LCP at or below 2.5 seconds, INP at or below 200ms and CLS at or below 0.1 at the 75th percentile, assessed for mobile and desktop separately when sufficient field data exists. These use current Core Web Vitals guidance and are targets, not achieved measurements. Use laboratory checks before launch and field monitoring afterward; one Lighthouse score is insufficient. [M4]

Keep large chart/animation/export libraries off the initial public page where possible, reserve image/ad space, and avoid third-party trackers on private screens. Optimize compression, cache headers for public immutable assets and loading order based on measured bottlenecks. Slow-device calculator interactions must remain responsive; a prettier photo must not block a critical form.

Handoff must include mobile screen designs for Home, calculator steps, results with three cards, plan details/download, dashboard, profile/photo settings, login/MFA/recovery, language switching, review submission and admin approval. Include all three user languages, empty/error/stale/offline variants, normal/reduced-motion states, asset crops and delivery sizes, responsive component rules, accessibility notes and the completed acceptance record. Do not describe the website as mobile-ready until these flows are actually verified.

## 29. Sinhala / English / Tamil language system

### Language switcher and persistence

Display the native choices **සිංහල · English · தமிழ்**. On desktop, use a compact, clearly labeled language control in the header. On mobile, keep the current choice discoverable in the menu/account control without overcrowding the top row. Use text rather than national flags for languages, and retain the selected label and keyboard focus.

The visitor's explicit choice takes priority. Otherwise use a saved account/guest preference; on a first visit, match a supported browser language and fall back to English. Users can change language at any time. Store only the non-sensitive locale preference in an appropriate preference setting; financial draft persistence follows the separate consent policy.

Proposed public route namespaces: `/si/`, `/en/`, `/ta/`. Switching preserves the same page, in-progress values, selected plan, authentication state and comparison snapshot. Validate redirect targets and locale values against an allowlist. Never encode income/debt or private plan data in the locale-switch URL. Changing language does not recreate accounts, reset consent or refresh a financial forecast silently.

### Coverage and terminology

Localize navigation, onboarding, calculators, plan explanations, risks/fees, buttons, validation, status messages, source labels, dashboard, profile, reviews UI, sign-in/MFA/recovery, help, privacy/terms and reports. User-generated review text stays in the author's language with a label; translations must be clearly marked and retain the original. Never impersonate a reviewer by silently replacing their words.

Use a reviewed shared glossary for annual rate, AER, historical YTD return, fee, tax, capital loss, withdrawal, emergency reserve and goal feasibility. Preserve official provider/product names and source links, adding explanations where helpful. Check that translation does not turn historical performance into a promise or remove a qualification.

Use typed message catalogs with interpolation/plural rules. Do not concatenate sentence fragments or inject unescaped user names into HTML. Validate missing keys and longer translations. Translate safety-critical explanations before launch; a missing risk/security translation produces a clearly identified fallback, never an empty message.

Set the actual document language and mark language changes within content for assistive technology. All three languages use left-to-right layouts; fonts, line-height and wrapping still need separate review. [L1]

### Numbers, dates, reports and public content

Locale formatting is independent from stored decimal amounts and calculation inputs. Keep LKR explicit and support clear Latin-digit input in every locale. Use clear dates and Asia/Colombo timestamps. Changing language must yield the same target month, principal, fees and scenario balances.

Report language is an explicit choice defaulting to the interface language. Embed/test Sinhala and Tamil shaping, wrapping and page layout; retain source names and identifiers. Record the export locale together with the immutable plan revision.

Equivalent public pages need locale-aware canonical/hreflang metadata, translated titles and meaningful content. Do not index private profiles or reports. Language changes also update advertising eligibility: Google ad code must not load on Sinhala-only pages, and private screens are ad-free in all locales. English/Tamil pages remain subject to approval/content requirements. [14]

Acceptance: complete the same calculation in all three languages and compare outputs; switch mid-entry without losing data; verify assistive-technology labels and PDF shaping; have competent native-language reviewers check financial/security translations. A three-option switcher alone is not full localization.

## 30. Private user profiles, images and personalization

### Profile information and controls

Let users add an optional display name, optional profile photo, preferred language/theme and planning preferences. Financial inputs include net income, costs, existing savings, debt, contribution cadence, liquidity and loss tolerance as already required. Collect age/residency or other details only where a product needs them, explaining why.

Do not require a photo, legal name, NIC, employer identity or street address to use calculators. Initials or a neutral avatar are available. Google sign-in must not make Google name/photo a public identity automatically; importing a photo requires a clear choice. Users can edit/remove their image and display information without losing plans.

Use the optional name/avatar in the private header/dashboard. Financial values belong in private goal summaries, not public profile cards. Displaying a photo/name with a public review needs separate publication consent and moderation; retain the alias-only default. If consent is granted, create a separately approved public review-avatar derivative with a publication/revocation policy; never expose the private original. Private profile information must never become a testimonial or marketing material without explicit authorization.

### Secure image uploads

Use authenticated owner-scoped uploads, CSRF protection and request limits. Proposed input policy: JPEG/PNG/WebP, at most 5MB and 20 megapixels; these limits are project choices. Validate signatures and safely decoded content instead of trusting filename/MIME. Reject active/vector and animated formats initially.

Process in a restricted worker with time/memory limits, maintained decoders and malware checks as appropriate. Strip EXIF/location metadata, apply orientation and create a sanitized small avatar derivative. Generate server-owned filenames. Originals stay quarantined until validation and are removed after processing unless retention is justified. Deliver only approved derivatives through authorized access to private storage. [L2]

Provide a mobile-friendly crop preview, upload progress and localized errors/retry. Failed replacement retains the previous valid image. Removal revokes access and purges derivatives/caches according to policy. Never expose user media through a guessable public object URL.

Google-photo import needs a reviewed trusted-provider integration and safe source allowlisting. Do not fetch arbitrary user-supplied image URLs; protect against SSRF. Camera/gallery access is user-initiated, with device permission requested only when needed.

Optional private goal-cover images can be a later extension under the same media controls. They never become mandatory or displace the numeric summary. Identity-document and bank-statement uploads are outside the initial scope.

### Useful personalization

Dashboard cards adapt to chosen goals, contribution cadence, preferences and recorded progress. Show relevant next actions: adding a contribution, checking a shortfall or reviewing an explicitly changed source. Explain why a plan is relevant and let users correct the inputs producing it.

Language, theme and photo never change financial suitability. Rank using relevant budget/horizon/eligibility/risk facts, not ethnicity, gender, appearance or name. Never infer income, creditworthiness or risk tolerance from a photo. Greetings must not imply adviser approval or verified investment performance.

Reminders stay opt-in. Label user-recorded progress separately from provider-verified balances. Any completed-goal celebration must reflect the user's recorded event, not fabricated profit.

### Schema, endpoints and acceptance

Use owner-scoped `UserProfile`, `Preferences` and `MediaAsset` entities. Suggested contracts: `GET/PATCH /api/me/profile`, `POST /api/me/photo`, `DELETE /api/me/photo` and `PATCH /api/me/preferences`. Backend roles and finance data cannot be written through these endpoints. Enforce ownership during upload initialization, finalization, delivery, edits and deletion.

Test cross-account access, spoofed MIME, oversized/decompression-bomb images, metadata stripping, malicious remote URLs, failed replacements and deletion. Verify nothing becomes public without consent, and profile changes never alter financial calculations or another user's plan.

## 31. Animation and polished interactions

Animation clarifies state and makes the interface responsive; it must not slow calculations, delay reading rates or obscure fees/losses. Start with lightweight CSS transitions; add a maintained motion library only when its value justifies the bundle cost.

| Interaction | Proposed motion | Accessible/static behavior |
|---|---|---|
| Buttons and selected cards | Brief 120–180ms color/border/shadow change; subtle press feedback | Explicit selection text and state |
| Expanded details / steps | 160–220ms opacity/position transition | Logical focus; content available without motion |
| Saving/upload/export | Calm indicator tied to actual job state | Status text and polite announcement; no false completion |
| Goal progress | Restrained one-time fill after confirmed data appears | Exact balance and percentage available immediately |
| Success/error | Small inline transition or concise toast | Persistent readable outcome; no motion-only signal |
| Marketing content | Optional subtle entrance once | Content present when motion/JavaScript is disabled |

Durations are starting design values. Prefer opacity/transform to layout-heavy effects and reserve space to prevent jumps. Avoid autoplay hero sliders, parallax behind forms, continuously floating photos, flashing effects, spinning investment cards or pressure-inducing countdowns.

Respect `prefers-reduced-motion` automatically and offer an optional in-app “Reduce motion” preference. Either system reduction or explicit in-app reduction disables nonessential motion. Never force decorative motion when the system requests reduction; provide equivalent immediate state changes. [L3]

Do not animate money through invented intermediate figures or announce every frame to screen readers. A source/rate update changes a dated label without moving the page or automatically replacing the selected plan. Never reveal a fabricated positive return for an attractive effect.

Acceptance: verify normal/reduced-motion behavior, focus stability, VoiceOver/TalkBack feedback and slower-phone responsiveness. Measure interaction performance with animation enabled; simplify effects that harm section 28 targets. Motion is an enhancement; complete multilingual/mobile/security functionality is mandatory.

## 32. Researched brand name and SEO plan

### Naming decision — 4 October 2026

Recommend **LankaSave** for the Sri Lanka-first product. “Lanka” communicates the intended market; “Save” matches the starting journey from affordable monthly saving to an investment goal. It is short enough for a mobile header, app icon wordmark and downloadable report. These are design judgments, not measured recognition or ranking advantages. Keep the Latin-script brand consistent in Sinhala, English and Tamil interfaces; translate the surrounding explanation and navigation.

| Candidate | Evidence / naming assessment | Decision |
|---|---|---|
| LankaSave | Exact-name and proposed-domain public searches did not surface a clear matching finance brand. A search can miss registered or unindexed uses. | Preferred working brand; availability unconfirmed |
| RupeePath | An existing personal-finance website uses this name. [B1] | Exclude because of close category overlap |
| LankaNest | An existing hospitality business uses this name. [B2] | Exclude because of existing use |
| LakshaPath | APTIPLUS describes an exam course with this name. [B3] | Replace the earlier working name |

Checks used two search engines and exact-name variants. They were preliminary public-web screening, not a trademark clearance, domain-registry lookup or social-handle reservation. Before committing to a logo or launch, verify `lankasave.lk` and `lankasave.com` with their registrars, check relevant Sri Lankan company/trademark records and inspect matching social handles. Both domains are **candidates only**, with no availability claim. If acquired, use one primary domain and redirect the other; the .lk choice is primarily a Sri Lankan brand decision.

### Brand and search presentation

| Element | Proposed copy |
|---|---|
| Brand / site name | LankaSave |
| Product descriptor | Sri Lanka Savings & Investment Goal Planner |
| English homepage title | LankaSave \| Savings & Investment Planner Sri Lanka |
| English tagline | Plan your savings. Build your future. |
| Sinhala tagline | ඔබේ ඉතිරිය සැලසුම් කරමු. ඔබේ අනාගතය ගොඩනගමු. |
| Homepage description | Plan your savings goals in LKR, compare sourced savings and investment options, and understand the time, costs and risks involved. |

Use the same brand on the header, footer, report cover, login screen and email templates. The description is launch copy conditional on those capabilities being implemented. Native reviewers must approve Sinhala/Tamil marketing wording and financial terminology before publishing.

Google recommends a concise, distinctive, consistent site name; homepage `WebSite` structured data communicates a preference, not a guaranteed displayed name. Put it on the crawlable domain-root homepage using the domain actually acquired. Use truthful organization details. [E1] Make each page title descriptive and specific; Google may generate a different search title. [E2]

**The name does not guarantee a high ranking.** Google says domain keywords alone have little ranking effect. Useful original content, discoverability and readable presentation matter; no ranking position or traffic forecast is established here. [E3]

### Proposed search topics and public pages

These are query hypotheses based on the product and observed search results, **not verified high-volume or low-competition keywords**. DFCC already offers an investment planner and Seylan an FD calculator. [B4–B5] The intended differentiation is the connected budget-to-goal journey with transparent comparisons and three languages.

| Topic / English query hypothesis | Proposed public page | Required original value |
|---|---|---|
| savings calculator Sri Lanka | `/en/tools/savings-goal-calculator` | Affordable contribution, time to goal and transparent assumptions |
| fixed deposit calculator Sri Lanka | `/en/tools/fixed-deposit-calculator` | Maturity/payout calculation with fee and tax assumptions |
| FD rates Sri Lanka | `/en/compare/fixed-deposits` | Verified source, maturity, minimum, payout and freshness labels |
| investment planner Sri Lanka | `/en/guides/savings-and-investment-planning` | Explain suitability, risk, liquidity and the comparison method |
| how to save 1 million LKR | `/en/guides/save-one-million-lkr` | Worked budget examples including the LKR 45,000 salary case |
| emergency fund Sri Lanka | `/en/tools/emergency-fund-calculator` | Expense-based reserve scenarios and accessible explanations |

Create reviewed Sinhala/Tamil equivalents where complete translations exist. Example Sinhala editorial question: “ලක්ෂ 10ක් ඉතිරි කරන්නේ කොහොමද?” Validate real wording with users. Do not mass-generate thin pages for every salary/target combination or present paid placements as the best suitable plan.

### Implementation and measurement

Keep public tools/guides accessible without login. Render their explanatory content and genuine links in crawlable HTML. Publish a sitemap of canonical public URLs and inspect representative pages in Search Console. [E3] Personal budgets, profiles, dashboards and exported plans remain protected by authorization; excluding indexing is an additional measure, never access control.

For equivalent translated public pages, use self-referencing canonicals and reciprocal `hreflang` links including each page itself: `si-LK`, `en-LK`, `ta-LK`. Use `x-default` for the language-selection fallback. Do not canonicalize all translations to English or advertise unfinished translations. [E4]

Financial articles need identifiable authors, qualified review where appropriate, primary sources, calculation methods, conflict disclosures and meaningful correction/update histories. Google's helpful-content guidance emphasizes trust, especially for topics affecting financial stability; this is not a numerical “E-E-A-T score” or ranking guarantee. [E5] Preserve source effective dates rather than changing dates cosmetically.

Use the mobile/performance requirements in sections 26–28. Preserve the AdSense language and private-page restrictions in section 13; SEO traffic goals do not override them. Never fabricate reviews or search-result stars.

After launch, review Search Console impressions, clicks, queries and index coverage monthly. Validate search demand separately using location/language-specific keyword data and interviews before expanding content. Measure anonymous tool completion without sending salaries, balances, names or photos to analytics. Prioritize pages that help visitors complete a goal, and improve them using evidence; avoid purchased links and keyword stuffing. [E3]

## Sources

Official or industry primary sources inspected for this plan. Numeric snapshot values above should be rechecked at implementation and transaction time.

1. [People's Bank — rates and tariffs](https://www.peoplesbank.lk/interest-rates/)
2. [Seylan Bank — interest rates](https://www.seylan.lk/interest-rates)
3. [NSB — rupee deposit rates](https://www.nsb.lk/rates-tarriffs/rupee-deposit-rates/)
4. [NDB Wealth — fund prices and YTD returns](https://ndbwealth.com/index.php)
5. [UTASL — monthly performance](https://www.utasl.lk/performance-data/)
6. [CAL — investment calculator](https://cal.lk/unittrust/calculator/)
7. [UTASL — unit prices](https://www.utasl.lk/unit-prices/) — candidate for implementation verification, not a completed data integration.
8. [CSE — mobile app and market information](https://www.cse.lk/mobileapp/)
9. [SEC — registered investment advisers](https://www.sec.gov.lk/list-of-rias/)
10. [CBSL — government securities market](https://www.cbsl.gov.lk/en/financial-system/financial-markets/government-securities-market)
11. [CBSL — Sri Lanka Deposit Insurance Scheme](https://www.cbsl.gov.lk/en/sri-lanka-deposit-insurance-scheme)
12. [CBSL — daily gold reference](https://www.cbsl.gov.lk/en/node/2615)
13. [IRD — resident individual bank-interest notice, 24 March 2026](https://www.ird.gov.lk/en/Lists/Latest%20News%20%20Notices/Attachments/779/SEC_PN_IT_2026-01_E.pdf)
14. [Google AdSense — supported content languages](https://support.google.com/adsense/answer/9727)

Additional primary security/accessibility sources checked on 4 October 2026. Numeric limits described as project policies above are proposed design decisions, not quotations from these standards.

- S1. [NIST SP 800-63B-4 — authenticator and verifier requirements](https://pages.nist.gov/800-63-4/sp800-63b/authenticators/)
- S2. [Google — OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect) and [Google account — 2-Step Verification](https://support.google.com/accounts/answer/185839)
- S3. [OWASP — password storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- S4. [OWASP — multifactor authentication](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html)
- S5. [OWASP — authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- S6. [OWASP — forgot password](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)
- S7. [OWASP — session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- S8. [W3C — WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- S9. [OWASP — authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- S10. [OWASP — Application Security Verification Standard](https://owasp.org/projects/asvs)

Mobile/image/performance sources checked on 4 October 2026. Layout breakpoints, image byte budgets and proposed workflows are project decisions.

- M1. [MDN — picture element and responsive image selection](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/picture)
- M2. [Google web.dev — optimize Largest Contentful Paint](https://web.dev/articles/optimize-lcp)
- M3. [W3C — WCAG 2.2 reflow explanation](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)
- M4. [Google web.dev — Web Vitals](https://web.dev/articles/vitals)

Localization/profile/motion sources checked on 4 October 2026:

- L1. [W3C — language of page](https://www.w3.org/WAI/WCAG22/Understanding/language-of-page.html)
- L2. [OWASP — file upload security](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)
- L3. [MDN — prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)

Brand/SEO sources checked on 4 October 2026. Competitor sites establish public use or product existence, not market-wide rankings or measured keyword demand.

- B1. [RupeePath — existing personal-finance website](https://rupeepath.org/)
- B2. [LankaNest — company about page](https://www.thelankanest.com/about-us/)
- B3. [APTIPLUS — article describing its Lakshapath course](https://aptiplus.in/blogs/is-it-possible-to-prepare-for-wbcs-and-other-wbpsc-exams-together)
- B4. [DFCC — investment planner](https://www.dfcc.lk/digital-banking/personal-banking/digital-channels/dfcc-investment-planner)
- B5. [Seylan — fixed-deposit calculator](https://www.seylan.lk/calculators/fd-calculator)
- E1. [Google Search Central — site names](https://developers.google.com/search/docs/appearance/site-names)
- E2. [Google Search Central — title links](https://developers.google.com/search/docs/appearance/title-link)
- E3. [Google Search Central — SEO starter guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)
- E4. [Google Search Central — localized page versions](https://developers.google.com/search/docs/specialty/international/localized-versions)
- E5. [Google Search Central — helpful, reliable, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
