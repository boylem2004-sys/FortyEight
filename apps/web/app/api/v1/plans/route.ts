import {
  createPlanResponseSchema,
  dateRangeProblem,
  generatePlan,
  listPlansResponseSchema,
  LocationNotFoundError,
  planRequestSchema,
  todayInTimeZone,
} from "@fortyeight/core";
import { listPlans } from "@fortyeight/db";
import { requireUser } from "@/lib/server/auth";
import { jsonError, jsonOk, parseJsonBody } from "@/lib/server/http";
import { getPipelineDeps } from "@/lib/server/pipeline";

/**
 * POST /api/v1/plans
 * Builds a ranked weekend plan from preferences + dates.
 * Works signed out, and saves nothing. Signed-in devices save the plan with
 * PUT /api/v1/plans/:id. Phase 8 adds usage limits here.
 */
export async function POST(request: Request) {
  const parsed = await parseJsonBody(request, planRequestSchema, "plan request");
  if (!parsed.ok) return parsed.response;
  const planRequest = parsed.data;

  const today = todayInTimeZone(new Date(), planRequest.timezone);
  const problem = dateRangeProblem(planRequest.dateRange, today);
  if (problem === "starts_in_past") {
    return jsonError("invalid_date_range", "Pick dates that start today or later.");
  }
  if (problem === "too_far_out") {
    return jsonError("invalid_date_range", "Pick dates within the next 14 days.");
  }

  try {
    const plan = await generatePlan(planRequest, getPipelineDeps());
    return jsonOk(createPlanResponseSchema, { plan }, { status: 201 });
  } catch (error) {
    if (error instanceof LocationNotFoundError) {
      return jsonError(
        "bad_request",
        `We couldn't find "${error.query}". Try a city name or ZIP code.`,
        [{ path: "preferences.location.label", message: "Location not found" }],
      );
    }
    console.error("Plan generation failed", error);
    return jsonError("internal", "We couldn't build your plan. Please try again.");
  }
}

/** GET /api/v1/plans: plans saved to the signed-in account, newest first. */
export async function GET(request: Request) {
  const result = await requireUser(request);
  if ("response" in result) return result.response;
  try {
    const plans = await listPlans(result.auth.db, result.auth.userId);
    return jsonOk(listPlansResponseSchema, { plans });
  } catch (error) {
    console.error("Listing plans failed", error);
    return jsonError("internal", "We couldn't load your plans.");
  }
}
