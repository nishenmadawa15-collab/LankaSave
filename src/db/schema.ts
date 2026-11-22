// Database schema (MySQL 8 / MariaDB 10.6+, utf8mb4).
//
// The first six tables are the ones Better Auth 1.7.25's Drizzle adapter needs
// (`two_factor` belongs to its two-factor plugin).
// The adapter looks tables up by model name (the keys of `authSchema`) and
// columns by their camelCase JS property names; the SQL column names are
// snake_case. Ids are Better Auth's random 32-char strings (varchar(36)).

import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  datetime,
  index,
  int,
  json,
  mysqlTable,
  text,
  varchar,
} from "drizzle-orm/mysql-core";

// DATETIME(3) rather than TIMESTAMP: no year-2038 limit and no session
// time-zone conversion. Drizzle writes and reads these as UTC.
const createdAt = () =>
  datetime("created_at", { mode: "date", fsp: 3 }).notNull().default(sql`CURRENT_TIMESTAMP(3)`);
const updatedAt = () =>
  datetime("updated_at", { mode: "date", fsp: 3 })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP(3)`)
    .$onUpdate(() => new Date());

export const user = mysqlTable("user", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique("user_email_unique"),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  /** Preferred email language: "en" | "si" | "ta" (Better Auth additionalField). */
  locale: varchar("locale", { length: 8 }),
  /** Set by the two-factor plugin once TOTP enrolment is confirmed. */
  twoFactorEnabled: boolean("two_factor_enabled").notNull().default(false),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const session = mysqlTable(
  "session",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    expiresAt: datetime("expires_at", { mode: "date", fsp: 3 }).notNull(),
    token: varchar("token", { length: 255 }).notNull().unique("session_token_unique"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    ipAddress: varchar("ip_address", { length: 64 }),
    userAgent: text("user_agent"),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (t) => [index("session_user_id_idx").on(t.userId)],
);

export const account = mysqlTable(
  "account",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    accountId: varchar("account_id", { length: 255 }).notNull(),
    providerId: varchar("provider_id", { length: 64 }).notNull(),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: datetime("access_token_expires_at", { mode: "date", fsp: 3 }),
    refreshTokenExpiresAt: datetime("refresh_token_expires_at", { mode: "date", fsp: 3 }),
    scope: text("scope"),
    password: text("password"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("account_user_id_idx").on(t.userId)],
);

export const verification = mysqlTable(
  "verification",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    identifier: varchar("identifier", { length: 255 }).notNull(),
    value: text("value").notNull(),
    expiresAt: datetime("expires_at", { mode: "date", fsp: 3 }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("verification_identifier_idx").on(t.identifier)],
);

/**
 * TOTP enrolment, one row per user, for Better Auth's two-factor plugin. The
 * secret and the backup codes are stored encrypted by the plugin with
 * BETTER_AUTH_SECRET, so a database dump alone does not yield working codes.
 */
export const twoFactor = mysqlTable(
  "two_factor",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** AES-encrypted TOTP secret. */
    secret: varchar("secret", { length: 255 }).notNull(),
    /** AES-encrypted list of single-use recovery codes. */
    backupCodes: text("backup_codes").notNull(),
    /** False between enrolment and the first correct code — see src/lib/auth.ts. */
    verified: boolean("verified").notNull().default(true),
    /** Consecutive failures; the plugin locks the account after 10 for 15 minutes. */
    failedVerificationCount: int("failed_verification_count").notNull().default(0),
    lockedUntil: datetime("locked_until", { mode: "date", fsp: 3 }),
  },
  (t) => [index("two_factor_user_id_idx").on(t.userId)],
);

/** Better Auth rate-limit counters (rateLimit.storage = "database"). */
export const rateLimit = mysqlTable("rate_limit", {
  id: varchar("id", { length: 36 }).primaryKey(),
  key: varchar("key", { length: 255 }).notNull().unique("rate_limit_key_unique"),
  count: int("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});

/** A user's saved calculator plans. Deleted with the user (FK cascade). */
export const savedPlans = mysqlTable(
  "saved_plans",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    inputs: json("inputs").notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("saved_plans_user_updated_idx").on(t.userId, t.updatedAt)],
);

/** Model-name → table map for Better Auth's Drizzle adapter. */
export const authSchema = { user, session, account, verification, rateLimit, twoFactor };

export type SavedPlanRow = typeof savedPlans.$inferSelect;
