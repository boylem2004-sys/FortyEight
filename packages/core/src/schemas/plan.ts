import { z } from "zod";
import { dateRangeSchema, timeZoneSchema } from "../dates";
import { preferencesSchema } from "./preferences";
import { suggestionSchema } from "./suggestion";

/** Body of POST /api/v1/plans. */
export const planRequestSchema = z.object({
  preferences: preferencesSchema,
  dateRange: dateRangeSchema,
  /** IANA zone of the user, e.g. "America/New_York". Used for date math. */
  timezone: timeZoneSchema,
});

export type PlanRequest = z.infer<typeof planRequestSchema>;

export const resolvedLocationSchema = z.object({
  label: z.string(),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  /** True when geocoding fell back to a guess. */
  approximate: z.boolean(),
});

export type ResolvedLocation = z.infer<typeof resolvedLocationSchema>;

export const PLAN_STATUSES = ["pending", "ready", "failed"] as const;
export const planStatusSchema = z.enum(PLAN_STATUSES);
export type PlanStatus = z.infer<typeof planStatusSchema>;

/** One pick on the weekend timeline: when the person plans to be there. */
export const timelineEntrySchema = z
  .object({
    /** The id of one of the plan's items. */
    itemId: z.string().min(1),
    startsAt: z.iso.datetime({ offset: true }),
    endsAt: z.iso.datetime({ offset: true }),
  })
  .refine((e) => Date.parse(e.startsAt) < Date.parse(e.endsAt), {
    message: "The end must be after the start",
    path: ["endsAt"],
  });
export type TimelineEntry = z.infer<typeof timelineEntrySchema>;

export const planSchema = z.object({
  id: z.uuid(),
  status: planStatusSchema,
  createdAt: z.iso.datetime({ offset: true }),
  input: planRequestSchema,
  location: resolvedLocationSchema,
  /** Everything that fit, best first. */
  items: z.array(suggestionSchema),
  /** What the person chose, in time order. Plans made before Phase 2 have none. */
  timeline: z.array(timelineEntrySchema).default([]),
  meta: z.object({
    /** How many items survived the hard filters before ranking. */
    candidateCount: z.int().min(0),
    usedWebResearch: z.boolean(),
    /** True while providers are stubs returning sample data. */
    fixtureData: z.boolean(),
  }),
});

export type Plan = z.infer<typeof planSchema>;

/** Response of POST /api/v1/plans. */
export const createPlanResponseSchema = z.object({ plan: planSchema });
export type CreatePlanResponse = z.infer<typeof createPlanResponseSchema>;

/* ------------------------------------------------------------------ */
/* Plans saved to an account                                          */
/* ------------------------------------------------------------------ */

/** Most options a saved plan can hold. Room for a full plan (`MAX_PLAN_ITEMS`) plus carried-over picks. */
export const SAVED_PLAN_MAX_ITEMS = 600;

const isWebLink = (url: string | null) => url === null || /^https?:\/\//i.test(url);

/**
 * Body of PUT /api/v1/plans/:id. It comes from the device, so it is checked
 * harder than our own output: a size limit, and only real web links.
 */
export const savePlanRequestSchema = planSchema
  .extend({
    status: z.literal("ready"),
    items: z
      .array(
        suggestionSchema.refine((i) => isWebLink(i.url) && isWebLink(i.imageUrl), {
          message: "Links must start with http or https",
        }),
      )
      .max(SAVED_PLAN_MAX_ITEMS),
  })
  .superRefine(({ items, timeline }, ctx) => {
    const left = new Set(items.map((i) => i.id));
    timeline.forEach((entry, i) => {
      // Each of the plan's items at most once, and nothing else.
      if (left.delete(entry.itemId)) return;
      ctx.addIssue({
        code: "custom",
        message: "Not one of this plan's items, or on the timeline twice",
        path: ["timeline", i, "itemId"],
      });
    });
  });

/** Response of PUT and GET /api/v1/plans/:id. */
export const savedPlanResponseSchema = z.object({ plan: planSchema });
export type SavedPlanResponse = z.infer<typeof savedPlanResponseSchema>;

export const planSummarySchema = z.object({
  id: z.uuid(),
  createdAt: z.iso.datetime({ offset: true }),
  dateRange: dateRangeSchema,
  /** What is on the timeline, in time order. */
  picks: z.array(z.string()),
});
export type PlanSummary = z.infer<typeof planSummarySchema>;

/** Response of GET /api/v1/plans. Newest first. */
export const listPlansResponseSchema = z.object({ plans: z.array(planSummarySchema) });
export type ListPlansResponse = z.infer<typeof listPlansResponseSchema>;

/** Response of DELETE /api/v1/plans/:id. */
export const deletePlanResponseSchema = z.object({ deleted: z.literal(true) });
export type DeletePlanResponse = z.infer<typeof deletePlanResponseSchema>;
