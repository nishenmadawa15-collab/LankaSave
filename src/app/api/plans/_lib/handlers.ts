// Route logic for /api/plans, /api/plans/:id and /api/account/export, kept out
// of the route files so tests can call it directly with a Request.
import { createPlan, deletePlan, getPlan, getUserProfile, listFullPlans, listPlans, updatePlan } from "@/db/plans";
import { parsePlanInputs, parsePlanName, type PlanInputs } from "@/lib/planSchema";
import {
  errorResponse,
  getUserId,
  guard,
  isSameOrigin,
  json,
  noContent,
  readJsonBody,
  withinRateLimit,
} from "./http";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function handleListPlans(request: Request): Promise<Response> {
  return guard(request, async () => {
    const userId = await getUserId(request);
    if (!userId) return errorResponse("unauthorized", 401);
    if (!withinRateLimit(userId)) return errorResponse("rate_limited", 429);
    return json({ plans: await listPlans(userId) });
  });
}

export function handleCreatePlan(request: Request): Promise<Response> {
  return guard(request, async () => {
    if (!isSameOrigin(request)) return errorResponse("forbidden_origin", 403);
    const userId = await getUserId(request);
    if (!userId) return errorResponse("unauthorized", 401);
    if (!withinRateLimit(userId)) return errorResponse("rate_limited", 429);
    const body = await readJsonBody(request);
    if (!body.ok) return body.response;
    if (!isRecord(body.value)) return errorResponse("invalid_body", 400);
    const name = parsePlanName(body.value.name);
    if (name === null) return errorResponse("invalid_name", 400);
    const inputs = parsePlanInputs(body.value.inputs);
    if (inputs === null) return errorResponse("invalid_inputs", 400);
    const result = await createPlan(userId, name, inputs);
    if (!result.ok) {
      return result.reason === "limit" ? errorResponse("limit", 409) : errorResponse("unauthorized", 401);
    }
    return json({ plan: result.plan }, 201);
  });
}

export function handleGetPlan(request: Request, id: string): Promise<Response> {
  return guard(request, async () => {
    const userId = await getUserId(request);
    if (!userId) return errorResponse("unauthorized", 401);
    if (!withinRateLimit(userId)) return errorResponse("rate_limited", 429);
    const plan = await getPlan(userId, id);
    return plan ? json({ plan }) : errorResponse("not_found", 404);
  });
}

export function handleUpdatePlan(request: Request, id: string): Promise<Response> {
  return guard(request, async () => {
    if (!isSameOrigin(request)) return errorResponse("forbidden_origin", 403);
    const userId = await getUserId(request);
    if (!userId) return errorResponse("unauthorized", 401);
    if (!withinRateLimit(userId)) return errorResponse("rate_limited", 429);
    const body = await readJsonBody(request);
    if (!body.ok) return body.response;
    if (!isRecord(body.value)) return errorResponse("invalid_body", 400);
    const changes: { name?: string; inputs?: PlanInputs } = {};
    if (body.value.name !== undefined) {
      const name = parsePlanName(body.value.name);
      if (name === null) return errorResponse("invalid_name", 400);
      changes.name = name;
    }
    if (body.value.inputs !== undefined) {
      const inputs = parsePlanInputs(body.value.inputs);
      if (inputs === null) return errorResponse("invalid_inputs", 400);
      changes.inputs = inputs;
    }
    if (changes.name === undefined && changes.inputs === undefined) return errorResponse("invalid_body", 400);
    const plan = await updatePlan(userId, id, changes);
    return plan ? json({ plan }) : errorResponse("not_found", 404);
  });
}

export function handleDeletePlan(request: Request, id: string): Promise<Response> {
  return guard(request, async () => {
    if (!isSameOrigin(request)) return errorResponse("forbidden_origin", 403);
    const userId = await getUserId(request);
    if (!userId) return errorResponse("unauthorized", 401);
    if (!withinRateLimit(userId)) return errorResponse("rate_limited", 429);
    return (await deletePlan(userId, id)) ? noContent() : errorResponse("not_found", 404);
  });
}

export function handleExport(request: Request): Promise<Response> {
  return guard(request, async () => {
    const userId = await getUserId(request);
    if (!userId) return errorResponse("unauthorized", 401);
    // Its own, much tighter budget: an export reads every plan in full, so it
    // is the most expensive thing a signed-in user can ask for.
    if (!withinRateLimit(`export:${userId}`, 5)) return errorResponse("rate_limited", 429);
    const profile = await getUserProfile(userId);
    if (!profile) return errorResponse("unauthorized", 401);
    const plans = await listFullPlans(userId);
    const exportedAt = new Date();
    const data = {
      format: "lankasave-export",
      version: 1,
      exportedAt: exportedAt.toISOString(),
      user: {
        ...profile,
        createdAt: profile.createdAt.toISOString(),
        updatedAt: profile.updatedAt.toISOString(),
      },
      plans,
    };
    const fileName = `lankasave-export-${exportedAt.toISOString().slice(0, 10)}.json`;
    return new Response(JSON.stringify(data, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  });
}
