"use client";

import { carryPlan } from "@fortyeight/core";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAccountStore } from "@/lib/stores/account-store";
import { usePlansStore, type PendingPlanRequest } from "@/lib/stores/plans-store";

/**
 * Generates a plan for a pending request.
 *
 * This is a POST, but it runs through useQuery on purpose: the query key is
 * the unique request id, so React strict mode, re-renders, and remounts can
 * never fire it twice. "Regenerate" makes a new request id.
 */
export function usePlanGeneration(pending: PendingPlanRequest | null) {
  return useQuery({
    queryKey: ["plan-generation", pending?.requestId],
    enabled: pending !== null,
    // No abort signal: a half-sent generation would still count against usage
    // limits later, so let it finish even if the user navigates away.
    queryFn: async () => {
      const owner = useAccountStore.getState().ownerId;
      const { plan } = await api.plans.create(pending!.request);
      // Someone signed out while this ran, so it isn't the next person's plan.
      if (owner !== null && useAccountStore.getState().ownerId !== owner) {
        throw new Error("Signed out while the plan was being made");
      }
      const { plans, keepPlan, removePlan } = usePlansStore.getState();
      const from = plans[pending!.fromPlanId ?? ""];
      const next = carryPlan(from, plan);
      // New dates make a new plan. The old one is only kept if it was saved, in the account.
      if (from && from.id !== next.id) removePlan(from.id);
      keepPlan(next);
      return next;
    },
    staleTime: Infinity,
    gcTime: 5 * 60_000,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}
