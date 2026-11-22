import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";
import { ACCOUNTS_ENABLED } from "@/components/account/config";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const handler = toNextJsHandler(auth);

// ACCOUNTS_ENABLED used to be read by pages only, so while accounts were
// "coming soon" this catch-all still served the whole of Better Auth:
// /sign-up/email, /sign-in/email, /request-password-reset, /two-factor/*,
// /revoke-other-sessions and /delete-user all worked for anyone who called
// them, sending real verification mail from the live mailbox. The flag is
// inlined at build time, which is why turning accounts on needs a rebuild
// rather than a restart (docs/DEPLOY.md Part E) — and why it is a real switch
// here rather than a runtime toggle. 404, so a switched-off route looks absent
// rather than guarded.
function off(): Response {
  return new Response(JSON.stringify({ error: "not_found" }), {
    status: 404,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export function GET(request: Request) {
  return ACCOUNTS_ENABLED ? handler.GET(request) : off();
}

export function POST(request: Request) {
  return ACCOUNTS_ENABLED ? handler.POST(request) : off();
}
