// The sums behind /money, and the shape of what it keeps on the device.
//
// Pure: no React, no storage, no clock. Money is whole cents, days are
// "YYYY-MM-DD" in Sri Lanka's calendar, and every change returns a new state,
// which is what makes undo a list of old ones.
//
// Balances are always worked out from the entries, never stored, so they cannot
// disagree with them.

export type Day = string;
export const CATEGORIES = ["food", "travel", "health", "other"] as const;
export type Category = (typeof CATEGORIES)[number];
const KINDS = ["expense", "income", "bill", "goal", "adjust"] as const;

export interface Entry {
  id: string;
  day: Day;
  kind: (typeof KINDS)[number];
  /** Signed: what it did to the money in hand. */
  cents: number;
  category?: Category;
  /** A name to show: the bill's or the till's, kept so it outlives them. */
  note?: string;
  goalId?: string;
  billId?: string;
  /** The bill's due day this payment settled. */
  due?: Day;
  /** Several days' spending entered as one sum. */
  week?: boolean;
}

export interface Bill {
  id: string;
  name: string;
  cents: number;
  dayOfMonth: number;
  /** The earliest due day not yet paid. */
  next: Day;
}

export interface Goal {
  id: string;
  name: string;
  target: number;
  monthly: number;
  /** What was already in it when it was made. */
  opening: number;
  /** When the next instalment comes out: with the income that arrives that day. */
  next: Day;
}

export interface MoneyState {
  v: 1;
  /** Money in hand on the day it was started. */
  opening: { cents: number; day: Day };
  /** dayOfMonth is null for income that does not come on a fixed day. */
  income: { cents: number; next: Day; dayOfMonth: number | null };
  goals: Goal[];
  bills: Bill[];
  entries: Entry[];
}

export const LIMITS = { goals: 30, bills: 50, entries: 20_000, name: 40, cents: 1e13 } as const;
/** How far the chart looks each way, and how much spending the pace is taken from. */
export const HORIZON = 30;
const PACE_DAYS = 28;
const PACE_MIN_DAYS = 7;

// ---- days ----

const toMs = (day: Day) => Date.parse(`${day}T00:00:00Z`);
const fromMs = (ms: number): Day => new Date(ms).toISOString().slice(0, 10);
export const addDays = (day: Day, n: number): Day => fromMs(toMs(day) + n * 864e5);
export const daysBetween = (from: Day, to: Day): number => Math.round((toMs(to) - toMs(from)) / 864e5);
export const dayOfMonth = (day: Day): number => Number(day.slice(8));

/** The date in Sri Lanka, wherever the phone is. */
export function colomboToday(now: Date = new Date()): Day {
  // Colombo is UTC+5:30 all year.
  return fromMs(Math.floor((now.getTime() + 5.5 * 36e5) / 864e5) * 864e5);
}

/** The first date after `after` that falls on this day of the month; the 31st is the last day of a shorter one. */
export function nextMonthly(dom: number, after: Day): Day {
  const [y, m] = after.split("-").map(Number);
  for (let k = 0; ; k++) {
    const last = new Date(Date.UTC(y, m + k, 0)).getUTCDate();
    const day = fromMs(Date.UTC(y, m - 1 + k, Math.min(dom, last)));
    if (day > after) return day;
  }
}

function isDay(value: unknown): value is Day {
  if (typeof value !== "string" || !/^20\d\d-\d\d-\d\d$/.test(value)) return false;
  const ms = toMs(value);
  return Number.isFinite(ms) && fromMs(ms) === value;
}

// ---- reading the state ----

/** Something dated before the start was already out of the opening amount. */
const counts = (state: MoneyState, entry: Entry) => entry.day >= state.opening.day;

export function balance(state: MoneyState): number {
  return state.entries.reduce((sum, e) => (counts(state, e) ? sum + e.cents : sum), state.opening.cents);
}

export function saved(state: MoneyState, goal: Goal): number {
  return state.entries.reduce((sum, e) => (e.goalId === goal.id ? sum - e.cents : sum), goal.opening);
}

/** What the next instalment takes: never more than the till still needs. */
const instalment = (state: MoneyState, goal: Goal) => Math.min(goal.monthly, Math.max(0, goal.target - saved(state, goal)));

