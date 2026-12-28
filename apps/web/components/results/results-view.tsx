"use client";

import { ApiClientError } from "@fortyeight/api-client";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";
import { useAccount } from "@/lib/hooks/use-account";
import { useHydrated } from "@/lib/hooks/use-hydrated";
import { usePlanGeneration } from "@/lib/hooks/use-plan-generation";
import { usePlansStore } from "@/lib/stores/plans-store";
import { PlanResults } from "./plan-results";
import { ResultsSkeleton } from "./results-skeleton";

export function ResultsView({ planId }: { planId: string }) {
  const hydrated = useHydrated();
  if (!hydrated) return <ResultsSkeleton />;
  return planId === "new" ? <GeneratePlan /> : <StoredPlan planId={planId} />;
}

/** /results/new: builds the pending plan, then moves to its permanent URL. */
function GeneratePlan() {
  const router = useRouter();
  const pending = usePlansStore((s) => s.pending);
  const query = usePlanGeneration(pending);

  useEffect(() => {
    if (!pending) router.replace("/plan");
  }, [pending, router]);

  useEffect(() => {
    if (query.data) router.replace(`/results/${query.data.id}`);
  }, [query.data, router]);

  if (query.isError) {
    const err = query.error;
    const message =
      err instanceof ApiClientError ? err.message : "Something went wrong. Please try again.";
    return (
      <Card className="mx-auto max-w-content" role="alert">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle aria-hidden className="size-5 text-destructive" />
            <h1>We couldn&apos;t build your plan</h1>
          </CardTitle>
          <CardDescription>{message}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button onClick={() => query.refetch()}>Try again</Button>
          <Button asChild variant="outline">
            <Link href="/plan">Change my answers</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return <ResultsSkeleton label="Finding the best things to do..." />;
}

/** /results/[id]: a plan from this device, or else from the signed-in account. */
function StoredPlan({ planId }: { planId: string }) {
  const onDevice = usePlansStore((s) => s.plans[planId]);
  const account = useAccount();
  const userId = account.status === "signed-in" ? account.userId : null;
  const query = useQuery({
    queryKey: ["plans", userId, planId],
    queryFn: async ({ signal }) => {
      const before = usePlansStore.getState().plans[planId];
      const { plan } = await api.plans.get(planId, signal);
      // The account's copy may be newer, from another device. But a change made
      // here that isn't saved yet, or was made while this loaded, wins.
      const { plans, unsaved, loadPlan } = usePlansStore.getState();
      if (plans[planId] === before && !unsaved.includes(planId)) loadPlan(plan);
      return plan;
    },
    enabled: userId !== null,
    staleTime: 0,
    retry: false,
  });

  const plan = onDevice ?? query.data;
  if (plan) return <PlanResults plan={plan} />;
  if (account.status === "loading" || query.isLoading) {
    return <ResultsSkeleton label="Opening your plan..." />;
  }

  const missing =
    !query.isError || (query.error instanceof ApiClientError && query.error.code === "not_found");
  return (
    <Card className="mx-auto max-w-content">
      <CardHeader>
        <CardTitle>
          <h1>{missing ? "Plan not found" : "We couldn't open your plan"}</h1>
        </CardTitle>
        <CardDescription>
          {!missing
            ? "Something went wrong on our end. It's still saved."
            : account.status === "signed-out"
              ? "This plan isn't on this device. If you saved it to an account, sign in to see it."
              : "It may have been deleted, or it belongs to someone else."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-3">
        {!missing && <Button onClick={() => query.refetch()}>Try again</Button>}
        {account.status === "signed-out" && (
          <Button asChild>
            <Link href="/account">Sign in</Link>
          </Button>
        )}
        <Button
          asChild
          variant={missing && account.status !== "signed-out" ? "default" : "outline"}
        >
          <Link href="/plan">Plan my weekend</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
