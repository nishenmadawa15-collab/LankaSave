// Three-plan matching heuristic — spec section 14.
// A simple, transparent display filter over the verified product snapshot,
// not a personalized investment recommendation or eligibility engine.
//
// This module is locale-independent: it returns structural data (eligibility,
// a `reasonKey` discriminant) rather than English text. PlanMatches.tsx maps
// id + reasonKey to the translated dictionary strings.

import { products, parseRatePct, type Product } from "./products";

function byRateDescending(a: Product, b: Product): number {
  return parseRatePct(b.rate) - parseRatePct(a.rate);
}

export type LiquidityNeed = "anytime" | "some" | "locked" | "";
export type LossTolerance = "no" | "yes" | "";

export type PlanId = "capital-preservation" | "flexible-savings" | "long-term-growth";

export interface PlanMatch {
  id: PlanId;
  eligible: boolean;
  reasonKey: string;
  candidateProducts: Product[];
}

export function matchPlans(liquidityNeed: LiquidityNeed, lossTolerance: LossTolerance, months: number): PlanMatch[] {
  const capitalPreservation: PlanMatch = {
    id: "capital-preservation",
    eligible: lossTolerance !== "yes",
    reasonKey: lossTolerance === "yes" ? "reasonYes" : "reasonDefault",
    candidateProducts: products.filter((p) => p.kind === "fixed-deposit").sort(byRateDescending),
  };

  const flexibleSavings: PlanMatch = {
    id: "flexible-savings",
    eligible: liquidityNeed !== "locked",
    reasonKey: liquidityNeed === "locked" ? "reasonLocked" : "reasonDefault",
    candidateProducts: products.filter((p) => p.kind === "money-market-fund").sort(byRateDescending),
  };

  const longTermGrowth: PlanMatch = {
    id: "long-term-growth",
    eligible: lossTolerance === "yes" && months >= 36,
    reasonKey: lossTolerance !== "yes" ? "reasonNotYes" : months < 36 ? "reasonShort" : "reasonDefault",
    candidateProducts: products.filter((p) => p.kind === "growth-fund").sort(byRateDescending),
  };

  return [capitalPreservation, flexibleSavings, longTermGrowth];
}