export interface Due {
  kind: "bill" | "goal";
  id: string;
  name: string;
  cents: number;
  day: Day;
  /** Only the earliest one of a bill can be paid next. */
  first: boolean;
}

export interface Work {
  balance: number;
  /** The expected day has come and nobody has said whether the money did. */
  waiting: boolean;
  /** Days the money in hand has to last. */
  days: number;
  setAside: number;
  free: number;
  /** Whole rupees, in cents. */
  perDay: number;
  dues: Due[];
  /** Everyday spending per day in whole rupees, or null until a week has been recorded. */
  pace: number | null;
  /** Everyday spending in the pace window. */
  spent: number;
  /** [days from today, balance at the end of that day], first past day to HORIZON. */
  line: [number, number][];
  /** The lowest point before the next income. */
  low: [number, number];
}

const isEveryday = (e: Entry) => e.kind === "expense";

/** Everyday spending from `from` to `to` days ago, counting both ends. */
export function spentBetween(state: MoneyState, today: Day, from: number, to: number): number {
  const first = addDays(today, -from);
  const last = addDays(today, -to);
  return state.entries.reduce((sum, e) => (isEveryday(e) && e.day >= first && e.day <= last ? sum - e.cents : sum), 0);
}

export function recordedDays(state: MoneyState, today: Day): number {
  return Math.max(0, daysBetween(state.opening.day, today));
}

export function work(state: MoneyState, today: Day): Work {
  const inHand = balance(state);
  const end = addDays(today, HORIZON);
  const { income } = state;
  const waiting = income.next <= today;
  const days = Math.max(1, daysBetween(today, income.next));

  // Income days ahead. One that is overdue is not assumed to have arrived.
  const paydays: Day[] = waiting ? [] : [income.next];
  if (income.dayOfMonth !== null) {
    let day = waiting ? today : income.next;
    while ((day = nextMonthly(income.dayOfMonth, day)) <= end) paydays.push(day);
  }

  const until = income.next > end ? income.next : end;
  const dues: Due[] = [];
  for (const bill of state.bills) {
    let day = bill.next;
    for (let first = true; day <= until; first = false) {
      dues.push({ kind: "bill", id: bill.id, name: bill.name, cents: bill.cents, day, first });
      day = nextMonthly(bill.dayOfMonth, day);
    }
  }
  for (const goal of state.goals) {
    let left = Math.max(0, goal.target - saved(state, goal));
    [goal.next, ...paydays.filter((day) => day > goal.next)].forEach((day, i) => {
      const cents = Math.min(goal.monthly, left);
      left -= cents;
      if (cents > 0) dues.push({ kind: "goal", id: goal.id, name: goal.name, cents, day, first: i === 0 });
    });
  }
  dues.sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0));

  const setAside = dues.reduce((sum, d) => (d.day < income.next ? sum + d.cents : sum), 0);
  const free = inHand - setAside;

  const recorded = Math.min(PACE_DAYS, recordedDays(state, today));
  const spent = spentBetween(state, today, recorded, 0);
  const pace = recorded >= PACE_MIN_DAYS ? Math.round(spent / recorded / 100) * 100 : null;

  // Backwards from today for what happened, forwards for what is expected.
  const moved = new Map<Day, number>();
  for (const e of state.entries) if (counts(state, e)) moved.set(e.day, (moved.get(e.day) ?? 0) + e.cents);
  const line: Work["line"] = [];
  let running = inHand;
  for (let d = 0; d >= -recorded; d--) {
    line.unshift([d, running]);
    running -= moved.get(addDays(today, d)) ?? 0;
  }
  running = inHand;
  for (let d = 1; d <= HORIZON; d++) {
    const day = addDays(today, d);
    running -= pace ?? 0;
    if (paydays.includes(day)) running += income.cents;
    // Anything overdue is expected tomorrow.
    for (const due of dues) if (due.day === day || (d === 1 && due.day < day)) running -= due.cents;
    line.push([d, running]);
  }
  const before = line.filter(([d]) => d >= 0 && (d === 0 || waiting || d < days));
  const low = before.reduce((a, p) => (p[1] < a[1] ? p : a));

  return {
    balance: inHand,
    waiting,
    days,
    setAside,
    free,
    perDay: Math.max(0, Math.floor(free / days / 100) * 100),
    dues,
    pace,
    spent,
    line,
    low,
  };
}

