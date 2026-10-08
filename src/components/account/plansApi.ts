// Browser-side wrappers for the saved-plans API (src/app/api/plans/**).
// Every call resolves to a result object instead of throwing, with the API's
// `{ error: "code" }` code (or "network" when the request never completed).

import type { Plan, PlanInputs, PlanSummary } from "@/lib/planSchema";

export type ApiResult<T> = { ok: true; data: T } | { ok: false; status: number; code: string };

async function request<T>(path: string, init: RequestInit = {}): Promise<ApiResult<T>> {
  let response: Response;
  try {
    response = await fetch(path, {
      credentials: "same-origin",
      cache: "no-store",
      ...init,
      headers: {
        Accept: "application/json",
        ...(init.body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
    });
  } catch {
    return { ok: false, status: 0, code: "network" };
  }
  if (response.status === 204) return { ok: true, data: undefined as T };
  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  if (!response.ok) {
    const code =
      body && typeof body === "object" && typeof (body as { error?: unknown }).error === "string"
        ? (body as { error: string }).error
        : "server_error";
    return { ok: false, status: response.status, code };
  }
  return { ok: true, data: body as T };
}

export async function listPlans(): Promise<ApiResult<PlanSummary[]>> {
  const result = await request<{ plans?: PlanSummary[] }>("/api/plans");
  if (!result.ok) return result;
  return { ok: true, data: Array.isArray(result.data?.plans) ? result.data.plans : [] };
}

export async function getPlan(id: string): Promise<ApiResult<Plan>> {
  const result = await request<{ plan: Plan }>(`/api/plans/${encodeURIComponent(id)}`);
  return result.ok ? { ok: true, data: result.data.plan } : result;
}

export async function createPlan(name: string, inputs: PlanInputs): Promise<ApiResult<Plan>> {
  const result = await request<{ plan: Plan }>("/api/plans", {
    method: "POST",
    body: JSON.stringify({ name, inputs }),
  });
  return result.ok ? { ok: true, data: result.data.plan } : result;
}

export async function updatePlan(
  id: string,
  changes: { name?: string; inputs?: PlanInputs }
): Promise<ApiResult<Plan>> {
  const result = await request<{ plan: Plan }>(`/api/plans/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
  return result.ok ? { ok: true, data: result.data.plan } : result;
}

export async function deletePlan(id: string): Promise<ApiResult<void>> {
  return request<void>(`/api/plans/${encodeURIComponent(id)}`, { method: "DELETE" });
}

/** Fetch the account export; returns the file name and JSON text to save. */
export async function fetchExport(): Promise<ApiResult<{ fileName: string; text: string }>> {
  let response: Response;
  try {
    response = await fetch("/api/account/export", { credentials: "same-origin", cache: "no-store" });
  } catch {
    return { ok: false, status: 0, code: "network" };
  }
  if (!response.ok) return { ok: false, status: response.status, code: "server_error" };
  const disposition = response.headers.get("content-disposition") ?? "";
  const match = /filename="([^"]+)"/.exec(disposition);
  const fileName = match?.[1] ?? `lankasave-export-${new Date().toISOString().slice(0, 10)}.json`;
  try {
    return { ok: true, data: { fileName, text: await response.text() } };
  } catch {
    return { ok: false, status: 0, code: "network" };
  }
}
