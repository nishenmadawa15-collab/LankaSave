"use client";

// The dialogs of /money. Each checks what was typed and hands back clean
// values; what they mean for the figures is decided in lib/moneyPlan.
import { useState, type FormEvent } from "react";
import { CurrencyInput, Field, UnitInput } from "@/components/calculator/fields";
import { formatTemplate } from "@/lib/i18n/format";
import { cleanName, dayOfMonth, LIMITS, nextMonthly, type Bill, type Goal, type MoneyState } from "@/lib/moneyPlan";
import { amountError, boxInput, Check, DateInput, dateError, Modal, outline, primary, textLink, toCents, useFocusError, useMoneyUi, wholeNumber } from "./ui";

type Errors = Record<string, string | null>;
const failed = (errors: Errors) => Object.values(errors).some(Boolean);
const text = (cents: number) => String(cents / 100);

function NameInput({ value, onChange, ...rest }: { value: string; onChange: (v: string) => void; id?: string; "aria-invalid"?: boolean }) {
  return <input type="text" autoComplete="off" maxLength={LIMITS.name} value={value} onChange={(e) => onChange(e.target.value)} className={boxInput} {...rest} />;
}

function Buttons({ onClose }: { onClose: () => void }) {
  const { c } = useMoneyUi();
  return (
    <div className="mt-2 flex flex-wrap gap-3">
      <button className={`${primary} flex-1`}>{c.save}</button>
      <button type="button" onClick={onClose} className={outline}>
        {c.cancel}
      </button>
    </div>
  );
}

