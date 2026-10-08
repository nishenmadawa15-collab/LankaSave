import { handleExport } from "../../plans/_lib/handlers";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET(request: Request) {
  return handleExport(request);
}
