#!/usr/bin/env node
// Apply pending database migrations from ./drizzle on a server that has only the
// production bundle (no drizzle-kit, no npm install). Copied into the hosting
// bundle as `migrate.mjs` by scripts/package-standalone.mjs.
//
//   node migrate.mjs            apply pending migrations
//   node migrate.mjs --status   list migrations and whether they are applied
//
// It follows drizzle-kit's MySQL migrator exactly: the same `__drizzle_migrations`
// table, the same sha256 hash of each drizzle/<tag>.sql file and the journal's
// `when` timestamp, so it can be mixed freely with `npm run db:migrate` and with
// the phpMyAdmin import (drizzle/phpmyadmin/*.sql records the same row).
//
// Connection: MIGRATE_DATABASE_URL if set, otherwise DATABASE_URL (from the
// environment, or a .env file next to this script). Migrations issue DDL
// (CREATE/ALTER/DROP), which the running app's database user deliberately does
// not have — so production sets MIGRATE_DATABASE_URL to the migration-only user
// and leaves DATABASE_URL as the app's SELECT/INSERT/UPDATE/DELETE user. With
// only DATABASE_URL set, behaviour is exactly as before. See docs/DEPLOY.md Part B.
// Uses only Node built-ins and `mysql2` (shipped in the bundle's tools/ folder).
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const statusOnly = process.argv.includes("--status");

if (!process.env.MIGRATE_DATABASE_URL && !process.env.DATABASE_URL) {
  for (const name of [".env", ".env.local"]) {
    const file = path.join(here, name);
    if (existsSync(file)) {
      process.loadEnvFile(file);
      break;
    }
  }
}
const url = process.env.MIGRATE_DATABASE_URL || process.env.DATABASE_URL;
if (!url) {
  console.error("Neither MIGRATE_DATABASE_URL nor DATABASE_URL is set. Example (one line, in a shell):");
  console.error("  MIGRATE_DATABASE_URL='mysql://USER:PASSWORD@localhost:3306/DBNAME' node migrate.mjs");
  process.exit(1);
}
console.log(
  process.env.MIGRATE_DATABASE_URL
    ? "Connecting with MIGRATE_DATABASE_URL (migration/DDL user)."
    : "Connecting with DATABASE_URL (MIGRATE_DATABASE_URL is not set).",
);

// In the bundle: ./drizzle next to this file. In the repo (scripts/): ../drizzle.
const migrationsDir = [path.join(here, "drizzle"), path.join(here, "..", "drizzle")].find((dir) =>
  existsSync(path.join(dir, "meta", "_journal.json")),
);
if (!migrationsDir) {
  console.error("Could not find the drizzle/ migrations folder next to this script.");
  process.exit(1);
}
const journal = JSON.parse(readFileSync(path.join(migrationsDir, "meta", "_journal.json"), "utf8"));
const migrations = journal.entries.map((entry) => {
  const sql = readFileSync(path.join(migrationsDir, `${entry.tag}.sql`), "utf8");
  return {
    tag: entry.tag,
    when: entry.when,
    hash: createHash("sha256").update(sql).digest("hex"),
    statements: sql
      .split("--> statement-breakpoint")
      .map((statement) => statement.trim())
      .filter(Boolean),
  };
});

// mysql2 comes from ./tools/node_modules in the hosting bundle (the packaging
// script copies it there), or from the project's node_modules in the repo.
function loadMysql() {
  for (const base of [path.join(here, "tools"), here]) {
    try {
      return createRequire(path.join(base, "noop.js"))("mysql2/promise");
    } catch {
      // try the next location
    }
  }
  console.error("Could not load mysql2. Run this from the extracted hosting bundle folder.");
  process.exit(1);
}
const mysql = loadMysql();
const connection = await mysql.createConnection({ uri: url, multipleStatements: false, charset: "utf8mb4_unicode_ci" });

try {
  await connection.query(
    "CREATE TABLE IF NOT EXISTS `__drizzle_migrations` (`id` serial primary key, `hash` text not null, `created_at` bigint)",
  );
  const [rows] = await connection.query(
    "SELECT `id`, `hash`, `created_at` FROM `__drizzle_migrations` ORDER BY `created_at` DESC LIMIT 1",
  );
  const lastApplied = rows.length > 0 ? Number(rows[0].created_at) : null;
  const pending = migrations.filter((m) => lastApplied === null || lastApplied < m.when);

  if (statusOnly) {
    for (const m of migrations) {
      console.log(`${pending.includes(m) ? "PENDING" : "applied"}  ${m.tag}`);
    }
  } else if (pending.length === 0) {
    console.log("Database is up to date — nothing to apply.");
  } else {
    for (const m of pending) {
      console.log(`Applying ${m.tag} (${m.statements.length} statements)...`);
      // MySQL commits DDL implicitly, so a transaction can't roll back a half
      // applied migration; statements run in order and stop at the first error.
      for (const statement of m.statements) {
        await connection.query(statement);
      }
      await connection.query("INSERT INTO `__drizzle_migrations` (`hash`, `created_at`) VALUES (?, ?)", [
        m.hash,
        m.when,
      ]);
      console.log(`  done: ${m.tag}`);
    }
    console.log("All migrations applied.");
  }
} catch (error) {
  console.error("Migration failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await connection.end();
}
