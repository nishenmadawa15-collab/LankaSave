"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { addDays, HORIZON, type Work } from "@/lib/moneyPlan";
import { formatTemplate } from "@/lib/i18n/format";
import { useMoneyUi } from "./ui";

const H = 290;
const TOP = 44;
const BOTTOM = H - 30;
const STEPS = [1, 2, 5].flatMap((n) => Array.from({ length: 13 }, (_, k) => n * 10 ** (k + 2))).sort((a, b) => a - b);

/** "20,000", "1.5M": axis labels, in rupees, the same in every language. */
const axis = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

/** The balance day by day: solid for what happened, dashed for what is expected. */
export default function MoneyChart({ plan }: { plan: Work }) {
  const { c, today, rs, date } = useMoneyUi();
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [at, setAt] = useState(0);
  const [showing, setShowing] = useState(false);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  const { line } = plan;
  const first = line[0][0];
  const day = Math.max(first, Math.min(HORIZON, at));
  const value = line[day - first][1];
  const values = line.map((p) => p[1]);
  const min = Math.min(0, ...values);
  const max = Math.max(100_00, ...values) * 1.05;
  const left = 52;
  const right = Math.max(left + 1, width - 8);
  const x = (d: number) => left + ((d - first) / (HORIZON - first)) * (right - left);
  const y = (v: number) => BOTTOM - ((v - min) / (max - min)) * (BOTTOM - TOP);
  // Money moves on a day and stays put until the next: steps, not slopes.
  const path = (points: Work["line"]) => points.map(([d, v], i) => (i ? `H${x(d)}V${y(v)}` : `M${x(d)} ${y(v)}`)).join("");

  const step = STEPS.find((s) => (max - min) / s <= 4) ?? max;
  const grid: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max; v += step) grid.push(v);

  const payday = !plan.waiting && plan.days <= HORIZON ? plan.days : null;
  const names = [
    ...(day === payday ? [c.chart.income] : []),
    ...plan.dues
      .filter((d) => d.day === addDays(today, day))
      .map((d) => (d.kind === "goal" ? formatTemplate(c.bills.forTill, { name: d.name }) : d.name)),
  ];
  const label = day === 0 ? c.today : date(addDays(today, day));

  const follow = (event: PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setAt(Math.round(first + ((event.clientX - rect.left - left) / (right - left)) * (HORIZON - first)));
    setShowing(true);
  };
  const keys = (event: KeyboardEvent) => {
    const to = { ArrowLeft: day - 1, ArrowRight: day + 1, Home: first, End: HORIZON }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    setAt(Math.max(first, Math.min(HORIZON, to)));
  };

  return (
    <div ref={box} className="relative mt-4">
      <svg
        viewBox={`0 0 ${Math.max(1, width)} ${H}`}
        className="block w-full touch-pan-y rounded-lg text-primary"
        height={H}
        role="slider"
        tabIndex={0}
        aria-label={c.chart.label}
        aria-valuemin={first}
        aria-valuemax={HORIZON}
        aria-valuenow={day}
        aria-valuetext={[label, rs(value), ...names].join(", ")}
        onPointerMove={follow}
        onPointerDown={follow}
        onPointerLeave={(event) => event.pointerType === "mouse" && setShowing(false)}
        onFocus={() => setShowing(true)}
        onBlur={() => setShowing(false)}
        onKeyDown={keys}
      >
        {width > 0 && (
          <>
            {grid.map((v) => (
              <g key={v}>
                <path d={`M${left} ${y(v)}H${right}`} stroke="var(--border-soft)" />
                <text x={left - 8} y={y(v) + 4} textAnchor="end" fontSize="13" fill="var(--ink-muted)">
                  {axis.format(v / 100)}
                </text>
              </g>
            ))}
            {min < 0 && <path d={`M${left} ${y(0)}H${right}`} stroke="var(--danger)" strokeWidth="1.5" />}
            <path d={`M${x(0)} 22V${BOTTOM}`} stroke="var(--ink)" />
            <text x={x(0)} y="15" textAnchor={first > -4 ? "start" : "middle"} fontSize="14" fontWeight="700" fill="var(--ink)">
              {c.today}
            </text>
            <path d={path(line.filter(([d]) => d <= 0))} fill="none" stroke="currentColor" strokeWidth="2.5" />
            <path d={path(line.filter(([d]) => d >= 0))} fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="6 5" />
            <circle cx={x(0)} cy={y(plan.balance)} r="6" fill="currentColor" stroke="var(--surface-card)" strokeWidth="2" />
            {payday !== null && (
              <>
                <circle cx={x(payday)} cy={y(line[payday - first][1])} r="6" fill="var(--gold)" stroke="var(--surface-card)" strokeWidth="2" />
                <text
                  x={x(payday)}
                  y={y(line[payday - first][1]) - 12}
                  textAnchor={payday > 22 ? "end" : payday < 5 ? "start" : "middle"}
                  fontSize="14"
                  fontWeight="700"
                  fill="var(--ink)"
                >
                  {c.chart.income}
                </text>
              </>
            )}
            <text x={left} y={H - 6} fontSize="13" fill="var(--ink-muted)">
              {first === 0 ? "" : date(addDays(today, first))}
            </text>
            <text x={right} y={H - 6} textAnchor="end" fontSize="13" fill="var(--ink-muted)">
              {date(addDays(today, HORIZON))}
            </text>
            {showing && (
              <>
                <path d={`M${x(day)} ${TOP}V${BOTTOM}`} stroke="var(--ink-muted)" />
                <circle cx={x(day)} cy={y(value)} r="6" fill="var(--gold)" stroke="var(--surface-card)" strokeWidth="2" />
              </>
            )}
          </>
        )}
      </svg>
      {showing && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 w-max max-w-[13rem] -translate-x-1/2 rounded-xl bg-ink px-3 py-1.5 text-sm text-surface"
          style={{ left: Math.max(104, Math.min(width - 104, x(day))) }}
        >
          {label}
          <b className="block text-base tabular-nums">{rs(value)}</b>
          {names.join(", ")}
        </div>
      )}
    </div>
  );
}
