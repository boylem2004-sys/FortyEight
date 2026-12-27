"use client";

import type { Plan, PlanRequest } from "@fortyeight/core";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

const MAX_STORED_PLANS = 10;

export interface PendingPlanRequest {
  /** New id per click, so "Regenerate" never reuses a cached result. */
  requestId: string;
  request: PlanRequest;
}

interface PlansState {
  /** What /results/new should generate. */
  pending: PendingPlanRequest | null;
  /** Recent plans on this device, by id. */
  plans: Record<string, Plan>;
  /** Plan ids, newest first. */
  order: string[];
  /** Plans made here that are not in an account yet. */
  unsaved: string[];
  requestPlan: (request: PlanRequest) => void;
  savePlan: (plan: Plan) => void;
  markSaved: (id: string) => void;
  removePlan: (id: string) => void;
  reset: () => void;
}

export const usePlansStore = create<PlansState>()(
  persist(
    (set) => ({
      pending: null,
      plans: {},
      order: [],
      unsaved: [],
      requestPlan: (request) => set({ pending: { requestId: crypto.randomUUID(), request } }),
      savePlan: (plan) =>
        set((s) => {
          const order = [plan.id, ...s.order.filter((id) => id !== plan.id)].slice(
            0,
            MAX_STORED_PLANS,
          );
          const plans: Record<string, Plan> = {};
          for (const id of order) {
            const p = id === plan.id ? plan : s.plans[id];
            if (p) plans[id] = p;
          }
          const unsaved = [plan.id, ...s.unsaved.filter((id) => id !== plan.id && id in plans)];
          return { plans, order, unsaved };
        }),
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
      version: 2,
      storage: createJSONStorage(() => localStorage),
      // Version 1 had no accounts, so none of its plans are saved to one.
      migrate: (stored) => {
        const old = stored as Pick<PlansState, "pending" | "plans" | "order">;
        return { ...old, unsaved: old.order };
      },
    },
  ),
);
