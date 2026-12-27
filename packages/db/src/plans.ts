import {
  planSchema,
  suggestionId,
  suggestionSchema,
  type Plan,
  type PlanSummary,
  type Suggestion,
} from "@fortyeight/core";
import type { DbClient } from "./client";
import type { Tables, TablesInsert } from "./database.types";

export type PlanRow = Tables<"plans">;
export type PlanItemRow = Tables<"plan_items">;

/** How many saved plans a list returns. */
export const PLAN_LIST_LIMIT = 50;
const TOP_PICKS = 3;
const UNIQUE_VIOLATION = "23505";

export function planToRow(userId: string, plan: Plan): TablesInsert<"plans"> {
  return {
    id: plan.id,
    user_id: userId,
    input: plan.input,
    resolved_location: plan.location,
    meta: plan.meta,
    date_start: plan.input.dateRange.start,
    date_end: plan.input.dateRange.end,
    status: plan.status,
    created_at: plan.createdAt,
  };
}

export function planItemToRow(
  planId: string,
  item: Suggestion,
  rank: number,
): TablesInsert<"plan_items"> {
  return {
    plan_id: planId,
    rank,
    source: item.source,
    source_id: item.sourceId,
    title: item.title,
    category: item.category,
    starts_at: item.startsAt,
    ends_at: item.endsAt ?? null,
    all_day: item.allDay ?? false,
    venue_name: item.venueName,
    lat: item.lat,
    lng: item.lng,
    distance_miles: item.distanceMiles,
    price_min_cents: item.priceMinCents,
    price_max_cents: item.priceMaxCents,
    price_known: item.priceKnown,
    price_estimated: item.priceEstimated,
    url: item.url,
    image_url: item.imageUrl,
    fit_score: item.fitScore,
    fit_reason: item.fitReason,
    verified: item.verified,
  };
}

/** null when a stored pick no longer matches the schema, so one can't break the plan. */
function itemFromRow(row: PlanItemRow): Suggestion | null {
  const parsed = suggestionSchema.safeParse({
    id: suggestionId(row.source, row.source_id ?? ""),
    source: row.source,
    sourceId: row.source_id,
    title: row.title,
    category: row.category,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    allDay: row.all_day,
    venueName: row.venue_name,
    lat: row.lat,
    lng: row.lng,
    distanceMiles: row.distance_miles,
    priceMinCents: row.price_min_cents,
    priceMaxCents: row.price_max_cents,
    priceKnown: row.price_known,
    priceEstimated: row.price_estimated,
    url: row.url,
    imageUrl: row.image_url,
    fitScore: row.fit_score,
    fitReason: row.fit_reason,
    verified: row.verified,
  });
  return parsed.success ? parsed.data : null;
}

/** null when the plan itself no longer matches the schema. */
export function planFromRows(row: PlanRow, items: PlanItemRow[]): Plan | null {
  const parsed = planSchema.safeParse({
    id: row.id,
    status: row.status,
    createdAt: row.created_at,
    input: row.input,
    location: row.resolved_location,
    items: [...items].sort((a, b) => a.rank - b.rank).flatMap((item) => itemFromRow(item) ?? []),
    meta: row.meta,
  });
  return parsed.success ? parsed.data : null;
}

/** One saved plan, or null when it isn't this user's. Pass a client acting as the user. */
export async function getPlan(db: DbClient, userId: string, planId: string): Promise<Plan | null> {
  const { data, error } = await db
    .from("plans")
    .select("*, plan_items(*)")
    .eq("id", planId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const { plan_items, ...row } = data;
  return planFromRows(row, plan_items);
}

/** The user's plans, newest first. Pass a client acting as the user. */
export async function listPlans(db: DbClient, userId: string): Promise<PlanSummary[]> {
  const { data, error } = await db
    .from("plans")
    .select("id, created_at, date_start, date_end, plan_items(title, rank)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(PLAN_LIST_LIMIT);
  if (error) throw error;
  return data.map((row) => ({
    id: row.id,
    createdAt: row.created_at,
    dateRange: { start: row.date_start, end: row.date_end },
    topPicks: [...row.plan_items]
      .sort((a, b) => a.rank - b.rank)
      .slice(0, TOP_PICKS)
      .map((item) => item.title),
  }));
}

/** True when a plan was there to delete. Pass a client acting as the user. */
export async function deletePlan(db: DbClient, userId: string, planId: string): Promise<boolean> {
  const { data, error } = await db
    .from("plans")
    .delete()
    .eq("id", planId)
    .eq("user_id", userId)
    .select("id");
  if (error) throw error;
  return data.length > 0;
}

/**
 * Saves a plan to a user's account. Needs the service role, because people
 * can't write plan_items themselves, so this checks who owns the plan.
 *
 * Returns false, and changes nothing, when the id is someone else's plan.
 * Saving the same plan twice is fine, and finishes a save that was cut short.
 */
export async function savePlan(admin: DbClient, userId: string, plan: Plan): Promise<boolean> {
  const { error } = await admin.from("plans").insert(planToRow(userId, plan));
  if (error && error.code !== UNIQUE_VIOLATION) throw error;
  if (error) {
    const existing = await admin.from("plans").select("user_id").eq("id", plan.id).maybeSingle();
    if (existing.error) throw existing.error;
    if (existing.data?.user_id !== userId) return false;
  }
  if (plan.items.length === 0) return true;
  const rows = plan.items.map((item, i) => planItemToRow(plan.id, item, i + 1));
  const saved = await admin.from("plan_items").upsert(rows, { onConflict: "plan_id,rank" });
  if (saved.error) throw saved.error;
  return true;
}
