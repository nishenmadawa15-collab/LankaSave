import { expect, test, type Locator, type Page } from "@playwright/test";

// The five standalone calculators. Each is checked against arithmetic worked out
// by hand here, not against whatever the page happens to print: a calculator that
// renders but miscomputes, or stops recomputing, would pass a "page loads" test.

test("the pawning calculator costs an advance and its interest", async ({ page }) => {
  await page.goto("/en/calculators/pawning");
  await expect(page.getByRole("heading", { level: 1, name: /Pawning calculator/ })).toBeVisible();

  await page.getByLabel("Gold pawned").fill("2");
  await page.getByLabel("Advance per sovereign").fill("150000");
  await page.getByLabel("Monthly interest").fill("2");
  await page.getByLabel("Months until you redeem").fill("6");

  // 2 sovereigns × 150,000 = 300,000 advance; 2% a month = 6,000; six months of
  // serviced interest = 36,000; so 336,000 to redeem.
  const results = page.locator("dl");
  await expect(results).toContainText("300,000.00");
  await expect(results).toContainText("6,000.00");
  await expect(results).toContainText("336,000.00");
});

test("the emergency fund calculator answers with a target and a shortfall", async ({ page }) => {
  await page.goto("/en/calculators/emergency-fund");
  await expect(page.getByRole("heading", { level: 1, name: /Emergency fund calculator/ })).toBeVisible();

  await page.getByLabel("Monthly essential expenses").fill("80000");
  await page.getByLabel("Months of cover").fill("6");
  await page.getByLabel("Already set aside").fill("120000");

  // 80,000 × 6 = 480,000 needed, of which 120,000 is already there.
  const results = page.locator("dl");
  await expect(results).toContainText("480,000.00");
  await expect(results).toContainText("360,000.00");
});

test("the retirement calculator recomputes when a year is added", async ({ page }) => {
  await page.goto("/en/calculators/retirement");
  await expect(page.getByRole("heading", { level: 1, name: /Retirement calculator/ })).toBeVisible();

  const results = page.locator("dl");
  await expect(results).toContainText("Projected pot at retirement");

  const before = await results.textContent();
  // Retiring later leaves more months to contribute and fewer to draw down, so
  // every figure in the panel moves.
  await page.getByLabel("Age you retire").fill("65");
  await expect(results).not.toHaveText(before ?? "");
});

/**
 * Types into a money field the way a person does. `fill()` sets the value in one
 * shot, which on 2026-11-21 raced CurrencyInput’s focus re-render and caret
 * restoration under a busy dev server: the typed digits merged with the default
 * and a Rs 10,000,000 loan became Rs 1,000,000,010,000. Select-all then type is
 * what the caret logic is written for, and it does not race.
 *
 * The field is then read back. On 2026-12-01 CI lost keystrokes here — the
 * select-on-focus frame landed mid-word and the next character replaced
 * everything typed so far — and the only symptom was five result rows reading
 * LKR 0.00, which says nothing about which field went wrong. The input regroups
 * as you type, so compare the digits rather than the formatted string.
 */
async function enterMoney(field: Locator, value: string) {
  await field.click();
  await field.press("ControlOrMeta+a");
  await field.pressSequentially(value);
  await expect
    .poll(async () => (await field.inputValue()).replace(/\D/g, ""))
    .toBe(value.replace(/\D/g, ""));
}

/** The payout choice is a label-wrapped radio card; the label is what takes the click. */
function payoutCard(page: Page, name: string) {
  return page.locator("label").filter({ has: page.getByRole("radio", { name }) });
}

test("the fixed deposit calculator separates the interest, the tax and the net", async ({ page }) => {
  await page.goto("/en/calculators/fixed-deposit");
  await expect(page.getByRole("heading", { level: 1, name: /Fixed deposit calculator/ })).toBeVisible();

  await enterMoney(page.getByLabel("Amount you deposit"), "1000000");
  await page.getByLabel("Quoted annual rate").fill("12");
  await page.getByLabel("Term").fill("12");
  await page.getByLabel("Withholding tax").fill("10");
  // The radio itself is sr-only and its label swallows the pointer, which is
  // exactly how a sighted user drives it — so click the card, then assert the
  // radio really took the state rather than trusting the click.
  await payoutCard(page, "Monthly").click();
  await expect(page.getByRole("radio", { name: "Monthly" })).toBeChecked();

  // 1,000,000 at 12% is 10,000 of interest a month, so 120,000 over the year;
  // 10% withheld is 12,000, leaving 108,000 and a 9,000 monthly payout.
  const results = page.locator("dl");
  await expect(results).toContainText("120,000.00");
  await expect(results).toContainText("12,000.00");
  await expect(results).toContainText("108,000.00");
  await expect(results).toContainText("9,000.00");

  // Leaving the interest in compounds it, so the net interest has to beat the
  // paid-out case rather than merely differ from it.
  await payoutCard(page, "At maturity").click();
  await expect(page.getByRole("radio", { name: "At maturity" })).toBeChecked();
  await expect(results).toContainText("113,509.67");
});

