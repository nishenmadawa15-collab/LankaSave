"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { CurrencyInput, Field } from "@/components/calculator/fields";
import TillGauge from "@/components/TillGauge";
import { formatTemplate } from "@/lib/i18n/format";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { formatLKR } from "@/lib/money";
import type { MoneyCopy } from "@/lib/moneyCopy";
import * as plan from "@/lib/moneyPlan";
import type { Category, Day, Entry, Goal, MoneyState, Work } from "@/lib/moneyPlan";
import { downloadBackup, eraseMoney, loadMoney, MONEY_KEY, readBackup, readMoney, saveMoney } from "@/lib/moneyStore";
import { addMonths, ArrivedBox, ArrivedForm, BillBox, CorrectBox, EraseBox, GoalBox, IncomeBox, MoveBox } from "./boxes";
import MoneyChart from "./MoneyChart";
import Setup from "./Setup";
import { amountError, boxInput, card, gold, MoneyContext, outline, primary, textLink, toCents, useFocusError, useMoneyUi, type MoneyUi } from "./ui";

type Mode = "setup" | "own" | "example";
type Box =
  | { kind: "bill" | "goal"; id: string | null }
  | { kind: "move"; id: string }
  | { kind: "income" | "arrived" | "correct" | "erase" };

const UNDO_STEPS = 50;
const TOAST_MS = 9000;
const QUICK_CENTS = 1000_00;

