import { expect, test } from "@playwright/test";

// The APIs are answered here, so this needs no database and creates no account.
test("each saved plan shows how far its monthly saving goes", async ({ page }) => {
  const now = new Date().toISOString();
  const later = new Date(Date.now() + 86_400_000).toISOString();
  const plan = { createdAt: now, updatedAt: now, months: 60 };
  await page.route("**/api/auth/**", (route) =>
    route.fulfill({
      json: new URL(route.request().url()).pathname.endsWith("/get-session")
        ? {
            session: { id: "s1", userId: "u1", token: "t1", createdAt: now, updatedAt: now, expiresAt: later },
            user: { id: "u1", name: "Reader", email: "reader@example.com", emailVerified: true, twoFactorEnabled: false, createdAt: now, updatedAt: now },
          }
        : [],
    })
  );
  await page.route("**/api/plans", (route) =>
    route.fulfill({
      json: {
        plans: [
          { ...plan, id: "p1", name: "House deposit", targetAmount: 1_000_000, monthlyContribution: 10_000 },
          { ...plan, id: "p2", name: "Unfinished", targetAmount: 1_000_000, monthlyContribution: null },
        ],
      },
    })
  );

  await page.goto("/account");
  const plans = page.getByRole("region", { name: "Saved plans" });
  await expect(plans.getByRole("article").filter({ hasText: "House deposit" })).toContainText("Monthly saving covers 60% of the target");
  await expect(plans.getByRole("article").filter({ hasText: "Unfinished" })).not.toContainText("covers");
});
