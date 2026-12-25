import { describe, expect, it } from "vitest";
import * as m from "./moneyPlan";

const TODAY = "2026-12-25";
const R = (rupees: number) => rupees * 100;
const names = { bills: ["Water", "Power", "Phone", "Tuition", "Rent", "Loan"], goals: ["Safety", "Bike", "School"] };
const monthly = (next = "2027-01-05"): m.MoneyState["income"] => ({ cents: R(100_000), next, dayOfMonth: m.dayOfMonth(next) });
const fresh = (cents = R(30_000)) => m.start(cents, monthly(), TODAY);

describe("days", () => {
  it("uses Sri Lanka's date, not UTC's", () => {
    expect(m.colomboToday(new Date("2026-12-24T18:29:59Z"))).toBe("2026-12-24");
    expect(m.colomboToday(new Date("2026-12-24T18:30:00Z"))).toBe("2026-12-25");
  });

  it("puts the 31st on the last day of a shorter month, and goes back to it after", () => {
    expect(m.nextMonthly(31, "2027-01-31")).toBe("2027-02-28");
    expect(m.nextMonthly(31, "2027-02-28")).toBe("2027-03-31");
    expect(m.nextMonthly(31, "2028-01-31")).toBe("2028-02-29");
    expect(m.nextMonthly(5, "2026-12-05")).toBe("2027-01-05");
    expect(m.nextMonthly(25, "2026-12-24")).toBe("2026-12-25");
  });
});

describe("what can be spent per day", () => {
  it("matches the approved prototype", () => {
    const w = m.work(m.sample(TODAY, names), TODAY);
    expect(w.balance).toBe(R(62_000));
    expect(w.setAside).toBe(R(35_740));
    expect(w.days).toBe(11);
    expect(w.perDay).toBe(R(2387));
    expect(w.line[0][0]).toBe(-20);
    expect(w.line.at(-1)![0]).toBe(m.HORIZON);
    expect(w.line.find(([d]) => d === 0)![1]).toBe(w.balance);
  });

  it("the sample is the same on the last day of any month", () => {
    for (const day of ["2027-01-31", "2027-02-28", "2028-02-29", "2027-04-30"]) {
      expect(m.work(m.sample(day, names), day).perDay).toBe(R(2387));
      expect(m.parseMoney(JSON.parse(JSON.stringify(m.sample(day, names))))).toEqual(m.sample(day, names));
    }
  });

  it("is never negative, and the shortfall is still visible", () => {
    const s = m.saveBill(fresh(R(1000)), null, { name: "Rent", cents: R(35_000), dayOfMonth: 1 }, TODAY);
    const w = m.work(s, TODAY);
    expect(w.perDay).toBe(0);
    expect(w.free).toBe(R(-34_000));
    expect(w.low[1]).toBe(R(-34_000));
  });

  it("leaves a bill due on the income day to that income", () => {
    const bill = (dayOfMonth: number) => m.work(m.saveBill(fresh(), null, { name: "X", cents: R(5000), dayOfMonth }, TODAY), TODAY).setAside;
    expect(bill(4)).toBe(R(5000));
    expect(bill(5)).toBe(0);
    expect(bill(25)).toBe(R(5000)); // due today
  });

  it("holds back every unpaid month, and both dates of a bill due twice before a distant income", () => {
    const s = m.saveBill(m.start(R(50_000), { cents: R(90_000), next: "2027-02-20", dayOfMonth: null }, TODAY), null, { name: "Net", cents: R(4000), dayOfMonth: 10 }, TODAY);
    expect(m.work(s, TODAY).setAside).toBe(R(8000));
    expect(m.work(s, "2027-02-15").setAside).toBe(R(8000));
  });
});