// ---- changing it ----

const newId = () => crypto.randomUUID();
const push = (state: MoneyState, entry: Omit<Entry, "id">): MoneyState => ({
  ...state,
  entries: [...state.entries, { id: newId(), ...entry }],
});

export function start(cents: number, income: MoneyState["income"], today: Day): MoneyState {
  return { v: 1, opening: { cents, day: today }, income, goals: [], bills: [], entries: [] };
}

export function addExpense(state: MoneyState, cents: number, category: Category, day: Day, week = false): MoneyState {
  return push(state, { day, kind: "expense", category, cents: -cents, ...(week ? { week } : {}) });
}

export function addIncome(state: MoneyState, cents: number, day: Day): MoneyState {
  return push(state, { day, kind: "income", cents });
}

/** Expected income changed. Instalments waiting for it wait for the new day. */
export function setIncome(state: MoneyState, income: MoneyState["income"]): MoneyState {
  const goals = state.goals.map((g) => (g.next === state.income.next ? { ...g, next: income.next } : g));
  return { ...state, income, goals };
}

/** The expected income arrived. `next` is needed only when it has no fixed day. */
export function confirmIncome(state: MoneyState, cents: number, today: Day, next?: Day): MoneyState {
  const { income } = state;
  const day = income.next < today ? income.next : today;
  const after = income.next > today ? income.next : today;
  const following = income.dayOfMonth === null ? next : nextMonthly(income.dayOfMonth, after);
  if (!following || following <= today) return state;
  // An instalment already moved past this income was paid ahead: it waits for the following one.
  const goals = state.goals.map((g) => (g.next > income.next && g.next < following ? { ...g, next: following } : g));
  return { ...addIncome(state, cents, day), goals, income: { ...income, next: following } };
}

/** "I actually have this much": a visible correction rather than a hunt for the gap. */
export function correctBalance(state: MoneyState, cents: number, today: Day): MoneyState {
  const gap = cents - balance(state);
  return gap === 0 ? state : push(state, { day: today, kind: "adjust", cents: gap });
}

export function saveBill(state: MoneyState, id: string | null, bill: Pick<Bill, "name" | "cents" | "dayOfMonth">, today: Day): MoneyState {
  // Due today counts as due, so look from yesterday.
  const next = nextMonthly(bill.dayOfMonth, addDays(today, -1));
  if (id === null) return { ...state, bills: [...state.bills, { ...bill, id: newId(), next }] };
  return {
    ...state,
    bills: state.bills.map((b) => (b.id === id ? { ...b, ...bill, next: b.dayOfMonth === bill.dayOfMonth ? b.next : next } : b)),
  };
}

export const removeBill = (state: MoneyState, id: string): MoneyState => ({ ...state, bills: state.bills.filter((b) => b.id !== id) });

/** On to next month's, whether or not this one was paid. */
export const skipBill = (state: MoneyState, id: string): MoneyState => ({
  ...state,
  bills: state.bills.map((b) => (b.id === id ? { ...b, next: nextMonthly(b.dayOfMonth, b.next) } : b)),
});

export function payBill(state: MoneyState, id: string, today: Day): MoneyState {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill) return state;
  return skipBill(push(state, { day: today, kind: "bill", cents: -bill.cents, note: bill.name, billId: id, due: bill.next }), id);
}

export function saveGoal(state: MoneyState, id: string | null, goal: Pick<Goal, "name" | "target" | "monthly"> & { saved: number }): MoneyState {
  const { saved: now, ...rest } = goal;
  if (id === null) {
    // The first instalment waits for the next income, so today's figure holds.
    return { ...state, goals: [...state.goals, { ...rest, id: newId(), opening: now, next: state.income.next }] };
  }
  return { ...state, goals: state.goals.map((g) => (g.id === id ? { ...g, ...rest, opening: g.opening + now - saved(state, g) } : g)) };
}

/** Into the till, or back out when negative. */
export function moveToGoal(state: MoneyState, id: string, cents: number, today: Day): MoneyState {
  const goal = state.goals.find((g) => g.id === id);
  return goal ? push(state, { day: today, kind: "goal", cents: -cents, note: goal.name, goalId: id }) : state;
}

