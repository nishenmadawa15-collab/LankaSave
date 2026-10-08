// Remembers why the signed-in session is about to end on purpose (account
// deleted, or signed out from the header), so the account page doesn't treat
// the missing session as "please sign in" and bounce to the sign-in page.

export type AccountExit = "deleted" | "signedOut";

let exit: AccountExit | null = null;

export function markAccountExit(reason: AccountExit): void {
  exit = reason;
}

export function accountExit(): AccountExit | null {
  return exit;
}

export function clearAccountExit(): void {
  exit = null;
}
