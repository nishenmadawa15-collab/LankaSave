// Hand-off of a saved plan (or of unsaved calculator entries) between pages via
// sessionStorage. Values read back are untrusted and validated with the shared
// plan schema; anything malformed is ignored.

import { parsePlanInputs, parsePlanName, type PlanInputs } from "@/lib/planSchema";
import { OPEN_PLAN_KEY, RETURN_FORM_KEY } from "./config";

export interface OpenPlan {
  id: string;
  name: string;
  inputs: PlanInputs;
}

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

function session(): StorageLike | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

function readJson(storage: StorageLike, key: string): unknown {
  try {
    const raw = storage.getItem(key);
    storage.removeItem(key); // read once, whatever it contains
    if (raw === null || raw.length > 8192) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function parseOpenPlan(raw: unknown): OpenPlan | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const source = raw as Record<string, unknown>;
  if (typeof source.id !== "string" || !ID_PATTERN.test(source.id)) return null;
  const name = parsePlanName(source.name);
  const inputs = parsePlanInputs(source.inputs);
  if (!name || !inputs) return null;
  return { id: source.id, name, inputs };
}

export function writeOpenPlan(plan: OpenPlan, storage: StorageLike | null = session()): boolean {
  if (!storage) return false;
  try {
    storage.setItem(OPEN_PLAN_KEY, JSON.stringify(plan));
    return true;
  } catch {
    return false;
  }
}

/** Read and remove the plan the account page asked the calculator to open. */
export function takeOpenPlan(storage: StorageLike | null = session()): OpenPlan | null {
  if (!storage) return null;
  return parseOpenPlan(readJson(storage, OPEN_PLAN_KEY));
}

/** Keep the calculator's current entries while the visitor signs in to save them. */
export function writeReturnForm(inputs: PlanInputs, storage: StorageLike | null = session()): void {
  if (!storage) return;
  try {
    storage.setItem(RETURN_FORM_KEY, JSON.stringify({ inputs }));
  } catch {
    // storage full or disabled: the visitor just re-enters their numbers
  }
}

export function takeReturnForm(storage: StorageLike | null = session()): PlanInputs | null {
  if (!storage) return null;
  const raw = readJson(storage, RETURN_FORM_KEY);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  return parsePlanInputs((raw as Record<string, unknown>).inputs);
}

/** Forget any pending hand-offs (e.g. after the account is deleted). */
export function clearHandOffs(storage: StorageLike | null = session()): void {
  if (!storage) return;
  try {
    storage.removeItem(OPEN_PLAN_KEY);
    storage.removeItem(RETURN_FORM_KEY);
  } catch {
    // ignore
  }
}