export function payInstalment(state: MoneyState, id: string, today: Day): MoneyState {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return state;
  const moved = moveToGoal(state, id, instalment(state, goal), today);
  return { ...moved, goals: moved.goals.map((g) => (g.id === id ? { ...g, next: afterInstalment(state, g) } : g)) };
}
/** Paid ahead of the coming income, that income's instalment is the next one after it. */
function afterInstalment(state: MoneyState, goal: Goal): Day {
  const { next, dayOfMonth: dom } = state.income;
  return goal.next < next || dom === null ? (goal.next < next ? next : addDays(next, 1)) : nextMonthly(dom, next);
}

/** What is in it goes back to the money in hand. */
export function removeGoal(state: MoneyState, id: string, today: Day): MoneyState {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return state;
  const inside = saved(state, goal);
  const without = { ...state, goals: state.goals.filter((g) => g.id !== id) };
  return inside > 0 ? push(without, { day: today, kind: "goal", cents: inside, note: goal.name }) : without;
}

/**
 * Whether one entry can be taken out on its own. A bill's latest payment can,
 * and the bill is then due again; till money is moved back instead, because
 * later movements may rest on it.
 */
export function canRemove(state: MoneyState, entry: Entry): boolean {
  if (entry.kind === "goal") return false;
  if (entry.kind !== "bill") return true;
  const bill = state.bills.find((b) => b.id === entry.billId);
  return !bill || (entry.due !== undefined && nextMonthly(bill.dayOfMonth, entry.due) === bill.next);
}

export function removeEntry(state: MoneyState, id: string): MoneyState {
  const entry = state.entries.find((e) => e.id === id);
  if (!entry || !canRemove(state, entry)) return state;
  return {
    ...state,
    entries: state.entries.filter((e) => e.id !== id),
    bills: state.bills.map((b) => (entry.kind === "bill" && b.id === entry.billId && entry.due ? { ...b, next: entry.due } : b)),
  };
}

// ---- untrusted input: storage and backup files ----

type Raw = Record<string, unknown>;
const isRaw = (v: unknown): v is Raw => typeof v === "object" && v !== null && !Array.isArray(v);
const isCents = (v: unknown, min: number): v is number => Number.isSafeInteger(v) && (v as number) >= min && (v as number) <= LIMITS.cents;
const isId = (v: unknown): v is string => typeof v === "string" && /^[\w-]{1,64}$/.test(v);
const isDom = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 31;

/** One line, trimmed, or null when there is nothing left of it or too much. */
export function cleanName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.replace(/[\u0000-\u001f\u007f]/g, " ").trim();
  return name.length >= 1 && name.length <= LIMITS.name ? name : null;
}

function all<T>(raw: unknown, max: number, read: (item: Raw) => T | null): T[] | null {
  if (!Array.isArray(raw) || raw.length > max) return null;
  const out: T[] = [];
  for (const item of raw) {
    const value = isRaw(item) ? read(item) : null;
    if (value === null) return null;
    out.push(value);
  }
  return out;
}

const uniqueIds = (items: { id: string }[]) => new Set(items.map((i) => i.id)).size === items.length;

/**
 * A stored state, checked field by field and copied out, or null. It is all or
 * nothing on purpose: dropping one bad entry would quietly change the balance.
 */
