// Liveness check for uptime monitors and post-deploy smoke tests.
// Proves the Node.js process is up and serving requests. It deliberately does
// NOT touch the database (a monitor hitting it every few minutes shouldn't hold
// one of the 5 pooled connections, and DB health is proven by signing in).
// Returns no secrets or environment details.
import packageJson from "../../../../package.json";

export const dynamic = "force-dynamic";

const VERSION: string = packageJson.version;

export function GET() {
  return Response.json(
    { ok: true, time: new Date().toISOString(), version: VERSION },
    { headers: { "Cache-Control": "no-store" } },
  );
}