test("the housing loan calculator works out the instalment and its first split", async ({ page }) => {
  await page.goto("/en/calculators/housing-loan");
  await expect(page.getByRole("heading", { level: 1, name: /Housing loan calculator/ })).toBeVisible();

  await enterMoney(page.getByLabel("Amount you borrow"), "10000000");
  await page.getByLabel("Annual interest rate").fill("12");
  await page.getByLabel("Term").fill("20");

  // 10m at 12% over 240 months: the textbook annuity payment, of which the first
  // month's interest is 1% of the whole balance.
  const results = page.locator("dl");
  await expect(results).toContainText("110,108.61");
  await expect(results).toContainText("100,000.00");
});

test("the compound interest calculator shows the real value beside the nominal one", async ({ page }) => {
  await page.goto("/en/calculators/compound-interest");
  await expect(page.getByRole("heading", { level: 1, name: /Compound interest calculator/ })).toBeVisible();

  // enterMoney, not fill: CurrencyInput selects itself on focus inside a
  // requestAnimationFrame and restores the caret in a layout effect, which is
  // enough to make a bare fill() append to the default rather than replace it.
  await enterMoney(page.getByLabel("Amount you start with"), "100000");
  await enterMoney(page.getByLabel("Added each month"), "0");
  await page.getByLabel("For how long").fill("10");
  await page.getByLabel("Assumed annual return").fill("12");
  await page.getByLabel("Assumed annual inflation").fill("6");

  // Derived without the implementation: compounding monthly at the annual
  // rate's monthly equivalent for 120 months is exactly 1.12^10, so
  // 100,000 -> 310,584.82, and 1.06^10 of inflation leaves 173,428.94 of it.
  // Real return is 1.12/1.06 - 1 = 5.66%, not the 6% a subtraction would give.
  // The results block, not "dl": this page has two of those on purpose, the
  // nominal figures and the real ones, and the region wraps both.
  const results = page.locator("[data-results]");
  await expect(results).toContainText("310,584.82");
  await expect(results).toContainText("173,428.94");
  await expect(results).toContainText("5.66%");

  // The page's whole argument is that both numbers are present. If the real
  // one is ever dropped or hidden, the nominal one alone is the misleading
  // half, so this asserts the reassurance line as well as the figures.
  await expect(results.getByText("After inflation this still buys more than you paid in.")).toBeVisible();
});

test("the compound interest calculator warns when inflation outruns the return", async ({ page }) => {
  await page.goto("/en/calculators/compound-interest");
  await page.getByLabel("Assumed annual return").fill("4");
  await page.getByLabel("Assumed annual inflation").fill("15");

  await expect(page.locator("[data-results]").getByText(/ends up buying less than you paid in/)).toBeVisible();
});

test("a calculator page carries its language and its prose in the served HTML", async ({ request }) => {
  // The assumptions are the indexable part of these pages: if they ever move
  // into a client component, this is what notices.
  const html = await (await request.get("/si/calculators/pawning")).text();
  expect(html).toContain('lang="si"');
  expect(html).toContain("ග්‍රෑම් 8");
});

test("an invalid rate shows what is wrong instead of an answer", async ({ page }) => {
  await page.goto("/en/calculators/fixed-deposit");
  const results = page.locator("[data-results]");
  const announced = page.locator('[aria-live="polite"]');
  await expect(results).toContainText("LKR");

  const rate = page.locator('input[aria-describedby][inputmode="decimal"]').nth(1);
  await rate.fill("257");
  await expect(rate).toHaveAttribute("aria-invalid", "true");
  await expect(results).toContainText("must be at most 50");
  await expect(results).not.toContainText("LKR");
  await expect(announced).toContainText("must be at most 50");

  // And the figures come back, seen and announced, once the rate is possible.
  await rate.fill("10");
  await expect(results).toContainText("LKR");
  await expect(announced).toContainText("LKR");
});
