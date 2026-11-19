import { defineConfig, devices } from "@playwright/test";

/**
 * Local-first smoke suite: GitHub Actions is dead (billing), so this runs on a
 * developer machine against `npm run dev`. One browser, no retries — a failure
 * here is a real failure, not something to run again until it passes.
 */
export default defineConfig({
  testDir: "./e2e",
  forbidOnly: !!process.env.CI,
  retries: 0,
  // One worker: the dev server compiles routes on demand, and two browsers
  // racing it on this machine turned honest passes into 60s timeouts.
  workers: 1,
  reporter: "list",
  // Dev-mode compiles each route on first visit; the default 30s is too tight.
  timeout: 60_000,
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000/en",
    reuseExistingServer: !process.env.CI,
    // A cold Turbopack start plus the first compile of /en measured well over
    // two minutes on Windows; keep an already-running `npm run dev` instead.
    timeout: 300_000,
  },
});
