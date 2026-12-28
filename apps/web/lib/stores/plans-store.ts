"use client";

import type { Plan, PlanRequest, TimelineEntry } from "@fortyeight/core";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

const MAX_STORED_PLANS = 10;

export interface PendingPlanRequest {
  /** New id per click, so "Regenerate" never reuses a cached result. */
  requestId: string;
  request: PlanRequest;
  /** The plan being changed, whose timeline carries over. */
  fromPlanId?: string;
}

interface PlansState {
  /** The plan being made, or the last one asked for. */
  pending: PendingPlanRequest | null;
  /** Recent plans on this device, by id. */
  plans: Record<string, Plan>;
  /** Plan ids, newest first. */
  order: string[];
  /** Plans made here that are not in an account yet. */
  unsaved: string[];
  requestPlan: (request: PlanRequest, fromPlanId?: string) => void;
  savePlan: (plan: Plan) => void;
  /** Puts in a plan that came from the account, so it is already saved. */
  loadPlan: (plan: Plan) => void;
  setTimeline: (plan: Plan, timeline: TimelineEntry[]) => void;
  markSaved: (id: string) => void;
  removePlan: (id: string) => void;
  reset: () => void;
}

/** Puts a plan first in the list and drops the oldest ones past the limit. */
function withPlan(
  s: Pick<PlansState, "plans" | "order" | "unsaved">,
  plan: Plan,
  isUnsaved: boolean,
): Pick<PlansState, "plans" | "order" | "unsaved"> {
  const order = [plan.id, ...s.order.filter((id) => id !== plan.id)].slice(0, MAX_STORED_PLANS);
  const plans: Record<string, Plan> = {};
  for (const id of order) {
    const p = id === plan.id ? plan : s.plans[id];
    if (p) plans[id] = p;
  }
  const others = s.unsaved.filter((id) => id !== plan.id && id in plans);
  return { plans, order, unsaved: isUnsaved ? [plan.id, ...others] : others };
}

export const usePlansStore = create<PlansState>()(
  persist(
    (set) => ({
      pending: null,
      plans: {},
      order: [],
      unsaved: [],
      requestPlan: (request, fromPlanId) =>
        set({ pending: { requestId: crypto.randomUUID(), request, fromPlanId } }),
      savePlan: (plan) => set((s) => withPlan(s, plan, true)),
      loadPlan: (plan) => set((s) => withPlan(s, plan, false)),
      setTimeline: (plan, timeline) => set((s) => withPlan(s, { ...plan, timeline }, true)),
      markSaved: (id) => set((s) => ({ unsaved: s.unsaved.filter((x) => x !== id) })),
      removePlan: (id) =>
        set((s) => {
          const plans = { ...s.plans };
          delete plans[id];
          const without = (ids: string[]) => ids.filter((x) => x !== id);
          return { plans, order: without(s.order), unsaved: without(s.unsaved) };
        }),
      reset: () => set({ pending: null, plans: {}, order: [], unsaved: [] }),
    }),
    {
      name: "fortyeight:plans",
      version: 3,
      storage: createJSONStorage(() => localStorage),
      // Version 1 had no accounts, so none of its plans are saved to one.
      // Version 2 plans had no timeline.
      migrate: (stored) => {
        const old = stored as Pick<PlansState, "pending" | "plans" | "order"> &
          Partial<Pick<PlansState, "unsaved">>;
        const plans = Object.fromEntries(
          Object.entries(old.plans).map(([id, plan]) => [
            id,
            { ...plan, timeline: (plan as Partial<Plan>).timeline ?? [] },
          ]),
        );
        return { ...old, plans, unsaved: old.unsaved ?? old.order };
      },
    },
  ),
);
