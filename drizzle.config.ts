import { defineConfig } from "drizzle-kit";

// `drizzle-kit migrate` / `generate` / `studio` run DDL, so they use the
// migration-only database user when one is configured: MIGRATE_DATABASE_URL
// first, DATABASE_URL (the app's restricted user) as the fallback that keeps
// local development and CI working unchanged. See docs/DEPLOY.md Part B.
if (!process.env.MIGRATE_DATABASE_URL && !process.env.DATABASE_URL) {
  try {
    process.loadEnvFile(".env.local");
  } catch {
    // No .env.local (e.g. production, where the panel sets env vars).
  }
}

const url = process.env.MIGRATE_DATABASE_URL || process.env.DATABASE_URL;
if (!url) throw new Error("Neither MIGRATE_DATABASE_URL nor DATABASE_URL is set (env var or .env.local)");

export default defineConfig({
  dialect: "mysql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url },
  strict: true,
  verbose: true,
});
