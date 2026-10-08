"use client";

// Balance-over-time projection: your contributions vs. the modeled balance, month by
// month up to the deadline. Plain SVG + framer-motion; colors come from the theme
// tokens in globals.css so it follows light/dark. Scrubbing works with pointer
// (mouse, tap, drag) and keyboard (arrow keys while focused), with the value shown in
// a readout above the plot rather than a hover-only tooltip.

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { formatLKR, monthsToReachTarget, projectionSeries, type ProjectionPoint } from "@/lib/calculator";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { formatDuration, formatTemplate } from "@/lib/i18n/dictionary";

interface ProjectionChartProps {
  targetAmount: number;
  startingBalance: number;
  monthlyContribution: number;
  annualReturnPct: number;
  months: number;
}

const HEIGHT = 260;
const PAD = { top: 30, right: 14, bottom: 30, left: 6 };
// Fixed sample count so every path string has the same shape and framer-motion can
// tween `d` smoothly when inputs change.
const SAMPLES = 97;

const lkr0 = new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR", maximumFractionDigits: 0 });
function formatTick(n: number): string {
  return lkr0.format(Math.round(n));
}

function niceStep(maxValue: number, maxTicks: number): number {
  const raw = maxValue / Math.max(1, maxTicks);
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const unit = raw / pow;
  const nice = unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 2.5 ? 2.5 : unit <= 5 ? 5 : 10;
  return nice * pow;
}

/** Linear interpolation of the monthly series at a fractional month. */
function sampleAt(series: ProjectionPoint[], m: number): { balance: number; contributed: number } {
  const lo = Math.max(0, Math.min(series.length - 1, Math.floor(m)));
  const hi = Math.min(series.length - 1, lo + 1);
  const t = m - lo;
  const a = series[lo];
  const b = series[hi];
  return {
    balance: a.balance + (b.balance - a.balance) * t,
    contributed: a.contributed + (b.contributed - a.contributed) * t,
  };
}

