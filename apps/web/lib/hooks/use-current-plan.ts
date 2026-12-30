"use client";

import { todayInTimeZone } from "@fortyeight/core";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/lib/api";
import { getBrowserTimeZone } from "@/lib/browser";
import { useAccount } from "@/lib/hooks/use-account";
import { usePlansStore } from "@/lib/stores/plans-store";

/**
 * The plan to open when nobody asked for a certain one: the last one used that
 * isn't over yet, from this device or else from the signed-in account.
 *
 * It reads device storage, so only trust it once `useHydrated()` is true.
 * Pass `enabled: false` to skip asking the account.
 */
export function useCurrentPlan({ enabled = true }: { enabled?: boolean } = {}) {
  const account = useAccount();
  const userId = account.status === "signed-in" ? account.userId : null;
  const [today] = useState(() => todayInTimeZone(new Date(), getBrowserTimeZone()));
  // One that isn't saved comes first. It is nowhere else, so it must stay in reach.
  const onDevice = usePlansStore((s) => {
    const current = s.order.filter((id) => (s.plans[id]?.input.dateRange.end ?? "") >= today);
    return current.find((id) => s.unsaved.includes(id)) ?? current[0] ?? null;
  });
  // Nothing here, so look for one made on another device.
  const saved = useQuery({
    queryKey: ["plans", userId],
    queryFn: ({ signal }) => api.plans.list(signal),
    enabled: enabled && userId !== null && !onDevice,
  });
  const planId = onDevice ?? saved.data?.plans.find((p) => p.dateRange.end >= today)?.id ?? null;
  return {
    planId,
    /** Still checking the account, so "no plan" isn't certain yet. */
    loading: planId === null && (account.status === "loading" || saved.isLoading),
    account,
    userId,
    today,
  };
}
