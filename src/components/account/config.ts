// Account feature switches and browser storage keys shared by the account UI
// and the calculator. Pure module (no React), safe to import anywhere.

/**
 * Accounts need the database, which only exists on the real host. On the Netlify
 * preview NEXT_PUBLIC_ACCOUNTS_ENABLED is unset, so every account surface shows a
 * friendly "coming soon" state and never calls the auth or plans APIs.
 * NEXT_PUBLIC_* values are inlined at build time, so this is a constant.
 */
export const ACCOUNTS_ENABLED = process.env.NEXT_PUBLIC_ACCOUNTS_ENABLED === "true";

/** sessionStorage: a saved plan the account page asked the calculator to open. */
export const OPEN_PLAN_KEY = "lankasave.openPlan.v1";

/** sessionStorage: calculator entries kept across a "sign in to save" round trip. */
export const RETURN_FORM_KEY = "lankasave.returnForm.v1";

/** Where the calculator sends signed-out visitors who want to save a plan. */
export const SIGN_IN_TO_SAVE_HREF = "/sign-in?next=/%23calculator";

/** Where signed-out visitors to the account page are sent. */
export const SIGN_IN_FOR_ACCOUNT = "/sign-in?next=/account";
