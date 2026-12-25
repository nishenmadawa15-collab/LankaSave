import { expect, test } from "@playwright/test";

test("Back returns to the page before, or up a level on a direct visit", async ({ page }) => {
  const back = page.getByRole("banner").getByRole("link", { name: "Back", exact: true });

  // Straight in from a search: nothing of ours to go back to.
  await page.goto("/en/guides/aer-explained");
  await expect(back).toHaveAttribute("href", "/en/guides");
  await back.click();
  await expect(page).toHaveURL(/\/en\/guides$/);

  await page.goto("/en/about");
  await page.goto("/en/guides/aer-explained");
  await back.click();
  await expect(page).toHaveURL(/\/en\/about$/);

  await page.goto("/en");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(back).toHaveCount(0);
});
