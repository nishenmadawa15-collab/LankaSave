// Server-only database access. Never import this from client components.
import { drizzle, type MySql2Database } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";

export type Database = MySql2Database<typeof schema>;

// Cache on globalThis so Next.js dev hot-reloads don't open a new pool each time.
const globalForDb = globalThis as unknown as { lankasaveDb?: { pool: mysql.Pool; db: Database } };

function create(): { pool: mysql.Pool; db: Database } {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const pool = mysql.createPool({
    uri: url,
    connectionLimit: 5,
    maxIdle: 5,
    idleTimeout: 60_000,
    enableKeepAlive: true,
    charset: "utf8mb4_unicode_ci",
    // Store and read DATETIME values as UTC regardless of the server zone.
    timezone: "Z",
  });
  return { pool, db: drizzle(pool, { schema, mode: "default" }) };
}

/** Lazily created pooled Drizzle client (first call opens the pool). */
export function getDb(): Database {
  globalForDb.lankasaveDb ??= create();
  return globalForDb.lankasaveDb.db;
}

/** Close the pool (tests and scripts only). */
export async function closeDb(): Promise<void> {
  const current = globalForDb.lankasaveDb;
  globalForDb.lankasaveDb = undefined;
  if (current) await current.pool.end();
}

/**
 * The same client behind a lazy proxy: importing this module (e.g. during
 * `next build`, or on the Netlify preview with no database) never opens a
 * connection or requires DATABASE_URL — only the first query does.
 */
export const db: Database = new Proxy({} as Database, {
  get(_target, property) {
    const real = getDb();
    const value = Reflect.get(real, property, real);
    return typeof value === "function" ? value.bind(real) : value;
  },
  has(_target, property) {
    return Reflect.has(getDb(), property);
  },
});
