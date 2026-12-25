// Reads every provider's own rate page and compares it with src/lib/products.ts.
//
//   npm run rates            report differences (exit 1 if any, or if a page
//                            that should be readable was not)
//   npm run rates -- --write also put the new figures into products.ts
//
// It never publishes anything. It is run weekly on the owner's computer, and by
// hand from .github/workflows/rates.yml, which opens a pull request. A person
// opens each source link before the change is merged, which is what lets
// /methodology say that every rate was read by one.
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const N = String.raw`(-?\d{1,2}\.\d{1,2})`;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const long = (day, month, year) => `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;

/**
 * One entry per row of products.ts, keyed "provider|category". `find` matches the
 * page's text with the tags taken out; its groups are rate, then AER. `date` reads
 * the provider's own date and is left out where the page states none.
 */
const FD = "Fixed deposit · 12-month LKR";
const MONTHLY = `${FD}, monthly interest`;
const peoples = String.raw`Fixed deposits \(Minimum deposit Rs\. 5,000/-\) \(w\.e\.f (\d+)\w* (\w+) (\d{4})\).*?12 Months ${N}% ${N}% ?\(AER\) ${N}% ${N}% ?\(AER\)`;
const peoplesDate = (m) => `Effective ${m[1]} ${m[2]} ${m[3]}`;
const seylan = (heading) => String.raw`${heading}.{0,160}?w\.e\.f\. (\d+)\.(\d+)\.(\d{4}) Interest Period Interest Rate % p\.a\. AER %.*?12 MONTHS ${N} ${N}`;
const nsb = (row) => String.raw`Term Deposits W\.E\.F\. (\d+)/(\d+)/(\d{4}).*?${row} ${N} \w+ \w+ ${N}`;
const boc = (row) => String.raw`FIXED DEPOSITS .{0,160}?Effective from (\d+)\.(\d+)\.(\d{4}).*?1 Year ?- ?${row} ${N}% ${N}`;
const numeric = (m) => `Effective ${long(m[1], m[2], m[3])}`;
const ndb = (fund) => String.raw`As at (\d{4})-(\d+)-(\d+) \| Return YTD \(Non Annualized\).*?NDB Wealth ${fund} (-?\d+\.\d)%`;
const ndbDate = (m) => `As at ${long(m[3], m[2], m[1])}`;
const union = String.raw`MONTHS MATURITY % AER % MONTHLY % AER %.*? 12 ${N} ${N} ${N} ${N} .*?Last updated: (\d+/\d+/\d{4})`;
// 03/11/2026 could be read two ways, so it is repeated and not interpreted.
const unionDate = (m) => `Last updated ${m[5]}, as the provider writes it`;
// DFCC draws its table from data in the page's source: a "Nominal" or "Monthly"
// line, then the AER line that belongs to it.
const year = `[^}]*"1_year":"${N}%"`;
const dfcc = (line) =>
  String.raw`FD Rates 1 year and Below","content":\{"from_date":"(\d{4})-(\d+)-(\d+)T(?:(?!FD Rates 1 year and Above).)*?"category":"${line}"${year}(?:(?!"category").)*"category":"AER"${year}`;
const isoDate = (m) => `Effective ${long(m[3], m[2], m[1])}`;
const ndbBank = (line) => String.raw`Fixed Deposits Min\. rate as at (\d{4})-(\d+)-(\d+).*?9 Months.*? 1 year .*?${line} ${N}% ${N}%`;

export const READERS = {
  [`People's Bank|${FD}`]: { find: peoples, rate: 4, aer: 5, date: peoplesDate },
  [`People's Bank|${MONTHLY}`]: { find: peoples, rate: 6, aer: 7, date: peoplesDate },
  [`Seylan Bank|${FD}`]: { find: seylan("Fixed Deposits - Interest Paid At Maturity"), rate: 4, aer: 5, date: numeric },
  [`Seylan Bank|${MONTHLY}`]: { find: seylan("Rupee Fixed Deposit Interest Paid Monthly \\(Only"), rate: 4, aer: 5, date: numeric },
  [`NSB|${FD}`]: { find: nsb("Fixed Deposit 12 Months 1000/-"), rate: 4, aer: 5, date: numeric },
  [`NSB|${MONTHLY}`]: { find: nsb("12 Months -Monthly 25,000/-"), rate: 4, aer: 5, date: numeric },
  [`Bank of Ceylon|${FD}`]: { find: boc("Interest at maturity"), rate: 4, aer: 5, date: numeric },
  [`Bank of Ceylon|${MONTHLY}`]: { find: boc("Interest paid monthly"), rate: 4, aer: 5, date: numeric },
  [`Commercial Bank|${FD}`]: { find: `12 Months -Interest at maturity \\(LKR\\) ${N} ${N}`, rate: 1, aer: 2 },
  [`Commercial Bank|${MONTHLY}`]: { find: `12 Months -Interest paid monthly \\(LKR\\) ${N} ${N}`, rate: 1, aer: 2 },
  [`Cargills Bank|${FD}`]: { find: `Fixed Deposits \\(LKR\\).*?1 Year ${N}% ${N}% ${N}% ${N}%`, rate: 1, aer: 2 },
  [`Cargills Bank|${MONTHLY}`]: { find: `Fixed Deposits \\(LKR\\).*?1 Year ${N}% ${N}% ${N}% ${N}%`, rate: 3, aer: 4 },
  [`Union Bank|${FD}`]: { find: union, rate: 1, aer: 2, date: unionDate },
  [`Union Bank|${MONTHLY}`]: { find: union, rate: 3, aer: 4, date: unionDate },
  [`DFCC Bank|${FD}`]: { find: dfcc("Nominal"), rate: 4, aer: 5, date: isoDate },
  [`DFCC Bank|${MONTHLY}`]: { find: dfcc("Monthly"), rate: 4, aer: 5, date: isoDate },
  [`NDB Bank|${FD}`]: { find: ndbBank("Interest Payable at Maturity"), rate: 4, aer: 5, date: ndbDate },
  [`NDB Bank|${MONTHLY}`]: { find: ndbBank("Interest Payable Monthly"), rate: 4, aer: 5, date: ndbDate },
  "NDB Wealth|Money Fund": { find: ndb("Money Fund"), rate: 4, date: ndbDate },
  "NDB Wealth|Money Plus Fund": { find: ndb("Money Plus Fund"), rate: 4, date: ndbDate },
  "NDB Wealth|Growth Fund": { find: ndb("Growth Fund"), rate: 4, date: ndbDate },
};

