import { defineConfig, devices } from "@playwright/test";

/**
 * Smoke suite, two homes. On a developer machine it runs against `npm run dev`
 * for the fast edit-and-rerun loop. In CI it runs against the production build
 * the same job just produced (`npm run start`), which is both quicker — no
 * on-demand compile — and the artefact that actually ships. One browser, no
 * retries: a failure here is a real failure, not something to run again until
 * it passes.
 */
/**
 * Windows reserves blocks of TCP ports to Hyper-V the moment WSL or Docker
 * starts, and on 2026-11-21 one of them (2926-3025) swallowed 3000: nothing was
 * listening, but `next dev` still died with `EACCES`. `netsh int ipv4 show
 * excludedportrange protocol=tcp` lists the ranges. So the port is an env var —
 * `PORT=4000 npm run test:e2e` moves the whole suite out of a reserved block.
 */
const port = process.env.PORT ?? "3000";
const origin = `http://localhost:${port}`;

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
  // Same reason, one level down: a click that triggers the first compile of a
  // route can take longer than the 5s an assertion waits by default, which is
  // what made the guides-index navigation test fail on 2026-11-21.
  expect: { timeout: 15_000 },
  use: {
    baseURL: origin,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // CI has a built .next from the step before; dev-mode compiling every route
    // on first visit is what forced the 300s start timeout and the hydration
    // waits in e2e/auth.spec.ts. `next start` has neither problem.
    command: process.env.CI ? `npm run start -- --port ${port}` : `npm run dev -- --port ${port}`,
    url: `${origin}/en`,
    reuseExistingServer: !process.env.CI,
    // A cold Turbopack start plus the first compile of /en measured well over
    // two minutes on Windows; keep an already-running `npm run dev` instead.
    timeout: 300_000,
  },
});
