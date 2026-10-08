// Three-plan matching heuristic — spec section 14.
// A simple, transparent display filter over the verified product snapshot,
// not a personalized investment recommendation or eligibility engine.

import { products, parseRatePct, type Product } from "./products";

function byRateDescending(a: Product, b: Product): number {
  return parseRatePct(b.rate) - parseRatePct(a.rate);
}

export type LiquidityNeed = "anytime" | "some" | "locked" | "";
export type LossTolerance = "no" | "yes" | "";

export interface PlanMatch {
  id: "capital-preservation" | "flexible-savings" | "long-term-growth";
  name: string;
  purpose: string;
  limitation: string;
  eligible: boolean;
  reason: string;
  candidateProducts: Product[];
}

export function matchPlans(
  liquidityNeed: LiquidityNeed,
  lossTolerance: LossTolerance,
  months: number
): PlanMatch[] {
  const capitalPreservation: PlanMatch = {
    id: "capital-preservation",
    name: "Capital Preservation",
    purpose: "A defined goal with relatively limited tolerance for losses.",
    limitation:
      "Inflation, renewal rates and early-exit conditions affect the result — the label is not a no-loss guarantee.",
    eligible: lossTolerance !== "yes",
    reason:
      lossTolerance === "yes"
        ? "You indicated you can accept temporary drops, so growth-oriented options are shown instead."
        : "Matches a preference for capital stability.",
    candidateProducts: products.filter((p) => p.kind === "fixed-deposit").sort(byRateDescending),
  };

  const flexibleSavings: PlanMatch = {
    id: "flexible-savings",
    name: "Flexible Savings",
    purpose: "Regular contributions with a stronger need to access money.",
    limitation: "Fund returns and credit/liquidity exposure differ from bank deposits.",
    eligible: liquidityNeed !== "locked",
    reason:
      liquidityNeed === "locked"
        ? "You indicated you can lock funds in, so easier-access options are less of a priority."
        : "Matches a need for easier access to this money.",
    candidateProducts: products.filter((p) => p.kind === "money-market-fund").sort(byRateDescending),
  };

  const longTermGrowth: PlanMatch = {
    id: "long-term-growth",
    name: "Long-Term Growth",
    purpose: "A longer goal and ability to absorb losses.",
    limitation: "Capital can fall and the goal date can move.",
    eligible: lossTolerance === "yes" && months >= 36,
    reason:
      lossTolerance !== "yes"
        ? "Shown only when you can accept temporary drops in value."
        : months < 36
        ? "Usually suits goals of 3 years or more — your deadline is shorter."
        : "Matches a longer horizon and willingness to accept volatility.",
    candidateProducts: products.filter((p) => p.kind === "growth-fund").sort(byRateDescending),
  };

  return [capitalPreservation, flexibleSavings, longTermGrowth];
}