export default function MoneyView({ copy: c }: { copy: MoneyCopy }) {
  const { locale } = useLocale();
  const [today, setToday] = useState<Day>(() => plan.colomboToday());
  const [stored] = useState(loadMoney);
  const [state, setState] = useState<MoneyState | null>(stored.state);
  const [mode, setMode] = useState<Mode>(stored.state ? "own" : "setup");
  const [keep, setKeep] = useState(stored.state !== null);
  const [damaged, setDamaged] = useState(stored.damaged);
  const [saveFailed, setSaveFailed] = useState(false);
  const [past, setPast] = useState<MoneyState[]>([]);
  const [box, setBox] = useState<Box | null>(null);
  const [toast, setToast] = useState<{ text: string; undo: boolean; n: number } | null>(null);
  /** Which till the last coin fell into. */
  const [drop, setDrop] = useState<{ id: string; n: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);

  const ui = useMemo<MoneyUi>(() => {
    const parts = (day: Day) => day.split("-").map(Number);
    return {
      c,
      today,
      rs: (cents) => (cents < 0 ? "−" : "") + formatLKR(Math.abs(cents) / 100, locale).replace(/\.00$/, "").replace(" ", "\u00a0"),
      date: (day) => {
        const [y, m, d] = parts(day);
        return `${y === parts(today)[0] ? "" : `${y} `}${c.months[m - 1]}\u00a0${d}`;
      },
      month: (day) => `${parts(day)[0]} ${c.months[parts(day)[1] - 1]}`,
    };
  }, [c, today, locale]);

  // A page left open overnight is a day out of date when it is looked at again.
  useEffect(() => {
    const refresh = () => setToday(plan.colomboToday());
    const timer = setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  // The same figures open in another tab: take its version, or this one would
  // write over it with the next change.
  useEffect(() => {
    if (!keep) return;
    const onStorage = (event: StorageEvent) => {
      if (event.key !== MONEY_KEY && event.key !== null) return;
      const next = readMoney(event.newValue);
      setBox(null);
      setPast([]);
      setToast(null);
      setState(next);
      if (!next) {
        setMode("setup");
        setKeep(false);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [keep]);

  const say = (text: string, undo: boolean) => setToast((was) => ({ text, undo, n: (was?.n ?? 0) + 1 }));
  const closeToast = useCallback(() => setToast(null), []);
  const store = (next: MoneyState) => setSaveFailed(!saveMoney(next));
  const coin = (id: string) => setDrop((was) => ({ id, n: (was?.n ?? 0) + 1 }));

  /** Every change goes through here, so every one can be undone and is saved. */
  function commit(next: MoneyState, text: string, focus?: string) {
    if (!state) return;
    setPast((all) => [...all.slice(1 - UNDO_STEPS), state]);
    setState(next);
    if (keep) store(next);
    setBox(null);
    say(text, true);
    // The thing that had the focus may be gone.
    if (focus) requestAnimationFrame(() => document.getElementById(focus)?.focus({ preventScroll: true }));
  }

  function undo() {
    const last = past.at(-1);
    if (!last) return;
    setPast(past.slice(0, -1));
    setState(last);
    if (keep) store(last);
    say(c.undone, past.length > 1);
    if (past.length === 1) document.getElementById("money-top")?.focus({ preventScroll: true });
  }

  function open(next: MoneyState | null, as: Mode, save: boolean) {
    setState(next);
    setMode(as);
    setKeep(save);
    setPast([]);
    setBox(null);
    setDrop(null);
    setSaveFailed(false);
    if (save && next) {
      setDamaged(false);
      store(next);
    }
    requestAnimationFrame(() => {
      root.current?.scrollIntoView({ block: "start" });
      document.getElementById("money-top")?.focus({ preventScroll: true });
    });
  }

  async function restore(file: File) {
    const next = await readBackup(file);
    if (!next) return say(c.data.badFile, false);
    if (state && mode === "own") commit(next, c.data.restored);
    else {
      open(next, "own", false);
      say(c.data.restored, false);
    }
  }

  const restoreButton = (
    <label className={`${outline} cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary`}>
      {c.data.restore}
      <input
        type="file"
        accept="application/json,.json"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void restore(file);
        }}
      />
    </label>
  );

  return (
    <MoneyContext value={ui}>
      <div ref={root}>
        <div id="money-top" tabIndex={-1} className="outline-none">
          {damaged && mode !== "own" && <Notice tone="warn">{c.damaged}</Notice>}
          {mode === "example" && (
            <Notice action={<button type="button" className={primary} onClick={() => open(null, "setup", false)}>{c.exampleLeave}</button>}>{c.exampleNote}</Notice>
          )}
          {mode === "own" && !keep && (
            <Notice
              tone="warn"
              action={
                <button
                  type="button"
                  className={primary}
                  onClick={() => {
                    if (!state) return;
                    const ok = saveMoney(state);
                    setKeep(ok);
                    setSaveFailed(!ok);
                    if (ok) setDamaged(false);
                  }}
                >
                  {c.unsavedKeep}
                </button>
              }
            >
              {c.unsavedNote}
            </Notice>
          )}
          {saveFailed && <Notice tone="warn">{c.saveFailed}</Notice>}
        </div>

        {state === null ? (
          <Setup
            onStart={(next, save) => open(next, "own", save)}
            onExample={() => open(plan.sample(today, { bills: c.sampleBills, goals: c.sampleGoals }), "example", false)}
            restore={restoreButton}
          />
        ) : (
          <Dashboard state={state} commit={commit} say={say} open={setBox} drop={drop} coin={coin}>
            <section className={card} aria-labelledby="money-data">
              <h2 id="money-data" className="text-xl font-bold text-ink">
                {c.data.title}
              </h2>
              <p className="mt-2 max-w-3xl text-ink-muted">{keep ? c.data.saved : c.data.unsaved}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" className={outline} onClick={() => downloadBackup(state, today)}>
                  {c.data.download}
                </button>
                {restoreButton}
                {mode === "own" && (
                  <button type="button" className={`${outline} text-danger`} onClick={() => setBox({ kind: "erase" })}>
                    {c.data.erase}
                  </button>
                )}
              </div>
            </section>
          </Dashboard>
        )}

        {state && box && (
          <Boxes
            box={box}
            state={state}
            commit={commit}
            coin={coin}
            close={() => setBox(null)}
            erase={() => {
              eraseMoney();
              setDamaged(false);
              open(null, "setup", false);
              say(c.data.erased, false);
            }}
          />
        )}
        <Toast toast={toast} onUndo={undo} onClose={closeToast} />
      </div>
    </MoneyContext>
  );
}

type Commit = (next: MoneyState, text: string, focus?: string) => void;

function Notice({ tone, action, children }: { tone?: "warn"; action?: ReactNode; children: ReactNode }) {
  return (
    <div className={`mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-3 ${tone === "warn" ? "bg-warn-soft" : "bg-accent-soft"}`}>
      <p className="max-w-3xl font-medium text-ink">{children}</p>
      {action}
    </div>
  );
}

/** Stays until it is read: it does not leave while it is pointed at or has the focus. */
function Toast({ toast, onUndo, onClose }: { toast: { text: string; undo: boolean; n: number } | null; onUndo: () => void; onClose: () => void }) {
  const { c } = useMoneyUi();
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!toast) return;
    const timer = setInterval(() => {
      if (!el.current?.matches(":hover, :focus-within")) onClose();
    }, TOAST_MS);
    return () => clearInterval(timer);
  }, [toast, onClose]);
  return (
    <div ref={el} className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3">
      <div className={toast ? "pointer-events-auto flex max-w-xl items-center gap-3 rounded-2xl bg-ink py-2 pl-5 pr-2 text-surface shadow-2xl" : "sr-only"}>
        <p role="status">{toast?.text}</p>
        {toast?.undo && (
          <button type="button" onClick={onUndo} className={`${gold} shrink-0`}>
            {c.undo}
          </button>
        )}
        {toast && !toast.undo && (
          <button type="button" onClick={onClose} className="min-h-11 shrink-0 rounded-full px-4 font-bold">
            {c.dismiss}
          </button>
        )}
      </div>
    </div>
  );
}

