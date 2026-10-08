import { describe, expect, it } from "vitest";
import { DEFAULT_PLAN_INPUTS } from "@/lib/planSchema";
import { OPEN_PLAN_KEY, RETURN_FORM_KEY } from "./config";
import { parseOpenPlan, takeOpenPlan, takeReturnForm, writeOpenPlan, writeReturnForm } from "./openPlan";

function memoryStorage() {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
  };
}

const inputs = { ...DEFAULT_PLAN_INPUTS, targetAmount: "500000", liquidityNeed: "some" as const };
const id = "3f1c2a9e-1111-4222-8333-944455556666";

describe("open plan hand-off", () => {
  it("round-trips a plan and removes it after reading", () => {
    const storage = memoryStorage();
    expect(writeOpenPlan({ id, name: "House", inputs }, storage)).toBe(true);
    expect(takeOpenPlan(storage)).toEqual({ id, name: "House", inputs });
    expect(storage.map.has(OPEN_PLAN_KEY)).toBe(false);
    expect(takeOpenPlan(storage)).toBeNull();
  });

  it("ignores garbage and still clears the key", () => {
    const storage = memoryStorage();
    storage.setItem(OPEN_PLAN_KEY, "{not json");
    expect(takeOpenPlan(storage)).toBeNull();
    expect(storage.map.has(OPEN_PLAN_KEY)).toBe(false);
  });

  it("validates id, name and inputs", () => {
    expect(parseOpenPlan(null)).toBeNull();
    expect(parseOpenPlan([])).toBeNull();
    expect(parseOpenPlan({ id: "../x", name: "A", inputs })).toBeNull();
    expect(parseOpenPlan({ id: "abc", name: "", inputs })).toBeNull();
    expect(parseOpenPlan({ id: "abc", name: "A", inputs: "nope" })).toBeNull();
    const cleaned = parseOpenPlan({
      id: "abc",
      name: "  A  ",
      inputs: { targetAmount: 7, evil: "x", lossTolerance: "maybe" },
    });
    expect(cleaned?.name).toBe("A");
    expect(cleaned?.inputs.targetAmount).toBe("7");
    expect(cleaned?.inputs.lossTolerance).toBe("");
    expect(cleaned?.inputs).not.toHaveProperty("evil");
  });

  it("round-trips unsaved calculator entries", () => {
    const storage = memoryStorage();
    writeReturnForm(inputs, storage);
    expect(takeReturnForm(storage)).toEqual(inputs);
    expect(storage.map.has(RETURN_FORM_KEY)).toBe(false);
  });

  it("works without storage", () => {
    expect(takeOpenPlan(null)).toBeNull();
    expect(writeOpenPlan({ id: "a", name: "b", inputs }, null)).toBe(false);
  });
});
