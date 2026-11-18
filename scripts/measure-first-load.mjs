// What a browser actually downloads to make a page interactive, per route.
//
// `next build` with Turbopack no longer prints the Size / First Load JS columns,
// and the launch plan tracks a first-load budget, so this reads it back out of
// the build instead: every /_next/static/*.js the prerendered HTML references
// (scripts and preloads alike), de-duplicated, summed raw and gzipped.
//
// Usage: npm run build && node scripts/measure-first-load.mjs [budget-kb]
// Exits 1 if any route is over the budget, so CI can hold the line.
import { gzipSync } from "node:zlib";
import { readFileSync, statSync } from "node:fs";
import { readdir } from "node:fs/promises";
import path from "node:path";

const SERVER_APP = ".next/server/app";
const budgetKb = Number(process.argv[2] ?? 0);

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
console.log(`First-load JS per route (${rows.length} prerendered pages)\n`);
console.log("  gzip      raw       chunks  route");
for (const row of rows) {
  const over = budgetKb > 0 && row.raw / 1024 > budgetKb ? "  OVER" : "";
  console.log(`  ${kb(row.gz).padEnd(9)} ${kb(row.raw).padEnd(9)} ${String(row.chunks).padEnd(6)}  ${row.route}${over}`);
}

if (budgetKb > 0) {
  const over = rows.filter((r) => r.raw / 1024 > budgetKb);
  console.log(`\nBudget ${budgetKb} KB raw: ${over.length === 0 ? "every route passes" : `${over.length} route(s) over`}`);
  if (over.length > 0) process.exit(1);
}
