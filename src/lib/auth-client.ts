// Browser-side Better Auth client. All calls go to /api/auth/* on the same
// origin, so no baseURL is needed (and none is baked into the bundle).
//
// Method names verified against better-auth 1.7.25 (the client is a proxy over
// the server's endpoint paths):
//   signIn.email            POST /sign-in/email
//   signIn.social           POST /sign-in/social  ({ provider: "google", callbackURL, errorCallbackURL })
//                           — answers { url, redirect: true } and the client's
//                             redirect plugin navigates there. 404s unless the
//                             provider is configured (see googleSignIn.ts).
//   signUp.email            POST /sign-up/email   (accepts `locale`)
//   signOut                 POST /sign-out
//   useSession              React hook over GET /get-session
//   getSession              GET  /get-session
//   requestPasswordReset    POST /request-password-reset
//   resetPassword           POST /reset-password  ({ newPassword, token })
//   sendVerificationEmail   POST /send-verification-email
//   verifyEmail             GET  /verify-email    ({ query: { token } })
//   changePassword          POST /change-password
//   deleteUser              POST /delete-user     ({ password } — required by our server,
//                             except for an account with no password at all)
//   updateUser              POST /update-user     (e.g. { locale })
//   listAccounts            GET  /list-accounts  (providerId per linked account)
//   listSessions            GET  /list-sessions
//   revokeSession           POST /revoke-session  ({ token } — server checks it is yours)
//   revokeOtherSessions     POST /revoke-other-sessions

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, twoFactorClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [
    // Second factor. No `twoFactorPage`/`onTwoFactorRedirect` is configured:
    // the sign-in form handles `twoFactorRedirect` itself and asks for the
    // code in place, so the half-finished sign-in never needs a URL of its own.
    twoFactorClient(),
    inferAdditionalFields({
      user: {
        locale: { type: "string", required: false },
      },
    }),
  ],
});

export const {
  signIn,
  signUp,
  signOut,
  useSession,
  getSession,
  requestPasswordReset,
  resetPassword,
  sendVerificationEmail,
  verifyEmail,
  changePassword,
  deleteUser,
  updateUser,
} = authClient;

export type ClientSession = typeof authClient.$Infer.Session;
