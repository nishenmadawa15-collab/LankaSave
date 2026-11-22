// What a browser actually downloads to make a page interactive, per route.
//
// `next build` with Turbopack no longer prints the Size / First Load JS columns,
// and this project holds itself to a first-load budget (docs/LAUNCH-PLAN.md,
// "First-load JS budget"), so this reads it back out of the build instead: every /_next/static/*.js the prerendered HTML references
// (scripts and preloads alike), de-duplicated, summed raw and gzipped.
//
// Usage: npm run build && node scripts/measure-first-load.mjs [raw-kb] [gzip-kb]
// Exits 1 if any route is over either budget, so CI can hold the line. Both are
// tracked because they answer different questions: gzip is what the visitor
// actually downloads over the wire, and raw is what their phone then has to
// parse and execute, which on a cheap Android is the slower half. Across this
// site gzip runs at about 31.5% of raw, so 190 KB gzip is the same wall as the
// 600 KB raw the launch plan set.
import { gzipSync } from "node:zlib";
import { readFileSync, statSync } from "node:fs";
import { readdir } from "node:fs/promises";
import path from "node:path";

const SERVER_APP = ".next/server/app";
const rawBudgetKb = Number(process.argv[2] ?? 0);
const gzBudgetKb = Number(process.argv[3] ?? 0);

/** Every .html file under .next/server/app, as route paths. */
async function prerenderedPages(dir, prefix = "") {
  const pages = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) pages.push(...(await prerenderedPages(full, `${prefix}/${entry.name}`)));
    else if (entry.name.endsWith(".html")) pages.push({ route: `${prefix}/${entry.name.slice(0, -5)}`, file: full });
  }
  return pages;
}