/** The till, with a coin falling through its slot when `n` changes. */
function Till({ ratio, n, className }: { ratio: number; n?: number; className: string }) {
  return (
    <div className={`relative ${className}`}>
      <TillGauge ratio={ratio} />
      {n !== undefined && (
        <div aria-hidden="true" className="pointer-events-none absolute bottom-[70.6%] left-[37.5%] top-[-40%] w-[24%] overflow-hidden motion-reduce:hidden">
          {/* eslint-disable-next-line @next/next/no-img-element -- a fixed-size static file; see BrandLogo. */}
          <img key={n} src="/images/coin-face.webp" alt="" width={220} height={225} className="coin-drop w-full" />
        </div>
      )}
    </div>
  );
}

const ratioOf = (part: number, whole: number) => (whole > 0 ? Math.max(0, Math.min(1, part / whole)) : 0);

function Dashboard({
  state,
  commit,
  say,
  open,
  drop,
  coin,
  children,
}: {
  state: MoneyState;
  commit: Commit;
  say: (text: string, undo: boolean) => void;
  open: (box: Box) => void;
  drop: { id: string; n: number } | null;
  coin: (id: string) => void;
  children: ReactNode;
}) {
  const { c, today, rs, date } = useMoneyUi();
  const w = useMemo(() => plan.work(state, today), [state, today]);

  function add(cents: number, what: Category | "income", when: string) {
    if (state.entries.length >= plan.LIMITS.entries) return say(c.errors.limit, false);
    const day = when === "week" ? today : when;
    const next = what === "income" ? plan.addIncome(state, cents, day) : plan.addExpense(state, cents, what, day, when === "week");
    const after = plan.work(next, today);
    if (what === "income") coin("hand");
    const text = day < state.opening.day ? c.add.before : after.waiting ? c.add.addedWaiting : c.add.added;
    commit(next, formatTemplate(text, { amount: rs(cents), day: rs(after.perDay) }));
  }

  return (
    <div className="grid gap-5">
      <Hero state={state} w={w} commit={commit} open={open} drop={drop?.id === "hand" ? drop.n : undefined} coin={coin} />
      <AddForm onAdd={add} />

      <section className={card} aria-labelledby="money-chart">
        <h2 id="money-chart" className="text-xl font-bold text-ink sm:text-2xl">
          {c.chart.title}
        </h2>
        <p className={`mt-2 max-w-3xl ${w.low[1] < 0 ? "font-bold text-danger" : "text-ink-muted"}`}>
          {w.low[1] < 0
            ? formatTemplate(c.chart.bad, { amount: rs(-w.low[1]), date: date(plan.addDays(today, w.low[0])) })
            : w.pace === null
              ? c.chart.noPace
              : formatTemplate(c.chart.ok, { pace: rs(w.pace), low: rs(w.low[1]), date: date(plan.addDays(today, w.low[0])) })}
        </p>
        <MoneyChart plan={w} />
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[1.25fr_1fr]">
        <Dues state={state} w={w} commit={commit} open={open} coin={coin} />
        <Spent state={state} />
      </div>

      <Goals state={state} w={w} commit={commit} say={say} open={open} drop={drop} coin={coin} />
      <Log state={state} commit={commit} />
      {children}
    </div>
  );
}

