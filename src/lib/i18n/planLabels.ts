import type { PlanId } from "@/lib/plans";
import type { Dictionary } from "./dictionary";

export function getPlanInfo(dict: Dictionary, id: PlanId) {
  switch (id) {
    case "capital-preservation":
      return dict.planMatches.capitalPreservation;
    case "flexible-savings":
      return dict.planMatches.flexibleSavings;
    case "long-term-growth":
      return dict.planMatches.longTermGrowth;
  }
}

export function getPlanReason(dict: Dictionary, id: PlanId, reasonKey: string): string {
  const info = getPlanInfo(dict, id) as unknown as Record<string, string>;
  return info[reasonKey] ?? info.reasonDefault;
}
