import { handleDeletePlan, handleGetPlan, handleUpdatePlan } from "../_lib/handlers";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Context) {
  return handleGetPlan(request, (await params).id);
}

export async function PATCH(request: Request, { params }: Context) {
  return handleUpdatePlan(request, (await params).id);
}

export async function DELETE(request: Request, { params }: Context) {
  return handleDeletePlan(request, (await params).id);
}
