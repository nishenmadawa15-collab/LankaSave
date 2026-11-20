"use client";

// The retirement plan as one picture: the pot building up to the retirement
// date, then draining over the drawdown years, against the pot it needs.
//
// ponytail: this is deliberately not the wizard's ProjectionChart. That one
// plots two climbing series — contributions and balance — against a flat target,
// and tweens the paths with framer-motion. This is one two-phase line with a
// kink at the retirement date, beside a reference line that is flat and then
// falls to zero; there is no second series, no flat target and no scrubbing to
// re-fit. Only the axis helpers were worth sharing, and they moved to
// ./chartAxis. Plain SVG with no motion library also keeps this chunk small,
// which the route's first-load budget needs. Nothing here animates, so
// prefers-reduced-motion has nothing to collapse.

import { retirementSeries, type RetirementInputs } from "@/lib/calculatorTools";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { useMoney } from "@/lib/i18n/useMoney";
import { formatDuration, formatTemplate } from "@/lib/i18n/format";
import { formatTick, niceStep, useChartWidth } from "./chartAxis";

const HEIGHT = 250;
const PAD = { top: 28, right: 12, bottom: 30, left: 6 };
/** Plenty for a smooth line without a path string thousands of characters long. */
const MAX_SAMPLES = 180;

export default function RetirementProjectionChart({ inputs }: { inputs: RetirementInputs }) {
  const dict = useDictionary();
  const money = useMoney();
  const c = dict.tools.retirement.chart;
  const { ref: wrapRef, width } = useChartWidth();

  const { points, retirementMonth, exhaustedMonth } = retirementSeries(inputs);
  const horizon = points.length - 1;
  // One point is a plan with nothing to draw — no wait and no drawdown.
  if (horizon < 1) return null;

  // ---- scales -------------------------------------------------------------
  const plotW = Math.max(1, width - PAD.left - PAD.right);
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const dataMax = Math.max(1, ...points.map((p) => Math.max(p.pot, p.needed)));
  const yTickCount = 4;
  const step = niceStep(dataMax * 1.06, yTickCount);
  const yMax = Math.ceil((dataMax * 1.06) / step) * step;
  const x = (month: number) => PAD.left + (month / horizon) * plotW;
  const y = (v: number) => PAD.top + (1 - v / yMax) * plotH;
  const baseY = y(0);

  const yTicks: number[] = [];
  for (let v = step; v <= yMax + step / 2; v += step) yTicks.push(v);

  // ---- paths --------------------------------------------------------------
  // Every month is computed, but only a sample is drawn. The retirement date,
  // the month the pot runs out and the final month are always kept: they are the
  // corners of the shape, and a stride that skipped them would round them off.
  const stride = Math.max(1, Math.ceil(horizon / MAX_SAMPLES));
  const sampled = points.filter(
    (_, i) => i % stride === 0 || i === retirementMonth || i === horizon || i === exhaustedMonth
  );
  const line = (key: "pot" | "needed") =>
    sampled.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.month).toFixed(1)},${y(p[key]).toFixed(1)}`).join(" ");
  const potLine = line("pot");
  const potArea = `${potLine} L${x(horizon).toFixed(1)},${baseY.toFixed(1)} L${x(0).toFixed(1)},${baseY.toFixed(1)} Z`;

  // ---- age axis -----------------------------------------------------------
  const startAge = Number.isFinite(inputs.currentAge) ? Math.max(0, Math.round(inputs.currentAge)) : 0;
  const ageAt = (month: number) => startAge + Math.round(month / 12);
  const maxXTicks = Math.max(2, Math.floor(plotW / 68));
  const everyYears = Math.max(1, Math.ceil(horizon / 12 / maxXTicks));
  const xTicks: number[] = [];
  for (let month = 0; month <= horizon; month += everyYears * 12) xTicks.push(month);

  const retireX = x(retirementMonth);
  const retireAge = ageAt(retirementMonth);
  const exhaustedX = exhaustedMonth === null ? 0 : x(exhaustedMonth);

  // ---- text ---------------------------------------------------------------
  const summary = `${formatTemplate(c.summary, {
    pot: money(points[retirementMonth].pot),
    age: retireAge,
    needed: money(points[retirementMonth].needed),
  })} ${
    exhaustedMonth === null
      ? formatTemplate(c.summaryLasts, { time: formatDuration(dict.duration, horizon - retirementMonth) })
      : formatTemplate(c.summaryRunsOut, {
          age: ageAt(exhaustedMonth),
          time: formatDuration(dict.duration, horizon - exhaustedMonth),
        })
  }`;

  return (
    <figure
      className="mt-5 rounded-2xl border border-border-soft bg-surface-card p-4
        [--chart-pot:var(--primary)] dark:[--chart-pot:color-mix(in_oklab,var(--primary)_85%,var(--surface-card))]"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <h3 className="font-display text-base font-bold text-ink">
          {c.title}
        </h3>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted" aria-hidden="true">
          <li className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 rounded-full bg-[var(--chart-pot)]" />
            {c.legendPot}
          </li>
          <li className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-ink-muted" />
            {c.legendNeeded}
          </li>
        </ul>
      </div>

      <div ref={wrapRef} className="mt-2 w-full">
        {/* An aid beside the figures, not a control: the amounts live in the
            result list above, so the chart only has to carry a name and a
            readable alternative, which the caption below also shows. */}
        <svg
          role="img"
          aria-label={`${c.title}. ${summary}`}
          viewBox={`0 0 ${width} ${HEIGHT}`}
          width="100%"
          height={HEIGHT}
          className="block select-none overflow-visible"
        >
          {yTicks.map((v) => (
            <g key={v}>
              <line
                x1={PAD.left}
                x2={PAD.left + plotW}
                y1={y(v)}
                y2={y(v)}
                stroke="var(--border-soft)"
                strokeWidth={1}
              />
              <text
                x={PAD.left}
                y={y(v) - 5}
                fontSize={11}
                fill="var(--ink-muted)"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {formatTick(v)}
              </text>
            </g>
          ))}

          {/* Zero, where the pot ends up */}
          <line
            x1={PAD.left}
            x2={PAD.left + plotW}
            y1={baseY}
            y2={baseY}
            stroke="var(--border-soft)"
            strokeWidth={1}
          />

          {xTicks.map((month) => (
            <text
              key={month}
              x={x(month)}
              y={HEIGHT - 8}
              fontSize={11}
              fill="var(--ink-muted)"
              textAnchor={month === 0 ? "start" : x(month) > PAD.left + plotW - 30 ? "end" : "middle"}
            >
              {formatTemplate(c.ageTick, { n: ageAt(month) })}
            </text>
          ))}

          <path d={potArea} fill="color-mix(in oklab, var(--chart-pot) 16%, transparent)" />

          {/* The retirement date: saving stops here and drawing starts */}
          <line
            x1={retireX}
            x2={retireX}
            y1={PAD.top - 6}
            y2={baseY}
            stroke="var(--ink-muted)"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
          <text
            x={retireX + (retireX > PAD.left + plotW - 100 ? -6 : 6)}
            y={PAD.top - 12}
            fontSize={11}
            fontWeight={600}
            fill="var(--ink)"
            textAnchor={retireX > PAD.left + plotW - 100 ? "end" : "start"}
            paintOrder="stroke"
            stroke="var(--surface-card)"
            strokeWidth={4}
            strokeLinejoin="round"
          >
            {formatTemplate(c.retireAt, { n: retireAge })}
          </text>

          <path
            d={line("needed")}
            fill="none"
            stroke="var(--ink-muted)"
            strokeWidth={1.5}
            strokeDasharray="5 4"
            strokeLinejoin="round"
          />
          <path
            d={potLine}
            fill="none"
            stroke="var(--chart-pot)"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {exhaustedMonth !== null && (
            <g>
              <circle
                cx={exhaustedX}
                cy={baseY}
                r={5}
                fill="var(--warn)"
                stroke="var(--surface-card)"
                strokeWidth={2}
              />
              <text
                x={exhaustedX + (exhaustedX > PAD.left + plotW - 120 ? -9 : 9)}
                y={baseY - 9}
                fontSize={11}
                fontWeight={600}
                fill="var(--ink)"
                textAnchor={exhaustedX > PAD.left + plotW - 120 ? "end" : "start"}
                paintOrder="stroke"
                stroke="var(--surface-card)"
                strokeWidth={4}
                strokeLinejoin="round"
              >
                {formatTemplate(c.runsOut, { n: ageAt(exhaustedMonth) })}
              </text>
            </g>
          )}
        </svg>
      </div>

      <figcaption className="mt-2 text-sm leading-relaxed text-ink">{summary}</figcaption>
    </figure>
  );
}