describe("income", () => {
  it("asks instead of assuming that it arrived", () => {
    const w = m.work(fresh(), "2027-01-05");
    expect(w.waiting).toBe(true);
    expect(w.balance).toBe(R(30_000));
    // Nothing in the forecast counts on it, only on the month after's.
    expect(w.line.find(([d]) => d === 5)![1]).toBe(R(30_000));
  });

  it("moves on a month when it is confirmed, late or early", () => {
    const late = m.confirmIncome(fresh(), R(98_000), "2027-01-07");
    expect(late.income.next).toBe("2027-02-05");
    expect(late.entries[0]).toMatchObject({ kind: "income", cents: R(98_000), day: "2027-01-05" });
    expect(m.balance(late)).toBe(R(128_000));

    const early = m.confirmIncome(fresh(), R(100_000), "2027-01-03");
    expect(early.income.next).toBe("2027-02-05");
    expect(early.entries[0].day).toBe("2027-01-03");

    expect(m.confirmIncome(fresh(), R(1), "2027-04-20").income.next).toBe("2027-05-05");
  });

  it("needs the next date when there is no fixed day", () => {
    const s = m.start(R(5000), { cents: R(8000), next: "2026-12-28", dayOfMonth: null }, TODAY);
    expect(m.confirmIncome(s, R(8000), "2026-12-28")).toBe(s);
    expect(m.confirmIncome(s, R(8000), "2026-12-28", "2026-12-28")).toBe(s);
    expect(m.confirmIncome(s, R(8000), "2026-12-28", "2027-01-02").income.next).toBe("2027-01-02");
  });
});

describe("entries", () => {
  it("does not take money twice for something bought before the start", () => {
    const s = m.addExpense(fresh(), R(500), "food", "2026-12-24");
    expect(m.balance(s)).toBe(R(30_000));
    expect(m.balance(m.addExpense(fresh(), R(500), "food", TODAY))).toBe(R(29_500));
  });

  it("has no pace until a week is recorded, then averages the days there are", () => {
    const s = m.addExpense(fresh(), R(7000), "food", TODAY);
    expect(m.work(s, m.addDays(TODAY, 6)).pace).toBeNull();
    expect(m.work(s, m.addDays(TODAY, 7)).pace).toBe(R(1000));
  });

  it("records a correction rather than changing history", () => {
    const s = m.correctBalance(fresh(), R(28_250), TODAY);
    expect(m.balance(s)).toBe(R(28_250));
    expect(s.entries[0]).toMatchObject({ kind: "adjust", cents: R(-1750) });
    expect(m.correctBalance(s, R(28_250), TODAY)).toBe(s);
  });
});

describe("bills", () => {
  const withBill = m.saveBill(fresh(), null, { name: "Power", cents: R(6000), dayOfMonth: 28 }, TODAY);
  const id = withBill.bills[0].id;

  it("comes back next month once paid", () => {
    const paid = m.payBill(withBill, id, TODAY);
    expect(m.balance(paid)).toBe(R(24_000));
    expect(paid.bills[0].next).toBe("2027-01-28");
    expect(m.work(paid, TODAY).setAside).toBe(0);
    expect(m.skipBill(withBill, id).entries).toHaveLength(0);
  });

  it("is due again when its latest payment is taken out, and only that one can be", () => {
    const once = m.payBill(withBill, id, TODAY);
    const twice = m.payBill(once, id, "2027-01-28");
    expect(m.canRemove(twice, twice.entries[0])).toBe(false);
    expect(m.removeEntry(twice, twice.entries[0].id)).toBe(twice);
    expect(m.removeEntry(twice, twice.entries[1].id)).toEqual(once);
  });

  it("keeps an overdue date when only the name or amount changes", () => {
    const later = m.saveBill(withBill, id, { name: "CEB", cents: R(7000), dayOfMonth: 28 }, "2027-01-10");
    expect(later.bills[0]).toMatchObject({ name: "CEB", next: "2026-12-28" });
    expect(m.saveBill(withBill, id, { name: "CEB", cents: R(7000), dayOfMonth: 15 }, "2027-01-10").bills[0].next).toBe("2027-01-15");
  });
});