function Hero({ state, w, commit, open, drop, coin }: { state: MoneyState; w: Work; commit: Commit; open: (box: Box) => void; drop?: number; coin: (id: string) => void }) {
  const { c, today, rs, date } = useMoneyUi();
  const t = c.hero;
  // Since the last income, or since the start when there has been none.
  const since = state.entries.reduce((day, e) => (e.kind === "income" && e.day > day ? e.day : day), state.opening.day);
  const spent = plan.spentBetween(state, today, Math.max(0, plan.daysBetween(since, today)), 0);
  const left = ratioOf(w.free, Math.max(0, w.free) + spent);
  const link = `${textLink} text-white`;

  if (w.waiting) {
    return (
      <section className={card} aria-labelledby="money-waiting">
        <h2 id="money-waiting" className="text-2xl font-bold text-ink">
          {c.waiting.title}
        </h2>
        <p className="mb-4 mt-1 text-ink-muted">{formatTemplate(c.waiting.lead, { date: date(state.income.next) })}</p>
        <ArrivedForm
          key={state.income.next}
          income={state.income}
          onYes={(cents, next) => {
            coin("hand");
            commit(plan.confirmIncome(state, cents, today, next), formatTemplate(c.incomeBox.arrived, { amount: rs(cents) }), "money-top");
          }}
          onNotYet={(next) => commit(plan.setIncome(state, { ...state.income, next }), c.incomeBox.done, "money-top")}
        />
        <p className="mt-4 tabular-nums text-ink">
          {t.inHand}: <b>{rs(w.balance)}</b>
        </p>
      </section>
    );
  }

  return (
    <section className="bg-footer grid items-center gap-x-10 gap-y-6 overflow-hidden rounded-3xl p-6 text-white sm:p-9 md:grid-cols-[minmax(0,1fr)_15rem]" aria-labelledby="money-day">
      <div>
        <h2 id="money-day" className="text-lg font-semibold sm:text-xl">
          {t.perDay}
        </h2>
        <p data-testid="per-day" className="text-[clamp(2.6rem,11vw,5.2rem)] font-extrabold leading-[1.4] tracking-tight tabular-nums text-gold">
          {rs(w.perDay)}
        </p>
        <p>{formatTemplate(w.days === 1 ? t.untilOne : t.until, { n: w.days, date: date(state.income.next) })}</p>
        {w.free < 0 && <p className="mt-2 rounded-xl bg-white px-4 py-2 font-bold text-[#b4322a]">{formatTemplate(t.short, { amount: rs(-w.free) })}</p>}
        <dl className="mt-5 grid max-w-md gap-1.5 tabular-nums">
          {[
            [t.inHand, rs(w.balance)],
            [t.setAside, w.setAside > 0 ? rs(-w.setAside) : rs(0)],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt>{label}</dt>
              <dd className="whitespace-nowrap font-bold">{value}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4 border-t border-white/40 pt-1.5">
            <dt>{t.free}</dt>
            <dd className="whitespace-nowrap font-bold">{rs(w.free)}</dd>
          </div>
        </dl>
        <div className="mt-2 flex flex-wrap gap-x-6">
          <button type="button" className={link} onClick={() => open({ kind: "correct" })}>
            {t.correct}
          </button>
          <button type="button" className={link} onClick={() => open({ kind: "income" })}>
            {t.editIncome}
          </button>
          <button type="button" className={link} onClick={() => open({ kind: "arrived" })}>
            {t.arrivedEarly}
          </button>
        </div>
      </div>
      <div className="text-center">
        <Till ratio={left} n={drop} className="mx-auto w-32 md:mt-8 md:w-52" />
        <p className="mt-2 text-sm">{formatTemplate(t.till, { pct: Math.round(left * 100) })}</p>
      </div>
    </section>
  );
}

function AddForm({ onAdd }: { onAdd: (cents: number, what: Category | "income", when: string) => void }) {
  const { c, today, date } = useMoneyUi();
  const t = c.add;
  const [amount, setAmount] = useState("");
  const [what, setWhat] = useState<Category | "income">("food");
  const [when, setWhen] = useState("0");
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const form = useFocusError(errors);

  function submit(event: FormEvent) {
    event.preventDefault();
    const cents = toCents(amount);
    const problem = amountError(c, cents);
    setErrors({ amount: problem });
    if (problem) return;
    onAdd(cents, what, when === "week" ? when : plan.addDays(today, -Number(when)));
    setAmount("");
    setWhen("0");
  }

  return (
    <section className={card} aria-labelledby="money-add">
      <h2 id="money-add" className="text-xl font-bold text-ink sm:text-2xl">
        {t.title}
      </h2>
      <form ref={form} onSubmit={submit} noValidate className="mt-3">
        <div className="grid gap-x-4 sm:grid-cols-2">
          <Field label={t.amount} error={errors.amount ?? undefined}>
            <CurrencyInput value={amount} onChange={setAmount} />
          </Field>
          <Field label={t.when}>
            <select value={when} onChange={(event) => setWhen(event.target.value)} className={boxInput}>
              <option value="0">{c.today}</option>
              <option value="1">{c.yesterday}</option>
              {[2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {date(plan.addDays(today, -n))}
                </option>
              ))}
              <option value="week">{t.week}</option>
            </select>
          </Field>
        </div>
        <fieldset className="mt-1">
          <legend className="mb-1.5 text-sm font-medium text-ink">{t.what}</legend>
          <div className="flex flex-wrap gap-2">
            {([...plan.CATEGORIES, "income"] as const).map((key) => (
              <label
                key={key}
                className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-border-control px-4 text-base font-semibold text-ink has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
              >
                <input type="radio" name="money-what" className="sr-only" checked={what === key} onChange={() => setWhat(key)} />
                {key === "income" ? c.received : c.categories[key]}
              </label>
            ))}
          </div>
        </fieldset>
        <button className={`${primary} mt-4 w-full sm:w-auto sm:min-w-48`}>{t.submit}</button>
      </form>
    </section>
  );
}

function Dues({ state, w, commit, open, coin }: { state: MoneyState; w: Work; commit: Commit; open: (box: Box) => void; coin: (id: string) => void }) {
  const { c, today, rs, date } = useMoneyUi();
  const t = c.bills;
  const end = plan.addDays(today, plan.HORIZON);
  const after = new Map(w.line);
  // The next one of each, plus any later one that is already being set aside.
  const shown = w.dues.filter((d) => d.day <= end && (d.first || d.day < state.income.next));

  return (
    <section className={card} aria-labelledby="money-dues">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="money-dues" tabIndex={-1} className="text-xl font-bold text-ink outline-none sm:text-2xl">
          {t.title}
        </h2>
        <button type="button" className={outline} onClick={() => open({ kind: "bill", id: null })}>
          {t.add}
        </button>
      </div>
      {shown.length === 0 && <p className="mt-3 text-ink-muted">{t.empty}</p>}
      <ul className="mt-2 divide-y divide-border-soft">
        {shown.map((d) => {
          const isGoal = d.kind === "goal";
          const name = isGoal ? formatTemplate(t.forTill, { name: d.name }) : d.name;
          const left = after.get(Math.max(1, plan.daysBetween(today, d.day)));
          const action = isGoal ? t.put : t.paid;
          return (
            <li key={`${d.id}${d.day}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 py-3">
              <div>
                <p className="font-bold text-ink">{name}</p>
                <p className={`text-sm ${d.day < today && !isGoal ? "font-semibold text-danger" : "text-ink-muted"}`}>
                  {d.day < today ? (isGoal ? t.now : formatTemplate(t.overdue, { date: date(d.day) })) : d.day === today ? c.today : date(d.day)}
                  {d.day > today && left !== undefined && <span className="block tabular-nums">{formatTemplate(t.after, { amount: rs(left) })}</span>}
                </p>
                {d.first && !isGoal && (
                  <button type="button" className={`${textLink} text-primary`} aria-label={`${name}: ${c.goals.edit}`} onClick={() => open({ kind: "bill", id: d.id })}>
                    {c.goals.edit}
                  </button>
                )}
              </div>
              <div className="text-right">
                <p className="mb-1 font-bold tabular-nums text-ink">{rs(d.cents)}</p>
                {d.first && (
                  <button
                    type="button"
                    className={outline}
                    aria-label={`${name}: ${action}`}
                    onClick={() => {
                      if (isGoal) coin(d.id);
                      const next = isGoal ? plan.payInstalment(state, d.id, today) : plan.payBill(state, d.id, today);
                      commit(next, formatTemplate(isGoal ? c.goals.movedIn : t.paidDone, { name: d.name, amount: rs(d.cents) }), "money-dues");
                    }}
                  >
                    {action}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Spent({ state }: { state: MoneyState }) {
  const { c, today, rs } = useMoneyUi();
  const t = c.spent;
  const from = plan.addDays(today, -30);
  const sums = new Map<string, number>();
  for (const e of state.entries) {
    if (e.day < from || (e.kind !== "expense" && e.kind !== "bill" && e.kind !== "goal")) continue;
    const key = e.kind === "expense" ? c.categories[e.category!] : e.kind === "bill" ? t.bills : t.goals;
    sums.set(key, (sums.get(key) ?? 0) - e.cents);
  }
  const rows = [...sums].filter(([, cents]) => cents > 0).sort((a, b) => b[1] - a[1]);
  const now = rs(plan.spentBetween(state, today, 6, 0));

  return (
    <section className={card} aria-labelledby="money-spent">
      <h2 id="money-spent" className="text-xl font-bold text-ink sm:text-2xl">
        {t.title}
      </h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-ink-muted">{t.empty}</p>
      ) : (
        <>
          <p className="mt-2 text-sm tabular-nums text-ink-muted">
            {plan.recordedDays(state, today) >= 13
              ? formatTemplate(t.weeks, { now, before: rs(plan.spentBetween(state, today, 13, 7)) })
              : formatTemplate(t.week, { now })}
          </p>
          <ul className="mt-3 grid gap-4">
            {rows.map(([name, cents]) => (
              <li key={name}>
                <div className="flex justify-between gap-3 text-ink">
                  <span>{name}</span>
                  <b className="tabular-nums">{rs(cents)}</b>
                </div>
                <div aria-hidden="true" className="mt-1.5 h-2.5 rounded-r bg-primary transition-[width] duration-500" style={{ width: `${(cents / rows[0][1]) * 100}%` }} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function Goals({
  state,
  w,
  commit,
  say,
  open,
  drop,
  coin,
}: {
  state: MoneyState;
  w: Work;
  commit: Commit;
  say: (text: string, undo: boolean) => void;
  open: (box: Box) => void;
  drop: { id: string; n: number } | null;
  coin: (id: string) => void;
}) {
  const { c, today, rs, month } = useMoneyUi();
  const t = c.goals;
  const inside = state.goals.map((goal) => plan.saved(state, goal));
  const total = rs(inside.reduce((sum, cents) => sum + cents, 0));

  function quick(goal: Goal, rest: number) {
    const cents = Math.min(QUICK_CENTS, rest);
    if (w.balance < cents) return say(formatTemplate(c.errors.inHand, { amount: rs(Math.max(0, w.balance)) }), false);
    coin(goal.id);
    commit(plan.moveToGoal(state, goal.id, cents, today), formatTemplate(t.movedIn, { name: goal.name, amount: rs(cents) }));
  }

  return (
    <section aria-labelledby="money-goals" className="py-4">
      <h2 id="money-goals" tabIndex={-1} className="text-2xl font-bold text-ink outline-none sm:text-3xl">
        {t.title}
      </h2>
      <p className="mt-1 text-ink-muted">
        {state.goals.length === 0 ? t.lead : formatTemplate(state.goals.length === 1 ? t.totalOne : t.total, { n: state.goals.length, amount: total })}
      </p>
      <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {state.goals.map((goal, i) => {
          const rest = goal.target - inside[i];
          const full = rest <= 0;
          return (
            <li key={goal.id} className={`flex flex-col items-center rounded-3xl px-5 pb-4 pt-12 text-center ${full ? "bg-gold text-gold-foreground" : "bg-accent-soft text-ink"}`}>
              <Till ratio={ratioOf(inside[i], goal.target)} n={drop?.id === goal.id ? drop.n : undefined} className="w-32" />
              <h3 className="mt-3 max-w-full break-words text-lg font-bold">{goal.name}</h3>
              <p className="text-4xl font-extrabold tabular-nums">{Math.floor(ratioOf(inside[i], goal.target) * 100)}%</p>
              <p className="tabular-nums">{formatTemplate(t.of, { saved: rs(inside[i]), target: rs(goal.target) })}</p>
              <p className={`mt-1 text-sm tabular-nums ${full ? "font-bold" : "text-ink-muted"}`}>
                {full
                  ? t.full
                  : goal.monthly > 0
                    ? formatTemplate(t.by, { monthly: rs(goal.monthly), date: month(addMonths(today, Math.min(1200, Math.ceil(rest / goal.monthly)))) })
                    : t.noPlan}
              </p>
              <div className="mt-auto w-full pt-3">
                {!full && (
                  <button type="button" className={`${primary} w-full`} aria-label={`${goal.name}: ${formatTemplate(t.quick, { amount: rs(Math.min(QUICK_CENTS, rest)) })}`} onClick={() => quick(goal, rest)}>
                    {formatTemplate(t.quick, { amount: rs(Math.min(QUICK_CENTS, rest)) })}
                  </button>
                )}
                <div className="mt-1 flex flex-wrap justify-center gap-x-6">
                  <button type="button" className={textLink} aria-label={`${goal.name}: ${t.other}`} onClick={() => open({ kind: "move", id: goal.id })}>
                    {t.other}
                  </button>
                  <button type="button" className={textLink} aria-label={`${goal.name}: ${t.edit}`} onClick={() => open({ kind: "goal", id: goal.id })}>
                    {t.edit}
                  </button>
                </div>
              </div>
            </li>
          );
        })}
        {state.goals.length < plan.LIMITS.goals && (
          <li className="grid">
            <button
              type="button"
              onClick={() => open({ kind: "goal", id: null })}
              className="flex min-h-56 flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed border-border-control p-6 text-lg font-bold text-ink transition-colors hover:bg-accent-soft"
            >
              <TillGauge ratio={0} className="w-24" />
              {t.fresh}
            </button>
          </li>
        )}
      </ul>
    </section>
  );
}

function Log({ state, commit }: { state: MoneyState; commit: Commit }) {
  const { c, today, rs, date } = useMoneyUi();
  const t = c.log;
  const [all, setAll] = useState(false);
  const list = useMemo(() => state.entries.map((e, i) => ({ e, i })).sort((a, b) => (a.e.day === b.e.day ? b.i - a.i : a.e.day < b.e.day ? 1 : -1)), [state.entries]);
  const nameOf = (e: Entry): string => {
    if (e.kind === "income") return t.income;
    if (e.kind === "adjust") return t.adjust;
    if (e.kind === "goal") return formatTemplate(e.cents < 0 ? t.tillIn : t.tillOut, { name: e.note ?? "" });
    if (e.kind === "bill") return e.note ?? c.spent.bills;
    const name = c.categories[e.category!];
    return e.week ? formatTemplate(t.week, { name }) : name;
  };

  return (
    <section className={card} aria-labelledby="money-log">
      <h2 id="money-log" tabIndex={-1} className="text-xl font-bold text-ink outline-none sm:text-2xl">
        {t.title}
      </h2>
      {list.length === 0 && <p className="mt-3 text-ink-muted">{t.empty}</p>}
      <ul className="mt-2 divide-y divide-border-soft">
        {/* ponytail: "all" draws every row; page through them if anyone gets to thousands. */}
        {(all ? list : list.slice(0, 6)).map(({ e }) => (
          <li key={e.id} className="grid min-h-14 grid-cols-[4rem_minmax(0,1fr)_auto] items-center gap-x-3 py-1.5 sm:grid-cols-[6rem_minmax(0,1fr)_auto_5rem]">
            <span className="text-sm text-ink-muted">{e.day === today ? c.today : date(e.day)}</span>
            <span className="break-words text-ink">{nameOf(e)}</span>
            <b className={`tabular-nums ${e.cents > 0 ? "text-primary" : "text-ink"}`}>{(e.cents > 0 ? "+" : "") + rs(e.cents)}</b>
            {plan.canRemove(state, e) && (
              <button
                type="button"
                className={`${textLink} col-start-3 justify-self-end text-primary sm:col-start-4`}
                aria-label={`${nameOf(e)} ${rs(e.cents)}: ${t.remove}`}
                onClick={() => commit(plan.removeEntry(state, e.id), formatTemplate(t.removed, { amount: rs(Math.abs(e.cents)) }), "money-log")}
              >
                {t.remove}
              </button>
            )}
          </li>
        ))}
      </ul>
      {list.length > 6 && (
        <button type="button" className={`${outline} mt-4`} aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? t.fewer : formatTemplate(t.all, { n: list.length })}
        </button>
      )}
    </section>
  );
}

function Boxes({ box, state, commit, coin, close, erase }: { box: Box; state: MoneyState; commit: Commit; coin: (id: string) => void; close: () => void; erase: () => void }) {
  const { c, today, rs } = useMoneyUi();
  const hand = plan.balance(state);

  if (box.kind === "bill") {
    const bill = state.bills.find((b) => b.id === box.id) ?? null;
    return (
      <BillBox
        bill={bill}
        onClose={close}
        onSave={(next) => commit(plan.saveBill(state, bill?.id ?? null, next, today), formatTemplate(c.bills.saved, { name: next.name }))}
        onSkip={() => bill && commit(plan.skipBill(state, bill.id), formatTemplate(c.bills.skipped, { name: bill.name }), "money-dues")}
        onRemove={() => bill && commit(plan.removeBill(state, bill.id), formatTemplate(c.bills.removed, { name: bill.name }), "money-dues")}
      />
    );
  }
  if (box.kind === "goal") {
    const goal = state.goals.find((g) => g.id === box.id) ?? null;
    const inside = goal ? plan.saved(state, goal) : 0;
    return (
      <GoalBox
        goal={goal}
        inside={inside}
        onClose={close}
        onSave={(next) => commit(plan.saveGoal(state, goal?.id ?? null, next), formatTemplate(c.goals.saveDone, { name: next.name }))}
        onRemove={() => goal && commit(plan.removeGoal(state, goal.id, today), formatTemplate(c.goals.removed, { name: goal.name, amount: rs(inside) }), "money-goals")}
      />
    );
  }
  if (box.kind === "move") {
    const goal = state.goals.find((g) => g.id === box.id);
    if (!goal) return null;
    return (
      <MoveBox
        goal={goal}
        inside={plan.saved(state, goal)}
        hand={hand}
        onClose={close}
        onMove={(cents) => {
          if (cents > 0) coin(goal.id);
          commit(plan.moveToGoal(state, goal.id, cents, today), formatTemplate(cents > 0 ? c.goals.movedIn : c.goals.movedOut, { name: goal.name, amount: rs(Math.abs(cents)) }));
        }}
      />
    );
  }
  if (box.kind === "income") {
    return <IncomeBox income={state.income} onClose={close} onSave={(income) => commit(plan.setIncome(state, income), c.incomeBox.done)} />;
  }
  if (box.kind === "arrived") {
    return (
      <ArrivedBox
        income={state.income}
        onClose={close}
        onYes={(cents, next) => {
          coin("hand");
          commit(plan.confirmIncome(state, cents, today, next), formatTemplate(c.incomeBox.arrived, { amount: rs(cents) }));
        }}
      />
    );
  }
  if (box.kind === "correct") {
    return (
      <CorrectBox
        hand={hand}
        onClose={close}
        onSave={(cents) => commit(plan.correctBalance(state, cents, today), cents === hand ? c.correctBox.same : formatTemplate(c.correctBox.done, { amount: rs(cents) }))}
      />
    );
  }
  return <EraseBox onErase={erase} onClose={close} />;
}
