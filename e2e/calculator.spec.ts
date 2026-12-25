import { expect, test } from "@playwright/test";

// `exact` matters: without it "Next" also matches the Next.js dev-tools button
// ("Open Next.js Dev Tools") that dev mode injects into every page.
const next = (page: import("@playwright/test").Page) =>
  page.getByRole("button", { name: "Next", exact: true });

test("the homepage calculator can be filled through to a result", async ({ page }) => {
  await page.goto("/en");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  // Goal
  await page.getByLabel("Target amount").fill("2000000");
  await page.getByLabel("Starting balance").fill("50000");
  await next(page).click();

  // Budget
  await page.getByLabel("Monthly income").fill("150000");
  await page.getByLabel("Monthly essential expenses").fill("90000");
  await next(page).click();

  // Contribution — "Next" carried the affordable contribution across for us.
  await expect(page.getByLabel("Monthly contribution")).toHaveValue(/\d/);
  await next(page).click();

  // Review: a real projection, not just the last step of a form. The progress
  // bar only exists once the preview has a full plan result to show.
  const preview = page.getByRole("complementary");
  await expect(preview.getByText("Projected balance")).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Projected progress toward target" })).toBeVisible();
});

test("the first press of Next on an empty step moves focus to what is wrong", async ({ page }) => {
  await page.goto("/en");
  await page.getByLabel("Target amount").fill("2000000");
  await next(page).click();
  // The budget step starts out blank, so it needs no clearing to be wrong.
  await expect(page.getByLabel("Monthly income")).toBeVisible();
  await next(page).click();
  // Once, not twice: the summary used to be focused before it existed.
  await expect(page.getByRole("alert").filter({ hasText: "Please fix the following" })).toBeFocused();
});

test("typing straight after clicking an amount replaces it", async ({ page }) => {
  await page.goto("/en");
  const target = page.getByLabel("Target amount");
  await expect(target).toHaveValue("1,000,000.00");
  await target.click();
  await page.keyboard.type("2500000");
  await expect(target).toHaveValue("2,500,000");

  // A second click is for placing the caret, so it must not select everything.
  await target.click();
  expect(await target.evaluate((el: HTMLInputElement) => el.selectionStart === el.selectionEnd)).toBe(true);

  await target.blur();
  await target.fill("300000");
  await target.blur();
  await expect(target).toHaveValue("300,000.00");
});