export default function ProjectionChart({
  targetAmount,
  startingBalance,
  monthlyContribution,
  annualReturnPct,
  months,
}: ProjectionChartProps) {
  const dict = useDictionary();
  const c = dict.wizard.chart;
  const reduceMotion = useReducedMotion();
  const ids = useId();
  const titleId = `${ids}-title`;
  const readoutId = `${ids}-readout`;
  const hintId = `${ids}-hint`;
  const tableId = `${ids}-table`;

  // Track the rendered width so the viewBox maps 1:1 to CSS pixels: text stays a
  // readable size at phone widths instead of being scaled down with the drawing.
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => setWidth(Math.max(260, Math.round(el.getBoundingClientRect().width)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const horizon = Math.max(1, Math.floor(months));
  const series = useMemo(
    () => projectionSeries(startingBalance, monthlyContribution, annualReturnPct, horizon),
    [startingBalance, monthlyContribution, annualReturnPct, horizon]
  );
  const final = series[series.length - 1];
  const reachedMonth = useMemo(() => {
    const m = monthsToReachTarget(targetAmount, startingBalance, monthlyContribution, annualReturnPct, horizon);
    return m !== null && m <= horizon ? m : null;
  }, [targetAmount, startingBalance, monthlyContribution, annualReturnPct, horizon]);

  const [active, setActive] = useState<number | null>(null);
  const [showTable, setShowTable] = useState(false);
  const activeMonth = active === null ? horizon : Math.min(active, horizon);
  const activePoint = series[activeMonth];

  // ---- scales -------------------------------------------------------------
  const plotW = width - PAD.left - PAD.right;
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const dataMax = Math.max(targetAmount, ...series.map((p) => Math.max(p.balance, p.contributed)), 1);
  const dataMin = Math.min(0, ...series.map((p) => p.balance));
  const yTickCount = 4;
  const step = niceStep((dataMax - dataMin) * 1.06, yTickCount);
  const yMax = Math.ceil((dataMax * 1.06) / step) * step;
  const yMin = dataMin < 0 ? Math.floor(dataMin / step) * step : 0;
  const x = (m: number) => PAD.left + (m / horizon) * plotW;
  const y = (v: number) => PAD.top + (1 - (v - yMin) / (yMax - yMin)) * plotH;
  const baseY = y(Math.max(0, yMin));

  const yTicks: number[] = [];
  for (let v = yMin; v <= yMax + step / 2; v += step) yTicks.push(v);

  // X ticks: whole years where possible; months for short horizons. Thin them out so
  // labels never collide at narrow widths (~64px per label).
  const maxXTicks = Math.max(2, Math.floor(plotW / 72));
  const xTicks: { m: number; label: string }[] = [];
  if (horizon >= 18) {
    const years = Math.floor(horizon / 12);
    const every = Math.max(1, Math.ceil(years / maxXTicks));
    for (let yr = every; yr <= years; yr += every) {
      xTicks.push({ m: yr * 12, label: formatTemplate(c.yearTick, { n: yr }) });
    }
  } else {
    const every = Math.max(1, Math.ceil(horizon / maxXTicks));
    for (let mo = every; mo <= horizon; mo += every) {
      xTicks.push({ m: mo, label: formatTemplate(c.monthTick, { n: mo }) });
    }
  }

  // ---- paths (fixed sample count) ----------------------------------------
  const paths = useMemo(() => {
    const pts = Array.from({ length: SAMPLES }, (_, i) => {
      const m = (i / (SAMPLES - 1)) * horizon;
      const s = sampleAt(series, m);
      return { x: x(m), yb: y(s.balance), yc: y(s.contributed) };
    });
    const f = (n: number) => n.toFixed(2);
    const line = (key: "yb" | "yc") => pts.map((p, i) => `${i === 0 ? "M" : "L"}${f(p.x)},${f(p[key])}`).join(" ");
    const balanceLine = line("yb");
    const contribLine = line("yc");
    const contribArea =
      `${contribLine} L${f(pts[pts.length - 1].x)},${f(baseY)} L${f(pts[0].x)},${f(baseY)} Z`;
    const growthArea =
      `${balanceLine} ` +
      [...pts].reverse().map((p) => `L${f(p.x)},${f(p.yc)}`).join(" ") +
      " Z";
    return { balanceLine, contribLine, contribArea, growthArea };
    // x/y are derived from the values listed here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [series, horizon, width, yMax, yMin]);

  const tween = reduceMotion ? { duration: 0 } : { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const };
  const draw = reduceMotion ? { duration: 0 } : { duration: 1.1, ease: [0.22, 1, 0.36, 1] as const };

  // ---- interaction --------------------------------------------------------
  const svgRef = useRef<SVGSVGElement>(null);
  function monthFromPointer(e: PointerEvent<SVGSVGElement>): number {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return horizon;
    const px = ((e.clientX - rect.left) / rect.width) * width;
    const m = Math.round(((px - PAD.left) / plotW) * horizon);
    return Math.max(0, Math.min(horizon, m));
  }
  function onPointerDown(e: PointerEvent<SVGSVGElement>) {
    setActive(monthFromPointer(e));
    if (e.pointerType !== "mouse") e.currentTarget.setPointerCapture?.(e.pointerId);
  }
  function onPointerMove(e: PointerEvent<SVGSVGElement>) {
    if (e.pointerType === "mouse" || e.buttons > 0 || e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      setActive(monthFromPointer(e));
    }
  }
  function onKeyDown(e: KeyboardEvent<SVGSVGElement>) {
    const big = Math.max(1, Math.min(12, Math.round(horizon / 10)));
    let delta: number | null = null;
    let absolute: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") delta = e.shiftKey ? big : 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") delta = -(e.shiftKey ? big : 1);
    else if (e.key === "PageUp") delta = 12;
    else if (e.key === "PageDown") delta = -12;
    else if (e.key === "Home") absolute = 0;
    else if (e.key === "End") absolute = horizon;
    else if (e.key === "Escape") {
      setActive(null);
      return;
    }
    if (delta === null && absolute === null) return;
    e.preventDefault();
    setActive((prev) => {
      const from = prev === null ? horizon : Math.min(prev, horizon);
      const next = absolute ?? from + (delta ?? 0);
      return Math.max(0, Math.min(horizon, next));
    });
  }

  // ---- text ---------------------------------------------------------------
  const timeLabel = (m: number) => (m === 0 ? c.today : formatTemplate(c.readoutTime, { month: m, time: formatDuration(dict.duration, m) }));
  const summary =
    formatTemplate(c.summary, {
      time: formatDuration(dict.duration, horizon),
      monthly: formatLKR(monthlyContribution),
      balance: formatLKR(final.balance),
      contributed: formatLKR(final.contributed),
      growth: formatLKR(final.balance - final.contributed),
    }) +
    " " +
    (reachedMonth !== null
      ? formatTemplate(c.summaryReached, { target: formatLKR(targetAmount), reached: formatDuration(dict.duration, reachedMonth) })
      : formatTemplate(c.summaryShort, {
          target: formatLKR(targetAmount),
          amount: formatLKR(Math.max(0, targetAmount - final.balance)),
        }));

  const tableRows = useMemo(() => {
    const rows: ProjectionPoint[] = [];
    for (let m = 12; m <= horizon; m += 12) rows.push(series[m]);
    if (horizon % 12 !== 0) rows.push(series[horizon]);
    return rows;
  }, [series, horizon]);

  const targetY = y(targetAmount);
  const targetLabel = formatTemplate(c.target, { amount: formatTick(targetAmount) });
  const ax = x(activeMonth);
  const reachedX = reachedMonth !== null ? x(reachedMonth) : 0;
  // The "reached" label sits above the target line, left of the marker (the lines are
  // still below the target there); flip to the right only when there is no room.
  const reachedAnchor = reachedMonth !== null && reachedX < PAD.left + 140 ? "start" : "end";

  return (
    <figure
      className="mt-8 rounded-2xl border border-border-soft bg-surface-card p-4 sm:p-5
        [--chart-proj:var(--primary)] [--chart-contrib:color-mix(in_oklab,var(--gold)_70%,var(--ink))]
        dark:[--chart-proj:color-mix(in_oklab,var(--primary)_85%,var(--surface-card))]
        dark:[--chart-contrib:color-mix(in_oklab,var(--gold)_70%,var(--danger-soft))]"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <h3 id={titleId} className="font-display text-base font-bold text-ink">
          {c.title}
        </h3>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted" aria-hidden="true">
          <li className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 rounded-full bg-[var(--chart-proj)]" />
            {c.legendProjected}
          </li>
          <li className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-4 rounded-sm bg-[color-mix(in_oklab,var(--chart-proj)_22%,transparent)]" />
            {c.legendGrowth}
          </li>
          <li className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 rounded-full bg-[var(--chart-contrib)]" />
            {c.legendContributions}
          </li>
        </ul>
      </div>

      {/* Readout: the scrubbed (or final) month. Polite live region so keyboard and
          screen-reader users hear the value they moved to. */}
      <div
        id={readoutId}
        aria-live="polite"
        className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 rounded-xl bg-surface-sunken px-3 py-2 text-xs sm:grid-cols-4"
      >
        <div className="col-span-2 font-semibold text-ink sm:col-span-1">{timeLabel(activeMonth)}</div>
        <div className="text-ink-muted">
          <span className="mr-1 inline-block h-2 w-2 rounded-full bg-[var(--chart-proj)] align-middle" aria-hidden="true" />
          {c.legendProjected}
          <div className="font-semibold tabular-nums text-ink">{formatLKR(activePoint.balance)}</div>
        </div>
        <div className="text-ink-muted">
          <span className="mr-1 inline-block h-2 w-2 rounded-full bg-[var(--chart-contrib)] align-middle" aria-hidden="true" />
          {c.legendContributions}
          <div className="font-semibold tabular-nums text-ink">{formatLKR(activePoint.contributed)}</div>
        </div>
        <div className="text-ink-muted">
          {c.legendGrowth}
          <div className="font-semibold tabular-nums text-ink">
            {formatLKR(activePoint.balance - activePoint.contributed)}
          </div>
        </div>
      </div>

      <div ref={wrapRef} className="mt-2 w-full">
        <svg
          ref={svgRef}
          role="img"
          aria-label={`${c.title}. ${summary}`}
          aria-describedby={hintId}
          tabIndex={0}
          viewBox={`0 0 ${width} ${HEIGHT}`}
          width="100%"
          height={HEIGHT}
          className="block touch-pan-y select-none overflow-visible rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") setActive(null);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => setActive(null)}
        >
          {/* Gridlines + Y labels (sitting above each line, left-aligned, to save width) */}
          {yTicks.map((v) => (
            <g key={v}>
              <line x1={PAD.left} x2={PAD.left + plotW} y1={y(v)} y2={y(v)} stroke="var(--border-soft)" strokeWidth={1} />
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

          {/* X axis labels */}
          {xTicks.map((t) => (
            <text
              key={t.m}
              x={x(t.m)}
              y={HEIGHT - 8}
              fontSize={11}
              fill="var(--ink-muted)"
              textAnchor={x(t.m) > PAD.left + plotW - 30 ? "end" : "middle"}
            >
              {t.label}
            </text>
          ))}

          {/* Areas: contributions wash, and the growth band between contributions and balance */}
          <motion.path
            d={paths.contribArea}
            initial={false}
            animate={{ d: paths.contribArea }}
            transition={tween}
            fill="color-mix(in oklab, var(--chart-contrib) 14%, transparent)"
          />
          <motion.path
            d={paths.growthArea}
            initial={false}
            animate={{ d: paths.growthArea }}
            transition={tween}
            fill="color-mix(in oklab, var(--chart-proj) 18%, transparent)"
          />

          {/* Target line */}
          <line
            x1={PAD.left}
            x2={PAD.left + plotW}
            y1={targetY}
            y2={targetY}
            stroke="var(--ink-muted)"
            strokeWidth={1.25}
            strokeDasharray="5 4"
          />
          <text
            x={PAD.left}
            y={targetY + 15}
            fontSize={11}
            fontWeight={600}
            fill="var(--ink)"
            paintOrder="stroke"
            stroke="var(--surface-card)"
            strokeWidth={4}
            strokeLinejoin="round"
          >
            {targetLabel}
          </text>

          {/* Lines draw in on mount, then tween when inputs change */}
          <motion.path
            d={paths.contribLine}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1, d: paths.contribLine }}
            transition={{ pathLength: draw, d: tween }}
            fill="none"
            stroke="var(--chart-contrib)"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <motion.path
            d={paths.balanceLine}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1, d: paths.balanceLine }}
            transition={{ pathLength: draw, d: tween }}
            fill="none"
            stroke="var(--chart-proj)"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Target reached marker */}
          {reachedMonth !== null && (
            <g>
              <circle
                cx={reachedX}
                cy={targetY}
                r={5.5}
                fill="var(--gold)"
                stroke="var(--surface-card)"
                strokeWidth={2}
              />
              <text
                x={reachedX + (reachedAnchor === "end" ? -9 : 9)}
                y={targetY - 9}
                fontSize={11}
                fontWeight={600}
                fill="var(--ink)"
                textAnchor={reachedAnchor}
                paintOrder="stroke"
                stroke="var(--surface-card)"
                strokeWidth={4}
                strokeLinejoin="round"
              >
                {formatTemplate(c.reachedIn, { time: formatDuration(dict.duration, reachedMonth) })}
              </text>
            </g>
          )}

          {/* Crosshair for the scrubbed month */}
          {active !== null && (
            <g pointerEvents="none">
              <line x1={ax} x2={ax} y1={PAD.top - 6} y2={baseY} stroke="var(--ink-muted)" strokeWidth={1} />
              <circle cx={ax} cy={y(activePoint.contributed)} r={4.5} fill="var(--chart-contrib)" stroke="var(--surface-card)" strokeWidth={2} />
              <circle cx={ax} cy={y(activePoint.balance)} r={4.5} fill="var(--chart-proj)" stroke="var(--surface-card)" strokeWidth={2} />
            </g>
          )}

          {/* Full-plot hit area so taps anywhere in the chart register */}
          <rect x={PAD.left} y={PAD.top - 10} width={plotW} height={plotH + 10} fill="transparent" />
        </svg>
      </div>

      <figcaption className="mt-3 text-sm leading-relaxed text-ink">
        {summary}
        <span id={hintId} className="mt-1 block text-xs text-ink-muted">
          {c.hint}
        </span>
      </figcaption>

      <button
        type="button"
        aria-expanded={showTable}
        aria-controls={tableId}
        onClick={() => setShowTable((s) => !s)}
        className="mt-3 min-h-10 rounded-full border border-border-soft px-4 text-xs font-semibold text-ink transition-colors hover:bg-accent-soft"
      >
        {showTable ? c.hideTable : c.showTable}
      </button>

      <div id={tableId} hidden={!showTable} className="mt-3 max-h-72 overflow-auto rounded-xl border border-border-soft [contain:inline-size]">
        <table className="w-full min-w-[22rem] text-left text-xs">
          <caption className="sr-only">{c.title}</caption>
          <thead className="sticky top-0 bg-surface-sunken text-ink-muted">
            <tr>
              <th scope="col" className="px-3 py-2 font-semibold">{c.tableTime}</th>
              <th scope="col" className="px-3 py-2 text-right font-semibold">{c.tableContributed}</th>
              <th scope="col" className="px-3 py-2 text-right font-semibold">{c.tableGrowth}</th>
              <th scope="col" className="px-3 py-2 text-right font-semibold">{c.tableProjected}</th>
            </tr>
          </thead>
          <tbody className="tabular-nums text-ink">
            {tableRows.map((p) => (
              <tr key={p.month} className="border-t border-border-soft">
                <th scope="row" className="whitespace-nowrap px-3 py-1.5 font-medium">
                  {p.month % 12 === 0 ? formatTemplate(c.yearTick, { n: p.month / 12 }) : formatDuration(dict.duration, p.month)}
                </th>
                <td className="whitespace-nowrap px-3 py-1.5 text-right">{formatLKR(p.contributed)}</td>
                <td className="whitespace-nowrap px-3 py-1.5 text-right">{formatLKR(p.balance - p.contributed)}</td>
                <td className="whitespace-nowrap px-3 py-1.5 text-right font-semibold">{formatLKR(p.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
