// Is "Continue with Google" switched on?
//
// SERVER-ONLY. GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are deliberately not
// NEXT_PUBLIC_*: the secret must never reach a bundle, and a client-side read of
// a non-public variable silently evaluates to undefined, which would hide the
// button for everyone. So the three server components that need to know
// (/sign-in, /sign-up, /account) call this and pass the answer down as a prop.
//
// Until both variables are set — no domain and no OAuth client exist yet — the
// provider is never registered, no button is rendered and nothing extra is
// fetched: the site behaves exactly as it did before Google was wired up.

/** True only when BOTH credentials are present and not blank. */
export function googleConfigured(env: Record<string, string | undefined> = process.env): boolean {
  return Boolean(env.GOOGLE_CLIENT_ID?.trim() && env.GOOGLE_CLIENT_SECRET?.trim());
}
