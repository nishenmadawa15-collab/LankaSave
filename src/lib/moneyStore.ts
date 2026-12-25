// Where /money keeps its figures: this browser's localStorage, and only after
// the reader asks for it. Nothing here is sent anywhere.
import { parseMoney, type MoneyState } from "./moneyPlan";

export const MONEY_KEY = "lankasave.money.v1";
/** 20,000 entries come to about 3 MB. */
const BACKUP_MAX_BYTES = 8 * 1024 * 1024;

export function readMoney(raw: string | null): MoneyState | null {
  if (!raw) return null;
  try {
    return parseMoney(JSON.parse(raw));
  } catch {
    return null;
  }
}

/** `damaged` means something is stored that cannot be trusted; it is left where it is. */
export function loadMoney(): { state: MoneyState | null; damaged: boolean } {
  try {
    const raw = window.localStorage.getItem(MONEY_KEY);
    const state = readMoney(raw);
    return { state, damaged: raw !== null && state === null };
  } catch {
    return { state: null, damaged: false };
  }
}

/** False when the browser refused: storage off, or full. */
export function saveMoney(state: MoneyState): boolean {
  try {
    window.localStorage.setItem(MONEY_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function eraseMoney(): void {
  try {
    window.localStorage.removeItem(MONEY_KEY);
  } catch {
    // Storage is off, so there was nothing to erase.
  }
}

export function downloadBackup(state: MoneyState, today: string): void {
  const file = new Blob([JSON.stringify({ format: "lankasave-money", version: 1, state }, null, 1)], { type: "application/json" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = `lankasave-money-${today}.json`;
  link.click();
  // Some browsers start the download after this task ends.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export async function readBackup(file: File): Promise<MoneyState | null> {
  if (file.size > BACKUP_MAX_BYTES) return null;
  try {
    const raw = JSON.parse(await file.text());
    return raw?.format === "lankasave-money" ? parseMoney(raw.state) : null;
  } catch {
    return null;
  }
}
