// Keep the signed-in user's saved language (used for their emails) in step with
// the site language. Calls for the same language share one request, so the
// header's automatic sync and the account page's selector never double up.

import { authClient } from "@/lib/auth-client";
import type { Locale } from "@/lib/i18n/locale";
import { runAuth } from "./authErrors";

let inflight: { locale: Locale; promise: Promise<boolean> } | null = null;

export function saveAccountLocale(locale: Locale): Promise<boolean> {
  if (inflight && inflight.locale === locale) return inflight.promise;
  const promise = runAuth(() => authClient.updateUser({ locale })).then((outcome) => outcome.ok);
  const entry = { locale, promise };
  inflight = entry;
  void promise.then(() => {
    // Allow a later retry of the same language after this one settles.
    if (inflight === entry) inflight = null;
  });
  return promise;
}
