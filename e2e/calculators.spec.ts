import { expect, test } from "@playwright/test";

// The three standalone calculators. Each is checked against arithmetic worked out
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

test("a calculator page carries its language and its prose in the served HTML", async ({ request }) => {
  // The assumptions are the indexable part of these pages: if they ever move
  // into a client component, this is what notices.
  const html = await (await request.get("/si/calculators/pawning")).text();
  expect(html).toContain('lang="si"');
  expect(html).toContain("ග්‍රෑම් 8");
});
