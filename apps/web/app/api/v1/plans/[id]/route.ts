import {
  deletePlanResponseSchema,
  savedPlanResponseSchema,
  savePlanRequestSchema,
} from "@fortyeight/core";
import { deletePlan, getPlan, savePlan } from "@fortyeight/db";
import { z } from "zod";
import { requireUser } from "@/lib/server/auth";
import { jsonError, jsonOk, parseJsonBody } from "@/lib/server/http";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

type Context = { params: Promise<{ id: string }> };

// The same answer for "doesn't exist" and "someone else's", so ids can't be probed.
const notFound = () => jsonError("not_found", "We couldn't find that plan.");

/** GET /api/v1/plans/:id: one plan from the signed-in account. */
export async function GET(request: Request, { params }: Context) {
  const { id } = await params;
  const result = await requireUser(request);
  if ("response" in result) return result.response;
  if (!z.uuid().safeParse(id).success) return notFound();
  try {
    const plan = await getPlan(result.auth.db, result.auth.userId, id);
    return plan ? jsonOk(savedPlanResponseSchema, { plan }) : notFound();
  } catch (error) {
    console.error("Reading a plan failed", error);
    return jsonError("internal", "We couldn't load that plan.");
  }
}

/** PUT /api/v1/plans/:id: saves a plan to the signed-in account. Safe to repeat. */
export async function PUT(request: Request, { params }: Context) {
  const { id } = await params;
  const result = await requireUser(request);
  if ("response" in result) return result.response;

  const parsed = await parseJsonBody(request, savePlanRequestSchema, "plan");
  if (!parsed.ok) return parsed.response;
  const plan = parsed.data;
  if (plan.id !== id) return jsonError("bad_request", "The plan id doesn't match the address.");

  const admin = createSupabaseAdminClient();
  if (!admin) return jsonError("not_configured", "Saving plans is not set up yet.");
  try {
    const saved = await savePlan(admin, result.auth.userId, plan);
    return saved ? jsonOk(savedPlanResponseSchema, { plan }) : notFound();
  } catch (error) {
    console.error("Saving a plan failed", error);
    return jsonError("internal", "We couldn't save that plan.");
  }
}

/** DELETE /api/v1/plans/:id: removes a plan from the signed-in account. */
export async function DELETE(request: Request, { params }: Context) {
  const { id } = await params;
  const result = await requireUser(request);
  if ("response" in result) return result.response;
  if (!z.uuid().safeParse(id).success) return notFound();
  try {
    const deleted = await deletePlan(result.auth.db, result.auth.userId, id);
    return deleted ? jsonOk(deletePlanResponseSchema, { deleted: true }) : notFound();
  } catch (error) {
    console.error("Deleting a plan failed", error);
    return jsonError("internal", "We couldn't delete that plan.");
  }
}
