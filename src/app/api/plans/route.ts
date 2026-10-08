import { handleCreatePlan, handleListPlans } from "./_lib/handlers";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET(request: Request) {
  return handleListPlans(request);
}

export function POST(request: Request) {
  return handleCreatePlan(request);
}
