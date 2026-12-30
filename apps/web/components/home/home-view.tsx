"use client";

import { ApiClientError } from "@fortyeight/api-client";
import {
  targetCategories,
  type Plan,
  type EventType,
  interestsForEventTypes,
  withServiceArea,
  SERVICE_AREA,
  todayInTimeZone,
  upcomingWeekend,
  type DateRange,
} from "@fortyeight/core";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, ChevronDown, ChevronUp } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { CategoryRound } from "@/components/category-round";
import { Weekend } from "./weekend";
import { Discover } from "@/components/discover";
import { SignInNotice } from "@/components/account/sign-in-notice";
import { PlanQuestions } from "@/components/plan/plan-questions";
import { PlanResults } from "@/components/results/plan-results";
import { ResultsSkeleton } from "@/components/results/results-skeleton";
import { Timeline } from "@/components/results/timeline";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { getBrowserTimeZone } from "@/lib/browser";
import { useAccount } from "@/lib/hooks/use-account";
import { useCanPreview } from "@/lib/hooks/use-can-preview";
import { useHydrated } from "@/lib/hooks/use-hydrated";
import { usePlanGeneration } from "@/lib/hooks/use-plan-generation";
import { useOnboardingStore } from "@/lib/stores/onboarding-store";
import { usePlansStore } from "@/lib/stores/plans-store";

/**
 * The home page: the questions, the options, and the timeline.
 *
 * It shows the last plan used that isn't over yet, or `?plan=<id>`. Plans stay
 * on the device until the person saves one to their account. The
 * questions start open when there is no plan. `?edit=1` opens them and
 * `?edit=0` hides them, so links can do it too.
 */
export function HomeView() {
  // Plans live in device storage, so the server can only send the outline.
  return useHydrated() ? <Planner /> : <div className="min-h-[70svh]" aria-busy="true" />;
}

function Planner() {
  const params = useSearchParams();
  const account = useAccount();
  const userId = account.status === "signed-in" ? account.userId : null;
  const [today] = useState(() => todayInTimeZone(new Date(), getBrowserTimeZone()));
  const [building, setBuilding] = useState(false);
  /** Making the plan failed and they went back to the answers. */
  const [retry, setRetry] = useState(false);

  const room = params.get("round");
  const discover = !!room || params.has("discover");
  const asked = params.get("plan");
  // One that isn't saved comes first. It is nowhere else, so it must stay in reach.
  const onDevice = usePlansStore((s) => {
    const current = s.order.filter((id) => (s.plans[id]?.input.dateRange.end ?? "") >= today);
    return current.find((id) => s.unsaved.includes(id)) ?? current[0] ?? null;
  });
  // Nothing here, so look for one made on another device.
  const saved = useQuery({
    queryKey: ["plans", userId],
    queryFn: ({ signal }) => api.plans.list(signal),
    enabled: userId !== null && !asked && !onDevice,
  });
  const planId =
    asked ?? onDevice ?? saved.data?.plans.find((p) => p.dateRange.end >= today)?.id ?? null;

  const edit = params.get("edit");
  const editing = edit === null ? planId === null : edit === "1";
  const setEditing = (open: boolean) => {
    const next = new URLSearchParams(params);
    if (open === (planId === null)) next.delete("edit");
    else next.set("edit", open ? "1" : "0");
    if (!next.toString()) next.set("planner", "1");
    showUrl(next);
  };
  const onSaved = () => {
    setBuilding(true);
    showUrl(planParams(asked, discover));
    window.scrollTo({ top: 0 });
  };

  if (
    !building &&
    !discover &&
    !asked &&
    edit === null &&
    !params.has("planner") &&
    !["#options", "#timeline", "#questions"].includes(window.location.hash)
  ) {
    return (
      <>
        <SignInNotice />
        <Weekend />
      </>
    );
  }

  let body: ReactNode;
  if (building) {
    body = (
      <BuildPlan
        onDone={(id) => {
          // Opened by its address? Stay on it, also when new dates gave it a new id.
          if (asked || discover) showUrl(planParams(id, discover));
          setRetry(false);
          setBuilding(false);
        }}
        onChange={() => {
          setRetry(true);
          setBuilding(false);
          const next = planParams(asked, discover);
          next.set("edit", "1");
          showUrl(next);
        }}
      />
    );
  } else if (room) {
    body = <Discover key={room} room={room} />;
  } else if (
    discover &&
    edit !== "1" &&
    (planId || (account.status !== "loading" && !saved.isLoading))
  ) {
    body = (
      <DiscoverySession
        key={JSON.stringify([asked, userId, params.get("after")])}
        initialPlan={planId}
        today={today}
        userId={userId}
        onSaved={onSaved}
      />
    );
  } else if (planId) {
    body = (
      <StoredPlan
        // A different plan is a fresh view, never leftover state from the last one.
        key={planId}
        planId={planId}
        discover={discover}
        retry={retry}
        editing={editing}
        onEdit={setEditing}
        onSaved={onSaved}
      />
    );
  } else if (account.status === "loading" || saved.isLoading) {
    body = discover ? <DiscoverLoading /> : <HomeSkeleton />;
  } else {
    body = <NewPlan today={today} editing={editing} onEdit={setEditing} onSaved={onSaved} />;
  }

  return (
    <>
      <div className="not-empty:mb-6">
        <SignInNotice />
      </div>

      {discover && !room && !planId && !building && edit === "1" && (
        <p className="mb-4 text-center font-semibold">
          Choose your dates, interests and budget to start swiping.
        </p>
      )}
      <div className="mode-page" key={discover ? "discover" : "plan"}>
        {body}
      </div>
    </>
  );
}

