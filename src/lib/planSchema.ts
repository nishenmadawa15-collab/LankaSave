// Shared saved-plan contract: used by the plans API (server) and the account UI
// / calculator (client). Pure module — no server-only imports.

/** The calculator's FormState. Every numeric field is kept as the user typed it. */
export interface PlanInputs {
  targetAmount: string;
  startingBalance: string;
  monthlyIncome: string;
  monthlyExpenses: string;
  monthlyDebt: string;
  monthlyBuffer: string;
  months: string;
  monthlyContribution: string;
  annualReturnPct: string;
  liquidityNeed: "anytime" | "some" | "locked" | "";
  lossTolerance: "no" | "yes" | "";
}

export interface PlanSummary {
  id: string;
  name: string;
  /** ISO 8601 timestamps. */
  createdAt: string;
  updatedAt: string;
  /** Derived from inputs; null when the stored text isn't a finite number. */
  targetAmount: number | null;
  months: number | null;
  monthlyContribution: number | null;
}

export interface Plan extends PlanSummary {
  inputs: PlanInputs;
}

export const PLAN_NAME_MAX = 80;
export const PLANS_PER_USER_MAX = 50;
export const PLAN_TEXT_FIELD_MAX = 32;

export const DEFAULT_PLAN_INPUTS: Readonly<PlanInputs> = Object.freeze({
  targetAmount: "1000000",
  startingBalance: "0",
  monthlyIncome: "",
  monthlyExpenses: "",
  monthlyDebt: "",
  monthlyBuffer: "0",
  months: "60",
  monthlyContribution: "",
  annualReturnPct: "8",
  liquidityNeed: "",
  lossTolerance: "",
});

export const PLAN_TEXT_KEYS = [
  "targetAmount",
  "startingBalance",
  "monthlyIncome",
  "monthlyExpenses",
  "monthlyDebt",
  "monthlyBuffer",
  "months",
  "monthlyContribution",
  "annualReturnPct",
] as const;

const LIQUIDITY = ["anytime", "some", "locked"] as const;
const LOSS = ["no", "yes"] as const;

function own(source: object, key: string): unknown {
  return Object.prototype.hasOwnProperty.call(source, key)
    ? (source as Record<string, unknown>)[key]
    : undefined;
}

/**
 * Validate untrusted plan inputs (request bodies, sessionStorage, DB rows).
 * Same rules as the calculator's sanitizeDraftForm: known keys only, strings
 * up to 32 chars, finite numbers converted to strings, enums checked, anything
 * invalid or missing falls back to the calculator default. Returns null only
 * when the value isn't a plain object at all.
 */
export function parsePlanInputs(raw: unknown): PlanInputs | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const inputs: PlanInputs = { ...DEFAULT_PLAN_INPUTS };
  for (const key of PLAN_TEXT_KEYS) {
    const value = own(raw, key);
    if (typeof value === "string" && value.length <= PLAN_TEXT_FIELD_MAX) inputs[key] = value;
    else if (typeof value === "number" && Number.isFinite(value)) inputs[key] = String(value);
  }
  const liquidity = own(raw, "liquidityNeed");
  if ((LIQUIDITY as readonly unknown[]).includes(liquidity)) {
    inputs.liquidityNeed = liquidity as PlanInputs["liquidityNeed"];
  }
  const loss = own(raw, "lossTolerance");
  if ((LOSS as readonly unknown[]).includes(loss)) {
    inputs.lossTolerance = loss as PlanInputs["lossTolerance"];
  }
  return inputs;
}

/** Number from a stored text field ("1,000,000" → 1000000), or null. */
export function planNumber(value: string): number | null {
  const trimmed = value.replace(/,/g, "").trim();
  if (trimmed === "") return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}

/** Trim and validate a plan name; null when empty or longer than PLAN_NAME_MAX. */
export function parsePlanName(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  // Strip control characters (incl. newlines) so names render on one line.
  const name = raw.replace(/[\u0000-\u001f\u007f]/g, " ").trim();
  if (name.length < 1 || name.length > PLAN_NAME_MAX) return null;
  return name;
}
