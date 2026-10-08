#!/usr/bin/env node
// Assemble the cPanel / Passenger hosting bundle from a finished `next build`
// (next.config.ts sets output: "standalone"). No dependencies — Node built-ins
// plus the system `tar` (and `zip` when available).
//
//   npm run build && node scripts/package-standalone.mjs
//
// Output:
//   dist/lankasave-hosting/                 the folder to upload (layout below)
//   dist/lankasave-hosting-<ver>-<id>.tar.gz
//   dist/lankasave-hosting-<ver>-<id>.zip   (only if a zip tool is available)
//
// Bundle layout (= the cPanel "Application root"):
//   app.js              startup file for "Setup Node.js App" (loads server/server.js)
//   package.json        minimal, no dependencies (safe if "Run NPM Install" is pressed)
//   migrate.mjs         `node migrate.mjs` applies pending DB migrations
//   tools/node_modules/ mysql2 (+ its pure-JS dependencies) for migrate.mjs
//   drizzle/            SQL migrations (+ phpmyadmin/ import files)
//   server/             Next.js standalone server: server.js, .next/, node_modules/, public/
//   .env.example        list of environment variables (template, no secrets)
//   README.txt          short instructions; full guide: docs/DEPLOY.md
//
// Build machine matters: node_modules contains native `sharp` binaries for the
// OS that ran `npm ci`. Bundles for the Linux host must be built on Linux (the
// GitHub Actions workflow does this); a bundle built on Windows is for local
// testing only.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync, copyFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nextDir = path.join(root, ".next");
const standaloneRoot = path.join(nextDir, "standalone");
const distDir = path.join(root, "dist");
const bundleName = "lankasave-hosting";
const bundleDir = path.join(distDir, bundleName);
const serverDir = path.join(bundleDir, "server");

function fail(message) {
  console.error(`package-standalone: ${message}`);
  process.exit(1);
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { stdio: "inherit", ...options });
  return !result.error && result.status === 0;
}

function hasCommand(command) {
  const result = spawnSync(command, ["--version"], { stdio: "ignore" });
  return !result.error && result.status === 0;
}

function dirSize(dir) {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) total += dirSize(full);
    else if (entry.isFile()) total += statSync(full).size;
  }
  return total;
}

const mb = (bytes) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

// --- 1. Find the standalone server -------------------------------------------
if (!existsSync(path.join(standaloneRoot, "server.js"))) {
  fail(
    ".next/standalone/server.js not found. Run `npm run build` first (next.config.ts must set output: \"standalone\"). " +
      "If server.js is nested deeper, Next.js picked a parent folder as the tracing root (a stray lockfile above the project?).",
  );
}
const buildId = readFileSync(path.join(nextDir, "BUILD_ID"), "utf8").trim();
const standaloneBuildId = readFileSync(path.join(standaloneRoot, ".next", "BUILD_ID"), "utf8").trim();
if (buildId !== standaloneBuildId) fail("the standalone output is stale (BUILD_ID mismatch). Run `npm run build` again.");

// --- 2. Fresh bundle folder ---------------------------------------------------
mkdirSync(distDir, { recursive: true });
for (const entry of readdirSync(distDir)) {
  if (entry === bundleName || entry.startsWith(`${bundleName}-`)) rmSync(path.join(distDir, entry), { recursive: true, force: true });
}
mkdirSync(bundleDir, { recursive: true });

// --- 3. Standalone server + the static files Next.js expects next to it -------
cpSync(standaloneRoot, serverDir, { recursive: true, verbatimSymlinks: true });
cpSync(path.join(nextDir, "static"), path.join(serverDir, ".next", "static"), { recursive: true });
if (existsSync(path.join(root, "public"))) {
  cpSync(path.join(root, "public"), path.join(serverDir, "public"), { recursive: true });
}

// Never ship env files: the standalone output can contain copies of local .env
// files (which hold development secrets). Production values belong in the
// hosting panel's environment variables.
const removedEnv = [];
for (const entry of readdirSync(serverDir)) {
  if (entry.startsWith(".env")) {
    rmSync(path.join(serverDir, entry), { force: true });
    removedEnv.push(entry);
  }
}
// Build-machine-only files that have no use on the server.
for (const entry of ["tsconfig.tsbuildinfo", "README.md", "docs"]) {
  rmSync(path.join(serverDir, entry), { recursive: true, force: true });
}

// --- 4. Startup file, migrations, docs ----------------------------------------
copyFileSync(path.join(root, "scripts", "passenger-app.cjs"), path.join(bundleDir, "app.js"));
copyFileSync(path.join(root, "scripts", "migrate.mjs"), path.join(bundleDir, "migrate.mjs"));