/**
 * These banks' servers turn automated readers away. This script does not look
 * for another way in: their rows are listed for a person to open, and
 * products.test.ts fails if nobody has for 90 days.
 */
const BY_HAND = new Set(["NSB", "Commercial Bank", "Cargills Bank", "Union Bank"]);

/** Pages whose figures are in the source as data, not as a table. */
const IN_SOURCE = new Set(["DFCC Bank"]);

export function pageText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&ndash;/g, "-")
    .replace(/\s+/g, " ");
}

/** What the page says now, or null when the row is not where it used to be. */
export function readRow(key, text) {
  const reader = READERS[key];
  const m = reader && new RegExp(reader.find, "s").exec(text);
  if (!m) return null;
  const pct = (i) => (i === undefined ? undefined : `${m[i].replace(/^(-?)0(?=\d)/, "$1")}%`);
  const row = { rate: pct(reader.rate), aer: pct(reader.aer), date: reader.date?.(m) };
  // A deposit outside this range means the wrong cell was matched, not news.
  const value = parseFloat(row.rate);
  return row.aer && (value <= 0 || value > 30) ? null : row;
}

/** Replaces one row's figures in the source of products.ts. */
export function writeRow(source, product, next, today) {
  const at = source.search(new RegExp(`provider: "${product.provider}",\\r?\\n    category: "${product.category}",`));
  if (at < 0) throw new Error(`${product.provider}: row not found in products.ts`);
  const end = source.indexOf("\n  },", at);
  let row = source.slice(at, end).replace(/rate: "[^"]*"/, `rate: "${next.rate}"`);
  if (next.aer) row = row.replace(/aer: "[^"]*"/, `aer: "${next.aer}"`);
  if (next.date) row = row.replace(/ date: "[^"]*"/, ` date: "${next.date}"`);
  row = row.replace(/checkedOn: "[^"]*"/, `checkedOn: "${today}"`);
  return source.slice(0, at) + row + source.slice(end);
}

async function fetchText(url, provider) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const html = await response.text();
  if (!html.trim()) throw new Error("empty page");
  return IN_SOURCE.has(provider) ? html.replace(/\\+"/g, '"') : pageText(html);
}

async function main() {
  const file = new URL("../src/lib/products.ts", import.meta.url);
  const { products } = await import(file.href);
  const today = new Date().toISOString().slice(0, 10);
  const pages = new Map();
  const errors = new Map();
  const readable = products.filter((p) => p.source && !BY_HAND.has(p.provider));
  await Promise.all(
    [...new Map(readable.map((p) => [p.source.url, p.provider]))].map(async ([url, provider]) => {
      // Twice, because these sites do drop the odd request.
      for (let attempt = 0; attempt < 2 && !pages.has(url); attempt++) {
        try {
          pages.set(url, await fetchText(url, provider));
        } catch (error) {
          errors.set(url, String(error.cause?.code ?? error.message).split("\n")[0]);
        }
      }
    })
  );

  let source = readFileSync(file, "utf8");
  const changed = [];
  const unread = [];
  const byHand = [];
  for (const product of products) {
    if (!product.source) continue;
    const name = `${product.provider}, ${product.category}`;
    if (BY_HAND.has(product.provider)) {
      byHand.push(`- ${name}: ${product.rate} on the site, last read ${product.source.checkedOn}. ${product.source.url}`);
      continue;
    }
    const text = pages.get(product.source.url);
    const next = text && readRow(`${product.provider}|${product.category}`, text);
    if (!next) {
      unread.push(`- ${name}: ${text ? "row not found, the page has changed" : `page did not load (${errors.get(product.source.url)})`}. ${product.source.url}`);
      continue;
    }
    if (next.rate === product.rate && next.aer === product.aer && (!next.date || next.date === product.date)) continue;
    changed.push(
      `- [ ] **${name}**: ${product.rate} → **${next.rate}**${next.aer ? `, AER ${product.aer} → **${next.aer}**` : ""}${next.date ? ` (${next.date})` : ""}. ${product.source.url}`
    );
    source = writeRow(source, product, next, today);
  }

  const report = [
    changed.length ? `Rates that differ from the site. Open each link and check the figure before merging.\n\n${changed.join("\n")}` : "Every rate the checker can read matches the site.",
    unread.length ? `\nCould not be read, so check these by hand:\n\n${unread.join("\n")}` : "",
    byHand.length ? `\nThese banks do not allow automated reading. Open them yourself:\n\n${byHand.join("\n")}` : "",
  ].join("\n");
  console.log(report);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report);
  if (process.env.RATES_REPORT) writeFileSync(process.env.RATES_REPORT, report);
  if (process.argv.includes("--write")) {
    if (changed.length) writeFileSync(file, source);
  } else if (changed.length || unread.length) process.exitCode = 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