export function parseMoney(raw: unknown): MoneyState | null {
  if (!isRaw(raw) || raw.v !== 1 || !isRaw(raw.opening) || !isRaw(raw.income)) return null;
  const { opening, income } = raw;
  if (!isCents(opening.cents, -LIMITS.cents) || !isDay(opening.day)) return null;
  if (!isCents(income.cents, 0) || !isDay(income.next) || !(income.dayOfMonth === null || isDom(income.dayOfMonth))) return null;

  const goals = all<Goal>(raw.goals, LIMITS.goals, (g) => {
    const name = cleanName(g.name);
    if (!name || !isId(g.id) || !isDay(g.next)) return null;
    if (!isCents(g.target, 1) || !isCents(g.monthly, 0) || !isCents(g.opening, -LIMITS.cents)) return null;
    return { id: g.id, name, target: g.target, monthly: g.monthly, opening: g.opening, next: g.next };
  });
  const bills = all<Bill>(raw.bills, LIMITS.bills, (b) => {
    const name = cleanName(b.name);
    if (!name || !isId(b.id) || !isDay(b.next) || !isCents(b.cents, 1) || !isDom(b.dayOfMonth)) return null;
    return { id: b.id, name, cents: b.cents, dayOfMonth: b.dayOfMonth, next: b.next };
  });
  const entries = all<Entry>(raw.entries, LIMITS.entries, (e) => {
    if (!isId(e.id) || !isDay(e.day) || !isCents(e.cents, -LIMITS.cents)) return null;
    if (!(KINDS as readonly unknown[]).includes(e.kind)) return null;
    const entry: Entry = { id: e.id, day: e.day, kind: e.kind as Entry["kind"], cents: e.cents };
    if (entry.kind === "expense") {
      if (!(CATEGORIES as readonly unknown[]).includes(e.category)) return null;
      entry.category = e.category as Category;
    }
    if (e.note !== undefined) {
      const note = cleanName(e.note);
      if (!note) return null;
      entry.note = note;
    }
    if (e.goalId !== undefined) {
      if (!isId(e.goalId)) return null;
      entry.goalId = e.goalId;
    }
    if (e.billId !== undefined) {
      if (!isId(e.billId)) return null;
      entry.billId = e.billId;
    }
    if (e.due !== undefined) {
      if (!isDay(e.due)) return null;
      entry.due = e.due;
    }
    if (e.week === true) entry.week = true;
    return entry;
  });
  if (!goals || !bills || !entries || !uniqueIds(goals) || !uniqueIds(bills) || !uniqueIds(entries)) return null;
  return {
    v: 1,
    opening: { cents: opening.cents, day: opening.day },
    income: { cents: income.cents, next: income.next, dayOfMonth: income.dayOfMonth },
    goals,
    bills,
    entries,
  };
}

/** The example: a salary of 145,000 that came 19 days ago, with 11 to go. */
export function sample(today: Day, names: { bills: string[]; goals: string[] }): MoneyState {
  const at = (d: number) => addDays(today, d);
  const spend = (d: number, category: Category, rupees: number, i: number): Entry => ({
    id: `s${i}`, day: at(d), kind: "expense", category, cents: -rupees * 100,
  });
  const everyday: [number, Category, number][] = [
    [-16, "food", 6200], [-14, "travel", 1500], [-12, "food", 4800], [-10, "food", 2400], [-8, "food", 5900],
    [-6, "health", 2100], [-5, "travel", 4500], [-3, "food", 3600], [-2, "other", 500], [-1, "food", 1850],
  ];
  const [water, power, phone, tuition, rent, loan] = names.bills;
  const bill = (id: string, name: string, rupees: number, inDays: number): Bill => ({
    id, name, cents: rupees * 100, dayOfMonth: dayOfMonth(at(inDays)), next: at(inDays),
  });
  const goal = (id: string, name: string, target: number, opening: number, monthly: number, inDays: number): Goal => ({
    id, name, target: target * 100, opening: opening * 100, monthly: monthly * 100, next: at(inDays),
  });
  return {
    v: 1,
    opening: { cents: 13_350_00, day: at(-20) },
    income: { cents: 145_000_00, next: at(11), dayOfMonth: dayOfMonth(at(11)) },
    bills: [
      bill("water", water, 1850, 2), bill("power", power, 6400, 4), bill("phone", phone, 3990, 6),
      bill("tuition", tuition, 5500, 8), bill("rent", rent, 35_000, 13), bill("loan", loan, 18_000, 15),
    ],
    goals: [
      goal("safety", names.goals[0], 300_000, 171_000, 15_000, 5),
      goal("bike", names.goals[1], 650_000, 276_000, 10_000, 11),
      goal("school", names.goals[2], 90_000, 78_000, 3000, 9),
    ],
    entries: [
      { id: "pay", day: at(-19), kind: "income", cents: 145_000_00 },
      { id: "bike-in", day: at(-18), kind: "goal", cents: -10_000_00, note: names.goals[1], goalId: "bike" },
      { id: "rent-paid", day: at(-17), kind: "bill", cents: -35_000_00, note: rent },
      { id: "loan-paid", day: at(-15), kind: "bill", cents: -18_000_00, note: loan },
      ...everyday.map((e, i) => spend(...e, i)),
    ],
  };
}
