import { expect, test } from "@playwright/test";

test("the hero slider adds up five years of saving and drops a coin", async ({ page }) => {
  await page.goto("/en");
  const slider = page.getByRole("slider", { name: "If I save this much a month" });
  await expect(page.locator("#hero-saver-result")).toContainText("LKR 600,000");
  await slider.press("ArrowRight");
  await expect(slider).toHaveAttribute("aria-valuetext", "LKR 11,000");
  await expect(page.locator("#hero-saver-result")).toContainText("LKR 660,000");
  await expect(page.locator("#hero-coin-drop img")).toHaveCount(1);
});