describe("tills", () => {
  const made = m.saveGoal(fresh(), null, { name: "Bike", target: R(50_000), monthly: R(4000), saved: R(10_000) });
  const id = made.goals[0].id;
  const inside = (s: m.MoneyState) => m.saved(s, s.goals[0]);

  it("leaves today's figure alone until the next income, then holds the instalment back", () => {
    expect(m.work(made, TODAY).perDay).toBe(m.work(fresh(), TODAY).perDay);
    const paid = m.confirmIncome(made, R(100_000), "2027-01-05");
    expect(m.work(paid, "2027-01-05").setAside).toBe(R(4000));
    const put = m.payInstalment(paid, id, "2027-01-05");
    expect(inside(put)).toBe(R(14_000));
    expect(m.work(put, "2027-01-05").setAside).toBe(0);
    expect(m.work(put, "2027-01-05").balance).toBe(R(126_000));
  });

  it("does not ask twice when an instalment is put in before its income", () => {
    const early = m.payInstalment(made, id, TODAY);
    const paid = m.confirmIncome(early, R(100_000), "2027-01-05");
    expect(m.work(paid, "2027-01-05").setAside).toBe(0);

    const odd = m.saveGoal(m.start(R(9000), { cents: R(5000), next: "2026-12-28", dayOfMonth: null }, TODAY), null, { name: "X", target: R(9000), monthly: R(500), saved: 0 });
    const confirmed = m.confirmIncome(m.payInstalment(odd, odd.goals[0].id, TODAY), R(5000), "2026-12-28", "2027-01-09");
    expect(m.work(confirmed, "2026-12-28").setAside).toBe(0);
  });

  it("follows the income when its date is moved", () => {
    expect(m.setIncome(made, monthly("2027-01-10")).goals[0].next).toBe("2027-01-10");
  });

  it("never takes more than the till still needs", () => {
    const near = m.moveToGoal(made, id, R(38_500), TODAY);
    expect(m.work(near, TODAY).dues.filter((d) => d.kind === "goal").reduce((t, d) => t + d.cents, 0)).toBe(R(1500));
    expect(inside(m.payInstalment(near, id, TODAY))).toBe(R(50_000));
  });

  it("keeps the money right when edited or broken open", () => {
    const moved = m.moveToGoal(made, id, R(5000), TODAY);
    const edited = m.saveGoal(moved, id, { name: "Bike", target: R(60_000), monthly: R(4000), saved: R(12_000) });
    expect(inside(edited)).toBe(R(12_000));
    expect(m.balance(edited)).toBe(m.balance(moved));
    const gone = m.removeGoal(moved, id, TODAY);
    expect(m.balance(gone)).toBe(R(40_000));
    expect(gone.goals).toHaveLength(0);
  });
});

describe("reading what was stored", () => {
  const good = () => JSON.parse(JSON.stringify(m.sample(TODAY, names)));

  it("takes back exactly what was saved, and nothing extra", () => {
    const state = m.payBill(m.sample(TODAY, names), "water", TODAY);
    expect(m.parseMoney(JSON.parse(JSON.stringify(state)))).toEqual(state);
    expect(m.parseMoney({ ...good(), extra: 1 })).not.toHaveProperty("extra");
  });

  it.each<[string, (s: ReturnType<typeof good>) => void]>([
    ["a fraction of a cent", (s) => (s.entries[0].cents = 1.5)],
    ["an amount as text", (s) => (s.opening.cents = "100")],
    ["a date that does not exist", (s) => (s.income.next = "2027-02-30")],
    ["a date far away", (s) => (s.bills[0].next = "1026-01-01")],
    ["an unknown kind", (s) => (s.entries[0].kind = "gift")],
    ["an expense without a category", (s) => delete s.entries.at(-1).category],
    ["the same id twice", (s) => (s.bills[1].id = s.bills[0].id)],
    ["an empty name", (s) => (s.goals[0].name = " ")],
    ["a name that is too long", (s) => (s.goals[0].name = "x".repeat(41))],
    ["a 32nd of the month", (s) => (s.bills[0].dayOfMonth = 32)],
    ["a missing list", (s) => delete s.goals],
    ["another version", (s) => (s.v = 2)],
  ])("refuses %s", (_, spoil) => {
    const state = good();
    spoil(state);
    expect(m.parseMoney(state)).toBeNull();
  });

  it("refuses what is not a state at all", () => {
    for (const raw of [null, [], "x", 1, {}, { v: 1 }]) expect(m.parseMoney(raw)).toBeNull();
  });
});