// Keep the starting context stable when the first timeline pick creates a device plan.
function DiscoverySession({
  initialPlan,
  userId,
  today,
  onSaved,
}: {
  initialPlan: string | null;
  userId: string | null;
  today: string;
  onSaved: () => void;
}) {
  const [id] = useState(initialPlan);
  return id ? (
    <StoredPlan
      planId={id}
      discover
      retry={false}
      editing={false}
      onEdit={() => {}}
      onSaved={onSaved}
    />
  ) : (
    <QuickDiscover today={today} userId={userId} />
  );
}

function DiscoverLoading() {
  return (
    <section className="mx-auto max-w-lg space-y-4 text-center" role="status">
      <h1 className="text-4xl font-extrabold">Discover</h1>
      <p>Shuffling things to do around Philly this weekend…</p>
      <Skeleton className="h-96 rounded-card" />
    </section>
  );
}

// Browse without creating a saved weekend or changing the planner's answers.
function QuickDiscover({
  today,
  userId,
  existing,
}: {
  today: string;
  userId: string | null;
  existing?: Plan;
}) {
  const [eventTypes, select] = useState<EventType[]>([]);
  const draft = useOnboardingStore((s) => s.draft);
  const allowed = new Set(targetCategories(eventTypes));
  const input = {
    timezone: existing?.input.timezone ?? getBrowserTimeZone(),
    dateRange: existing?.input.dateRange ?? upcomingWeekend(today),
    preferences: withServiceArea({
      ...(existing?.input.preferences ?? draft),
      eventTypes,
      interests: interestsForEventTypes(eventTypes),
    }),
  };
  const query = useQuery({
    enabled: eventTypes.length > 0,
    queryKey: ["discover", userId, input],
    queryFn: async () => (await api.plans.create(input)).plan,
    staleTime: 30 * 60 * 1000,
    retry: false,
  });
  if (!eventTypes.length) return <CategoryRound onFinish={select} />;
  if (query.data) {
    const items = query.data.items.filter((item) => allowed.has(item.category));
    return (
      <Discover
        key={query.data.id}
        plan={{ ...query.data, items }}
        existing={existing}
        restart={() => select([])}
      />
    );
  }
  if (!query.isError) return <DiscoverLoading />;
  return (
    <section className="mx-auto max-w-lg space-y-4 text-center">
      <h1 className="text-4xl font-extrabold">Discover</h1>
      <p role="alert">
        {query.error instanceof ApiClientError ? query.error.message : "Couldn’t load activities."}
      </p>
      <Button variant="outline" onClick={() => select([])}>
        Change categories
      </Button>
      <Button onClick={() => query.refetch()}>Try again</Button>
      <Button asChild variant="outline">
        <Link href="/?discover=1&edit=1">Choose dates and interests</Link>
      </Button>
    </section>
  );
}

function planParams(id: string | null, discover = false) {
  const params = new URLSearchParams();
  if (id) params.set("plan", id);
  if (discover) params.set("discover", "1");
  else if (!id) params.set("planner", "1");
  return params;
}

/** Changes the address without loading anything. `useSearchParams` follows along. */
function showUrl(params: URLSearchParams) {
  const query = params.toString();
  window.history.replaceState(null, "", query ? `/?${query}` : "/");
}

function Intro() {
  return (
    <header className="flex flex-col gap-3">
      <h1 className="text-5xl leading-[0.92] font-extrabold tracking-tight text-balance sm:text-7xl">
        Plan your Philly weekend
      </h1>
      <p className="text-lg leading-snug text-pretty">
        Real events and places within {SERVICE_AREA.radiusMiles} miles, matched to your group and
        your budget. Free, no account needed.
      </p>
    </header>
  );
}

function HomeSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <Intro />
      <Skeleton className="h-96 w-full rounded-card" />
    </div>
  );
}

/** Before there is a plan: the questions, over an empty weekend. */
function NewPlan({
  today,
  editing,
  onEdit,
  onSaved,
}: {
  today: string;
  editing: boolean;
  onEdit: (open: boolean) => void;
  onSaved: () => void;
}) {
  const canPreview = useCanPreview();
  const draft = useOnboardingStore((s) => s.draft);
  const dateRange: DateRange = upcomingWeekend(today);
  return (
    <div className="flex animate-rise-in flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Intro />
        <Button
          variant="secondary"
          aria-expanded={editing}
          aria-controls="questions"
          onClick={() => onEdit(!editing)}
        >
          {editing ? <ChevronUp aria-hidden /> : <ChevronDown aria-hidden />}
          {editing ? "Hide questions" : "Show questions"}
        </Button>
      </div>
      <div
        id="questions"
        inert={!editing}
        aria-hidden={!editing}
        className="answer-fold scroll-mt-20"
      >
        <div>
          {/* The key starts it over when answers arrive from the account. */}
          <PlanQuestions key={JSON.stringify(draft)} onSaved={onSaved} />
        </div>
      </div>
      <section
        id="timeline"
        aria-labelledby="timeline-title"
        className="flex scroll-mt-20 flex-col gap-3 glass glass-panel rounded-card p-4 text-panel-foreground lg:p-5"
      >
        <h2 id="timeline-title" className="text-2xl leading-none font-extrabold">
          Your timeline
        </h2>
        <Timeline
          plan={{
            input: { dateRange, timezone: getBrowserTimeZone() },
            items: [],
            timeline: [],
          }}
          onPick={() => {}}
          canPreview={canPreview}
        />
      </section>
    </div>
  );
}

/** Makes the plan that was just asked for. */
function BuildPlan({
  onDone,
  onChange,
}: {
  onDone: (planId: string) => void;
  onChange: () => void;
}) {
  const pending = usePlansStore((s) => s.pending);
  const query = usePlanGeneration(pending);
  const doneId = query.data?.id;

  useEffect(() => {
    if (doneId) onDone(doneId);
  });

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
          <Button variant="outline" onClick={onChange}>
            Change my answers
          </Button>
        </CardContent>
      </Card>
    );
  }

  return <ResultsSkeleton label="Finding the best things to do..." />;
}

/** A plan from this device, or else from the signed-in account. */
function StoredPlan({
  discover,
  planId,
  retry,
  editing,
  onEdit,
  onSaved,
}: {
  discover: boolean;
  planId: string;
  retry: boolean;
  editing: boolean;
  onEdit: (open: boolean) => void;
  onSaved: () => void;
}) {
  const onDevice = usePlansStore((s) => s.plans[planId]);
  const hasChanges = usePlansStore((s) => s.unsaved.includes(planId));
  const account = useAccount();
  const userId = account.status === "signed-in" ? account.userId : null;
  const query = useQuery({
    queryKey: ["plans", userId, planId],
    queryFn: async ({ signal }) => {
      const before = usePlansStore.getState().plans[planId];
      const { plan } = await api.plans.get(planId, signal).catch((error: unknown) => {
        // Deleted on another device, so the copy here is the only one left.
        const gone = error instanceof ApiClientError && error.code === "not_found";
        if (gone && before) usePlansStore.getState().markUnsaved(planId);
        throw error;
      });
      // The account's copy may be newer, from another device. But a change made
      // here that isn't saved yet, or was made while this loaded, wins.
      const { plans, unsaved, loadPlan } = usePlansStore.getState();
      if (plans[planId] === before && !unsaved.includes(planId)) loadPlan(plan);
      return plan;
    },
    enabled: userId !== null && !hasChanges,
    staleTime: 0,
    retry: false,
  });

  const plan = onDevice ?? query.data;
  if (plan && discover && !editing) {
    return <QuickDiscover today={plan.input.dateRange.start} userId={userId} existing={plan} />;
  }
  if (plan) {
    return (
      <PlanResults
        plan={plan}
        editing={editing}
        onEdit={onEdit}
        questions={
          <div
            id="questions"
            inert={!editing}
            aria-hidden={!editing}
            className="answer-fold scroll-mt-20"
          >
            <div>
              <PlanQuestions plan={plan} retry={retry} onSaved={onSaved} />
            </div>
          </div>
        }
      />
    );
  }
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
          <Link href="/?planner=1">Plan my weekend</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
