"use client";

import { matchPlans, type LiquidityNeed, type LossTolerance } from "@/lib/plans";
import { isNegativeRate, parseRatePct, type Product } from "@/lib/products";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { getPlanInfo, getPlanReason } from "@/lib/i18n/planLabels";
import Provenance from "../Provenance";

export default function PlanMatches({
  liquidityNeed,
  lossTolerance,
  months,
}: {
  liquidityNeed: LiquidityNeed;
  lossTolerance: LossTolerance;
  months: number;
}) {
  const dict = useDictionary();
  const pm = dict.planMatches;

  if (liquidityNeed === "" || lossTolerance === "") {
    return (
      <div className="rounded-xl border border-dashed border-border-soft p-4 text-sm text-ink-muted">
        {pm.intro}
      </div>
    );
  }

  const plans = matchPlans(liquidityNeed, lossTolerance, months);
  const eligibleCount = plans.filter((p) => p.eligible).length;

  return (
    <div>
      <h4 className="font-semibold text-ink">{pm.heading}</h4>
      <p className="mt-1 text-xs text-ink-muted">{eligibleCount > 0 ? pm.noMatch : pm.introEmpty}</p>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {plans.map((plan) => {
          const info = getPlanInfo(dict, plan.id);
          const reason = getPlanReason(dict, plan.id, plan.reasonKey);
          return (
          <div
            key={plan.id}
            className={`rounded-xl border p-4 transition-all duration-300 motion-safe:hover:-translate-y-1 ${
              plan.eligible
                ? "border-primary bg-accent-soft/60 hover:shadow-lg"
                : "border-border-soft bg-surface-card opacity-70"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h5 className="font-semibold text-ink">{info.name}</h5>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
                  plan.eligible ? "bg-primary text-primary-foreground" : "border border-border-soft text-ink-muted"
                }`}
              >
                {plan.eligible ? pm.matches : pm.notShown}
              </span>
            </div>
            <p className="mt-2 text-xs text-ink-muted">{info.purpose}</p>
            <p className="mt-2 text-xs font-medium text-ink">{reason}</p>

            {plan.eligible && (
              <CandidateList products={plan.candidateProducts} bestRateLabel={pm.bestRate} strings={dict.products} />
            )}

            <p className="mt-3 text-xs text-ink-muted">{info.limitation}</p>
          </div>
          );
        })}
      </div>
    </div>
  );
}

function CandidateList({
  products,
  bestRateLabel,
  strings,
}: {
  products: Product[];
  bestRateLabel: string;
  strings: Dictionary["products"];
}) {
  const positiveRates = products.map((p) => parseRatePct(p.rate)).filter((r) => r > 0);
  const maxRate = Math.max(...positiveRates, 0.0001);

  return (
    <ul className="mt-3 space-y-2.5 border-t border-border-soft pt-3">
      {products.map((product, index) => {
        const isNegative = isNegativeRate(product.rate);
        const isBest = index === 0 && !isNegative && products.length > 1;
        const widthPct = isNegative ? 0 : Math.max(8, (parseRatePct(product.rate) / maxRate) * 100);

        return (
          <li key={`${product.provider}-${product.category}`} className="text-xs">
            <div className="flex items-start justify-between gap-2">
              <span className="text-ink">
                {product.provider} <span className="text-ink-muted">· {product.category}</span>
                {isBest && (
                  <span className="ml-1.5 inline-block shrink-0 rounded-full bg-primary px-1.5 py-0.5 text-xs font-semibold text-primary-foreground align-middle">
                    {bestRateLabel}
                  </span>
                )}
              </span>
              <span className={`tabular-nums shrink-0 font-semibold ${isNegative ? "text-danger" : "text-ink"}`}>
                {product.rate}
              </span>
            </div>
            {!isNegative && (
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-card">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${isBest ? "bg-primary" : "bg-primary/45"}`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            )}
            <Provenance product={product} strings={strings} />
          </li>
        );
      })}
    </ul>
  );
}
