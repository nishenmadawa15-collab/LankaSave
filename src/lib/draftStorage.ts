// On-device save for the calculator draft — spec section 26:
// "Offer explicit save-on-this-device consent if persistent storage is
// provided; warn about shared devices and provide clear removal."
// Opt-in only. Nothing here is sent anywhere; it's plain localStorage.

const CONSENT_KEY = "lankasave.calculator.saveConsent.v1";
const DRAFT_KEY = "lankasave.calculator.draft.v1";

export interface StoredDraft<T> {
  step: number;
  form: T;
}

export function hasSaveConsent(): boolean {
  try {
    return window.localStorage.getItem(CONSENT_KEY) === "true";
  } catch {
    return false;
  }
}

export function setSaveConsent(enabled: boolean): void {
  try {
    if (enabled) {
      window.localStorage.setItem(CONSENT_KEY, "true");
    } else {
      window.localStorage.removeItem(CONSENT_KEY);
      window.localStorage.removeItem(DRAFT_KEY);
    }
  } catch {
    // localStorage unavailable (private browsing, disabled storage) — fail silently
  }
}

export function loadDraft<T>(): StoredDraft<T> | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && typeof parsed.step === "number" && parsed.form) {
      return parsed as StoredDraft<T>;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveDraft<T>(draft: StoredDraft<T>): void {
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // ignore — e.g. storage quota exceeded or disabled
  }
}

export function clearDraft(): void {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}
