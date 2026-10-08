// Saved-plan data access (server-only). Every query is scoped by user id.
import { and, count, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { savedPlans, user, type SavedPlanRow } from "@/db/schema";
import {
  DEFAULT_PLAN_INPUTS,
  PLANS_PER_USER_MAX,
  parsePlanInputs,
  planNumber,
  type Plan,
  type PlanInputs,
  type PlanSummary,
} from "@/lib/planSchema";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isPlanId(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

/** Stored JSON (object on MySQL, string on MariaDB) → validated inputs. */
function rowInputs(raw: unknown): PlanInputs {
  let value = raw;
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      value = null;
    }
  }
  return parsePlanInputs(value) ?? { ...DEFAULT_PLAN_INPUTS };
}

function toPlan(row: SavedPlanRow): Plan {
  const inputs = rowInputs(row.inputs);
  return { ...summaryFrom(row, inputs), inputs };
}

function summaryFrom(row: Pick<SavedPlanRow, "id" | "name" | "createdAt" | "updatedAt">, inputs: PlanInputs): PlanSummary {
  return {
    id: row.id,
    name: row.name,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    targetAmount: planNumber(inputs.targetAmount),
    months: planNumber(inputs.months),
    monthlyContribution: planNumber(inputs.monthlyContribution),
  };
}

export async function listPlans(userId: string): Promise<PlanSummary[]> {
  const rows = await db
    .select()
    .from(savedPlans)
    .where(eq(savedPlans.userId, userId))
    .orderBy(desc(savedPlans.updatedAt), desc(savedPlans.createdAt))
    .limit(PLANS_PER_USER_MAX * 2);
  return rows.map((row) => summaryFrom(row, rowInputs(row.inputs)));
}

/** Full plans for the data export. */
export async function listFullPlans(userId: string): Promise<Plan[]> {
  const rows = await db
    .select()
    .from(savedPlans)
    .where(eq(savedPlans.userId, userId))
    .orderBy(desc(savedPlans.updatedAt), desc(savedPlans.createdAt));
  return rows.map(toPlan);
}

export async function getPlan(userId: string, id: string): Promise<Plan | null> {
  if (!isPlanId(id)) return null;
  const rows = await db
    .select()
    .from(savedPlans)
    .where(and(eq(savedPlans.id, id), eq(savedPlans.userId, userId)))
    .limit(1);
  return rows[0] ? toPlan(rows[0]) : null;
}

export type CreateResult = { ok: true; plan: Plan } | { ok: false; reason: "limit" | "no_user" };

export async function createPlan(userId: string, name: string, inputs: PlanInputs): Promise<CreateResult> {
  const id = crypto.randomUUID();
  const now = new Date();
  const outcome = await db.transaction(async (tx) => {
    // Lock the user's row so concurrent creates can't both pass the limit check.
    const owner = await tx.select({ id: user.id }).from(user).where(eq(user.id, userId)).for("update");
    if (owner.length === 0) return "no_user" as const;
    const [{ total }] = await tx.select({ total: count() }).from(savedPlans).where(eq(savedPlans.userId, userId));
    if (total >= PLANS_PER_USER_MAX) return "limit" as const;
    await tx.insert(savedPlans).values({ id, userId, name, inputs, createdAt: now, updatedAt: now });
    return "created" as const;
  });
  if (outcome !== "created") return { ok: false, reason: outcome };
  const plan = await getPlan(userId, id);
  if (!plan) throw new Error("created plan not found");
  return { ok: true, plan };
}

export async function updatePlan(
  userId: string,
  id: string,
  changes: { name?: string; inputs?: PlanInputs },
): Promise<Plan | null> {
  if (!isPlanId(id)) return null;
  const set: Partial<typeof savedPlans.$inferInsert> = { updatedAt: new Date() };
  if (changes.name !== undefined) set.name = changes.name;
  if (changes.inputs !== undefined) set.inputs = changes.inputs;
  // affectedRows counts only *changed* rows on MySQL, so re-read instead.
  await db
    .update(savedPlans)
    .set(set)
    .where(and(eq(savedPlans.id, id), eq(savedPlans.userId, userId)));
  return getPlan(userId, id);
}

export async function deletePlan(userId: string, id: string): Promise<boolean> {
  if (!isPlanId(id)) return false;
  const [result] = await db
    .delete(savedPlans)
    .where(and(eq(savedPlans.id, id), eq(savedPlans.userId, userId)));
  return result.affectedRows > 0;
}

/** Used by the account export. */
export async function getUserProfile(userId: string) {
  const rows = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerified: user.emailVerified,
      locale: user.locale,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  return rows[0] ?? null;
}