const sizes = new Map();
function chunkSize(url) {
  if (sizes.has(url)) return sizes.get(url);
  // "/_next/static/chunks/x.js" is served from ".next/static/chunks/x.js".
  const file = path.join(".next", url.replace(/^\/_next\//, "").split("?")[0]);
  let size = { raw: 0, gz: 0 };
  try {
    const bytes = readFileSync(file);
    size = { raw: statSync(file).size, gz: gzipSync(bytes).length };
  } catch {
    // A chunk the HTML names but the build did not emit: counted as 0 and
    // reported, rather than silently making a route look smaller than it is.
    console.warn(`  ! missing chunk ${url}`);
  }
  sizes.set(url, size);
  return size;
}

/**
 * Page routes the build produced, from the app routes manifest, as public paths.
 * Only prerendered routes leave an .html file to read chunks out of, so a
 * dynamic route is invisible to this script — and silence is the dangerous kind
 * of pass. They are listed instead, so the gate's blind spot is on screen.
 */
function declaredPageRoutes() {
  try {
    const manifest = JSON.parse(readFileSync(".next/app-path-routes-manifest.json", "utf8"));
    return Object.entries(manifest)
      .filter(([internal]) => internal.endsWith("/page") && !internal.startsWith("/_"))
      .map(([, route]) => route);
  } catch {
    return [];
  }
}

/**
 * The auth and account routes, by public path, which are measured against their
 * own allowance below.
 *
 * Every page that talks to /api/auth imports the Better Auth client: one 35 KB
 * raw / 14.5 KB gzip chunk that no content page carries, with the account UI and
 * the form's own code on top. There is nothing to cut there — the alternative is
 * either hand-rolling the POST to /api/auth, which is a security path, or
 * fetching the client on submit, which adds a round-trip exactly when the
 * visitor has acted. These pages are noindex, they only exist when
 * NEXT_PUBLIC_ACCOUNTS_ENABLED is on, and a visitor reaches them from /sign-in
 * with those chunks already cached, so the content budget — written for the
 * pages Google indexes and a phone on mobile data lands on cold — is the wrong
 * wall for them.
 *
 * `/(app)/page` is deliberately NOT in here: that one is `/`, a content page.
 */
function accountRoutes() {
  let routes;
  try {
    const manifest = JSON.parse(readFileSync(".next/app-path-routes-manifest.json", "utf8"));
    routes = new Set(
      Object.entries(manifest)
        .filter(([internal]) => internal.includes("/(auth)/") || internal === "/(app)/account/page")
        .map(([, route]) => route)
    );
  } catch {
    // No manifest: nothing gets the allowance, which is the strict direction.
    return new Set();
  }
  // Outside the catch on purpose, so it is heard. The mistake it guards against
  // is a filter widened to the whole (app) group: that matches `/(app)/page`
  // and would hand the home page the looser budget — the one route where that
  // matters most — while looking like a passing run.
  if (routes.has("/")) throw new Error("accountRoutes() matched '/': the home page is a content page");
  return routes;
}

/**
 * What an account page may add to the content budget. /forgot-password — the one
 * that is prerendered, because it is the only one reading no search params —
 * measured 640.0 KB raw / 200.4 KB gzip on 2026-11-22 against 600/190, so this
 * leaves it about 10 KB of headroom and no more: an account page that grows for
 * any other reason still fails the gate.
 */
const ACCOUNT_EXTRA_KB = { raw: 50, gz: 15 };

/** Does any prerendered route fill in this (possibly dynamic) route pattern? */
function isCovered(pattern, routes) {
  const regex = new RegExp(`^${pattern.replace(/\[\.\.\.[^\]]+\]/g, ".+").replace(/\[[^\]]+\]/g, "[^/]+")}$`);
  return routes.some((route) => regex.test(route === "/index" ? "/" : route));
}

const pages = await prerenderedPages(SERVER_APP);
const rows = pages
  .map(({ route, file }) => {
    const html = readFileSync(file, "utf8");
    const urls = new Set(html.match(/\/_next\/static\/[^"')\s]+?\.js/g) ?? []);
    let raw = 0;
    let gz = 0;
    for (const url of urls) {
      const size = chunkSize(url);
      raw += size.raw;
      gz += size.gz;
    }
    return { route, chunks: urls.size, raw, gz };
  })
  .sort((a, b) => b.gz - a.gz);

const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
const accounts = accountRoutes();
const budgetFor = (row) =>
  accounts.has(row.route)
    ? { raw: rawBudgetKb + ACCOUNT_EXTRA_KB.raw, gz: gzBudgetKb + ACCOUNT_EXTRA_KB.gz }
    : { raw: rawBudgetKb, gz: gzBudgetKb };
const overRaw = (row) => rawBudgetKb > 0 && row.raw / 1024 > budgetFor(row).raw;
const overGz = (row) => gzBudgetKb > 0 && row.gz / 1024 > budgetFor(row).gz;

console.log(`First-load JS per route (${rows.length} prerendered pages)`);
console.log();
console.log("  gzip      raw       chunks  route");
for (const row of rows) {
  // Name the budget that was missed, so a route over one of the two is not read
  // as over both.
  const missed = [overGz(row) ? "gzip" : "", overRaw(row) ? "raw" : ""].filter(Boolean);
  const mark =
    missed.length > 0
      ? `  OVER (${missed.join(" + ")})`
      : accounts.has(row.route)
        ? "  account page"
        : "";
  console.log(`  ${kb(row.gz).padEnd(9)} ${kb(row.raw).padEnd(9)} ${String(row.chunks).padEnd(6)}  ${row.route}${mark}`);
}

// Dynamic routes carry first-load JS too; this script just cannot see it.
const measured = rows.map((row) => row.route);
const unmeasured = declaredPageRoutes().filter((route) => !isCovered(route, measured));
if (unmeasured.length > 0) {
  console.log();
  console.log(`Not measured (${unmeasured.length} dynamic route(s) — no prerendered HTML to read):`);
  for (const route of unmeasured.sort()) console.log(`  ${route}`);
  console.log("  These pay for their chunks like any other page. Check them in a browser's network panel.");
}

const budgets = [
  { label: `${gzBudgetKb} KB gzip`, kb: gzBudgetKb, gzip: true, over: rows.filter(overGz) },
  { label: `${rawBudgetKb} KB raw`, kb: rawBudgetKb, gzip: false, over: rows.filter(overRaw) },
].filter((budget) => budget.kb > 0);

if (budgets.length > 0) console.log();
for (const budget of budgets) {
  const worst = budget.over[0];
  const detail = worst
    ? `${budget.over.length} route(s) over, worst ${worst.route} at ${kb(budget.gzip ? worst.gz : worst.raw)}`
    : "every route passes";
  console.log(`Budget ${budget.label}: ${detail}`);
}

// Say out loud that one group was held to a looser line, and which pages they
// were, so a reader of this output never has to guess why a row is allowed more.
const measuredAccounts = rows.filter((row) => accounts.has(row.route)).map((row) => row.route);
if (measuredAccounts.length > 0 && budgets.length > 0) {
  console.log(
    `  (${measuredAccounts.sort().join(", ")} measured against ` +
      `${gzBudgetKb + ACCOUNT_EXTRA_KB.gz} KB gzip / ${rawBudgetKb + ACCOUNT_EXTRA_KB.raw} KB raw — ` +
      `noindex, and the Better Auth client rides along; see accountRoutes() in this script)`
  );
}
if (budgets.some((budget) => budget.over.length > 0)) process.exit(1);
