// Liveness check for uptime monitors and post-deploy smoke tests.
// Proves the Node.js process is up and serving requests. It deliberately does
// NOT touch the database (a monitor hitting it every few minutes shouldn't hold
// one of the 5 pooled connections, and DB health is proven by signing in).
// Returns no secrets, no environment details and no version: an uptime monitor
// only needs ok:true, while a published version number tells a passer-by which
// CVEs to try.
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(
    { ok: true, time: new Date().toISOString() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