export function BillBox({
  bill,
  onSave,
  onSkip,
  onRemove,
  onClose,
}: {
  bill: Bill | null;
  onSave: (bill: Pick<Bill, "name" | "cents" | "dayOfMonth">) => void;
  onSkip: () => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const { c } = useMoneyUi();
  const t = c.bills;
  const [name, setName] = useState(bill?.name ?? "");
  const [amount, setAmount] = useState(bill ? text(bill.cents) : "");
  const [day, setDay] = useState(bill ? String(bill.dayOfMonth) : "");
  const [errors, setErrors] = useState<Errors>({});
  const form = useFocusError(errors);

  function submit(event: FormEvent) {
    event.preventDefault();
    const clean = cleanName(name);
    const dom = wholeNumber(day);
    const found = {
      name: clean ? null : c.errors.name,
      amount: amountError(c, toCents(amount)),
      day: dom >= 1 && dom <= 31 ? null : c.errors.day,
    };
    setErrors(found);
    if (clean && !failed(found)) onSave({ name: clean, cents: toCents(amount), dayOfMonth: dom });
  }

  return (
    <Modal title={bill ? t.editTitle : t.newTitle} onClose={onClose}>
      <form ref={form} onSubmit={submit} noValidate className="grid gap-y-1">
        <Field label={t.name} error={errors.name ?? undefined}>
          <NameInput value={name} onChange={setName} />
        </Field>
        <Field label={t.amount} error={errors.amount ?? undefined}>
          <CurrencyInput value={amount} onChange={setAmount} />
        </Field>
        <Field label={t.day} error={errors.day ?? undefined}>
          <UnitInput unit="" inputMode="numeric" value={day} onChange={setDay} />
        </Field>
        <Buttons onClose={onClose} />
        {bill && (
          <div className="flex flex-wrap gap-x-6">
            <button type="button" onClick={onSkip} className={`${textLink} text-primary`}>
              {t.skip}
            </button>
            <button type="button" onClick={onRemove} className={`${textLink} text-danger`}>
              {t.remove}
            </button>
          </div>
        )}
      </form>
    </Modal>
  );
}

export function GoalBox({
  goal,
  inside,
  onSave,
  onRemove,
  onClose,
}: {
  goal: Goal | null;
  inside: number;
  onSave: (goal: Pick<Goal, "name" | "target" | "monthly"> & { saved: number }) => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const { c, today, rs, month } = useMoneyUi();
  const t = c.goals;
  const [name, setName] = useState(goal?.name ?? "");
  const [target, setTarget] = useState(goal ? text(goal.target) : "");
  const [had, setHad] = useState(goal ? text(inside) : "0");
  const [months, setMonths] = useState(() =>
    goal && goal.monthly > 0 ? String(Math.max(1, Math.ceil((goal.target - inside) / goal.monthly))) : goal ? "" : "12"
  );
  const [errors, setErrors] = useState<Errors>({});
  const form = useFocusError(errors);

  const goalCents = toCents(target);
  const hadCents = toCents(had);
  const count = wholeNumber(months);
  const usable = count >= 1 && count <= 600 && goalCents > 0 && hadCents >= 0 && hadCents <= goalCents;
  // Whole rupees, rounded up so that it is full on time.
  const monthly = usable ? Math.ceil((goalCents - hadCents) / count / 100) * 100 : 0;
  const fullBy = usable ? addMonths(today, count) : today;

  function submit(event: FormEvent) {
    event.preventDefault();
    const clean = cleanName(name);
    const found = {
      name: clean ? null : c.errors.name,
      target: amountError(c, goalCents),
      saved: amountError(c, hadCents, true) ?? (hadCents > goalCents ? c.errors.overTarget : null),
      months: count >= 1 && count <= 600 ? null : c.errors.months,
    };
    setErrors(found);
    if (clean && !failed(found)) onSave({ name: clean, target: goalCents, saved: hadCents, monthly });
  }

  return (
    <Modal title={goal ? t.editTitle : t.newTitle} onClose={onClose}>
      {!goal && (
        <div className="mb-4 flex flex-wrap gap-2">
          {t.ideas.map((idea) => (
            <button
              key={idea}
              type="button"
              aria-pressed={name === idea}
              onClick={() => setName(idea)}
              className="min-h-11 rounded-full bg-accent-soft px-4 text-sm font-semibold text-ink aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {idea}
            </button>
          ))}
        </div>
      )}
      <form ref={form} onSubmit={submit} noValidate className="grid gap-y-1">
        <Field label={t.name} error={errors.name ?? undefined}>
          <NameInput value={name} onChange={setName} />
        </Field>
        <Field label={t.target} error={errors.target ?? undefined}>
          <CurrencyInput value={target} onChange={setTarget} />
        </Field>
        <Field label={t.saved} error={errors.saved ?? undefined}>
          <CurrencyInput value={had} onChange={setHad} />
        </Field>
        <Field label={t.months} error={errors.months ?? undefined}>
          <UnitInput unit={t.monthsUnit} inputMode="numeric" value={months} onChange={setMonths} />
        </Field>
        <p role="status" className="min-h-6 text-sm font-semibold tabular-nums text-ink">
          {monthly > 0 ? formatTemplate(t.calc, { monthly: rs(monthly), date: month(fullBy) }) : ""}
        </p>
        <Buttons onClose={onClose} />
        {goal && (
          <button type="button" onClick={onRemove} className={`${textLink} text-danger`}>
            {t.remove}
          </button>
        )}
      </form>
    </Modal>
  );
}

/** The same day some months on; only its month and year are shown. */
export function addMonths(day: string, count: number): string {
  let out = `${day.slice(0, 8)}01`;
  for (let i = 0; i < count; i++) out = nextMonthly(1, out);
  return out;
}

export function MoveBox({
  goal,
  inside,
  hand,
  onMove,
  onClose,
}: {
  goal: Goal;
  inside: number;
  hand: number;
  onMove: (cents: number) => void;
  onClose: () => void;
}) {
  const { c, rs } = useMoneyUi();
  const t = c.goals;
  const [amount, setAmount] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const form = useFocusError(errors);

  function move(out: boolean) {
    const cents = toCents(amount);
    const rest = goal.target - inside;
    const say = (template: string, limit: number) => formatTemplate(template, { amount: rs(Math.max(0, limit)) });
    const problem =
      amountError(c, cents) ??
      (out
        ? cents > inside && say(c.errors.inTill, inside)
        : cents > hand
          ? say(c.errors.inHand, hand)
          : cents > rest && say(c.errors.needs, rest));
    setErrors({ amount: problem || null });
    if (!problem) onMove(out ? -cents : cents);
  }

  return (
    <Modal title={goal.name} onClose={onClose}>
      <form
        ref={form}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          move(false);
        }}
        className="grid gap-y-1"
      >
        <p className="mb-2 tabular-nums text-ink-muted">{formatTemplate(t.now, { saved: rs(inside), hand: rs(hand) })}</p>
        <Field label={c.add.amount} error={errors.amount ?? undefined}>
          <CurrencyInput value={amount} onChange={setAmount} />
        </Field>
        <div className="mt-2 flex flex-wrap gap-3">
          <button className={`${primary} flex-1`}>{t.in}</button>
          <button type="button" onClick={() => move(true)} className={`${outline} flex-1`}>
            {t.out}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function IncomeBox({ income, onSave, onClose }: { income: MoneyState["income"]; onSave: (income: MoneyState["income"]) => void; onClose: () => void }) {
  const { c, today } = useMoneyUi();
  const [amount, setAmount] = useState(text(income.cents));
  const [when, setWhen] = useState(income.next);
  const [monthly, setMonthly] = useState(income.dayOfMonth !== null);
  const [errors, setErrors] = useState<Errors>({});
  const form = useFocusError(errors);

  function submit(event: FormEvent) {
    event.preventDefault();
    const found = { amount: amountError(c, toCents(amount), true), when: dateError(c, when, today) };
    setErrors(found);
    if (failed(found)) return;
    // A day that has not been touched keeps its own number: the 31st stays the 31st.
    const dom = when === income.next && income.dayOfMonth !== null ? income.dayOfMonth : dayOfMonth(when);
    onSave({ cents: toCents(amount), next: when, dayOfMonth: monthly ? dom : null });
  }

  return (
    <Modal title={c.incomeBox.title} onClose={onClose}>
      <form ref={form} onSubmit={submit} noValidate className="grid gap-y-1">
        <Field label={c.incomeBox.amount} error={errors.amount ?? undefined}>
          <CurrencyInput value={amount} onChange={setAmount} />
        </Field>
        <Field label={c.setup.when} error={errors.when ?? undefined}>
          <DateInput value={when} onChange={setWhen} />
        </Field>
        <Check checked={monthly} onChange={setMonthly} label={c.setup.monthly} />
        <Buttons onClose={onClose} />
      </form>
    </Modal>
  );
}

/** How much came, and when the next is due if there is no fixed day. */
export function ArrivedForm({ income, onYes, onNotYet }: { income: MoneyState["income"]; onYes: (cents: number, next?: string) => void; onNotYet?: (next: string) => void }) {
  const { c, today } = useMoneyUi();
  const t = c.waiting;
  const [amount, setAmount] = useState(income.cents > 0 ? text(income.cents) : "");
  const [next, setNext] = useState("");
  const [later, setLater] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const form = useFocusError(errors);
  const irregular = income.dayOfMonth === null;

  function submit(event: FormEvent) {
    event.preventDefault();
    const found: Errors = {
      amount: later ? null : amountError(c, toCents(amount)),
      next: later || irregular ? dateError(c, next, today) : null,
    };
    setErrors(found);
    if (failed(found)) return;
    if (later) onNotYet?.(next);
    else onYes(toCents(amount), irregular ? next : undefined);
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="grid max-w-md gap-y-1">
      {!later && (
        <Field label={t.amount} error={errors.amount ?? undefined}>
          <CurrencyInput value={amount} onChange={setAmount} />
        </Field>
      )}
      {(later || irregular) && (
        <Field label={later ? t.newDate : t.next} error={errors.next ?? undefined}>
          <DateInput value={next} onChange={setNext} />
        </Field>
      )}
      <div className="mt-2 flex flex-wrap gap-3">
        <button className={primary}>{later ? t.saveDate : t.yes}</button>
        {onNotYet && (
          <button
            type="button"
            onClick={() => {
              setErrors({});
              setLater(!later);
            }}
            className={outline}
          >
            {later ? c.cancel : t.notYet}
          </button>
        )}
      </div>
    </form>
  );
}

export function ArrivedBox({ onClose, ...form }: { income: MoneyState["income"]; onYes: (cents: number, next?: string) => void; onClose: () => void }) {
  const { c } = useMoneyUi();
  return (
    <Modal title={c.waiting.title} onClose={onClose}>
      <ArrivedForm {...form} />
    </Modal>
  );
}

export function CorrectBox({ hand, onSave, onClose }: { hand: number; onSave: (cents: number) => void; onClose: () => void }) {
  const { c } = useMoneyUi();
  const t = c.correctBox;
  const [amount, setAmount] = useState(hand >= 0 ? text(hand) : "");
  const [errors, setErrors] = useState<Errors>({});
  const form = useFocusError(errors);
  return (
    <Modal title={t.title} onClose={onClose}>
      <p className="mb-3 text-ink-muted">{t.lead}</p>
      <form
        ref={form}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const problem = amountError(c, toCents(amount), true);
          setErrors({ amount: problem });
          if (!problem) onSave(toCents(amount));
        }}
        className="grid gap-y-1"
      >
        <Field label={t.amount} error={errors.amount ?? undefined}>
          <CurrencyInput value={amount} onChange={setAmount} />
        </Field>
        <Buttons onClose={onClose} />
      </form>
    </Modal>
  );
}

export function EraseBox({ onErase, onClose }: { onErase: () => void; onClose: () => void }) {
  const { c } = useMoneyUi();
  return (
    <Modal title={c.data.eraseTitle} onClose={onClose}>
      <p>{c.data.eraseLead}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={onErase} className={`${outline} border-danger text-danger`}>
          {c.data.eraseYes}
        </button>
        <button type="button" onClick={onClose} className={primary}>
          {c.cancel}
        </button>
      </div>
    </Modal>
  );
}