// migrate.mjs needs `mysql2`. The Next.js server bundles mysql2 into its own
// chunks (so server/node_modules doesn't contain it), so copy mysql2 and its
// pure-JavaScript dependency tree into tools/node_modules for the script.
function copyPackageTree(name, fromDir, toModules, seen) {
  // Resolve like Node does for a flat npm layout: nested first, then the root.
  const candidates = [path.join(fromDir, "node_modules", name), path.join(root, "node_modules", name)];
  const source = candidates.find((dir) => existsSync(path.join(dir, "package.json")));
  if (!source) fail(`dependency "${name}" not found in node_modules (needed by migrate.mjs)`);
  if (seen.has(source)) return;
  seen.add(source);
  const relative = path.relative(path.join(root, "node_modules"), source);
  cpSync(source, path.join(toModules, relative), {
    recursive: true,
    filter: (src) => !src.slice(source.length).split(path.sep).includes("node_modules"),
  });
  const manifest = JSON.parse(readFileSync(path.join(source, "package.json"), "utf8"));
  for (const dependency of Object.keys(manifest.dependencies ?? {})) {
    copyPackageTree(dependency, source, toModules, seen);
  }
}
copyPackageTree("mysql2", root, path.join(bundleDir, "tools", "node_modules"), new Set());
cpSync(path.join(root, "drizzle"), path.join(bundleDir, "drizzle"), { recursive: true });
copyFileSync(path.join(root, ".env.example"), path.join(bundleDir, ".env.example"));

const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
const commit =
  process.env.GITHUB_SHA ||
  spawnSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).stdout?.trim() ||
  "unknown";
const shortCommit = commit === "unknown" ? new Date().toISOString().slice(0, 10).replace(/-/g, "") : commit.slice(0, 7);
const builtAt = new Date().toISOString();
const nodeEngine = ">=20.9.0";

writeFileSync(
  path.join(bundleDir, "package.json"),
  `${JSON.stringify(
    {
      name: "lankasave-hosting",
      version: pkg.version,
      private: true,
      description: "LankaSave production bundle (Next.js standalone). No dependencies to install.",
      main: "app.js",
      scripts: {
        start: "node app.js",
        "db:migrate": "node migrate.mjs",
        "db:status": "node migrate.mjs --status",
      },
      engines: { node: nodeEngine },
    },
    null,
    2,
  )}\n`,
);

const publicSettings = {
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || "(not set: https://lankasave.netlify.app is used)",
  NEXT_PUBLIC_ACCOUNTS_ENABLED: process.env.NEXT_PUBLIC_ACCOUNTS_ENABLED || "(not set: accounts hidden)",
};

writeFileSync(
  path.join(bundleDir, "README.txt"),
  [
    "LankaSave hosting bundle",
    "========================",
    `Version ${pkg.version}  commit ${commit}  built ${builtAt}`,
    `Built on ${process.platform}-${process.arch} with Node ${process.version}`,
    "",
    "Baked into this build (change them = make a new build):",
    ...Object.entries(publicSettings).map(([key, value]) => `  ${key}=${value}`),
    "",
    "cPanel > Setup Node.js App:",
    "  Node.js version   20 or 22",
    "  Application mode  Production",
    "  Application root  the folder you extracted this bundle into",
    "  Startup file      app.js",
    "  Environment vars  see .env.example (DATABASE_URL, BETTER_AUTH_SECRET, ...)",
    "  Do NOT press \"Run NPM Install\" - everything is already inside server/.",
    "",
    "Database tables (first time, or after an update that adds migrations):",
    "  Either import drizzle/phpmyadmin/*.sql in phpMyAdmin (new database only),",
    "  or in Terminal/SSH, inside this folder:  node migrate.mjs",
    "  (needs DATABASE_URL set in that shell; `node migrate.mjs --status` lists them).",
    "",
    "Check it is running:  https://YOUR-DOMAIN/api/health  ->  {\"ok\":true,...}",
    "",
    "Full step-by-step guide: docs/DEPLOY.md in the GitHub repository.",
    "",
  ].join("\n"),
);

if (process.platform !== "linux") {
  console.warn(
    `\npackage-standalone: WARNING built on ${process.platform}. Native modules (sharp) are for this OS — ` +
      "use the Linux bundle from GitHub Actions for the real host.\n",
  );
}

// --- 5. Archives ----------------------------------------------------------------
const archiveBase = `${bundleName}-${pkg.version}-${shortCommit}`;
const tarName = `${archiveBase}.tar.gz`;
// Relative paths + cwd: GNU tar on Windows misreads "C:\..." as a remote host.
if (!run("tar", ["-czf", tarName, bundleName], { cwd: distDir })) fail("tar failed");

let zipName = null;
if (hasCommand("zip")) {
  zipName = `${archiveBase}.zip`;
  if (!run("zip", ["-qry", zipName, bundleName], { cwd: distDir })) zipName = null;
} else if (process.platform === "win32") {
  // Windows 10+ ships bsdtar, which can write zip files.
  const bsdtar = path.join(process.env.SystemRoot || "C:\\Windows", "System32", "tar.exe");
  if (existsSync(bsdtar)) {
    zipName = `${archiveBase}.zip`;
    if (!run(bsdtar, ["-a", "-cf", zipName, bundleName], { cwd: distDir })) zipName = null;
  }
}

console.log("\nHosting bundle ready:");
console.log(`  folder  dist/${bundleName}/  (${mb(dirSize(bundleDir))} unpacked)`);
console.log(`  archive dist/${tarName}  (${mb(statSync(path.join(distDir, tarName)).size)})`);
if (zipName) console.log(`  archive dist/${zipName}  (${mb(statSync(path.join(distDir, zipName)).size)})`);
if (removedEnv.length > 0) console.log(`  removed from bundle (secrets stay out): ${removedEnv.join(", ")}`);
console.log(`  baked in: ${Object.entries(publicSettings).map(([k, v]) => `${k}=${v}`).join("  ")}`);
