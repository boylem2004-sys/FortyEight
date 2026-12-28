"use client";

import { useMutation } from "@tanstack/react-query";
import { savePlanToAccount } from "@/lib/account";

/** Saves a plan to the signed-in account when the person asks. */
export function useSavePlan(planId: string) {
  return useMutation({
    mutationFn: () => savePlanToAccount(planId),
    onError: (error) => console.error("Saving the plan failed", error),
  });
}
