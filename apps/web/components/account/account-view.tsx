"use client";

import {
  budgetLabel,
  EVENT_TYPE_LABELS,
  firstIncompleteStep,
  formatDateRange,
  type PlanSummary,
} from "@fortyeight/core";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  ChevronRight,
  MonitorSmartphone,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { FieldError } from "@/components/onboarding/field-error";
import { StepSkeleton } from "@/components/onboarding/step-skeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import { IconTile } from "@/components/ui/icon-tile";
import { Skeleton } from "@/components/ui/skeleton";
import { clearDevice, signOut } from "@/lib/account";
import { api } from "@/lib/api";
import { useAccount } from "@/lib/hooks/use-account";
import { useHydrated } from "@/lib/hooks/use-hydrated";
import { useOnboardingStore } from "@/lib/stores/onboarding-store";
import { usePlansStore } from "@/lib/stores/plans-store";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import { AuthForm, type AuthMode } from "./auth-form";

export function AccountView() {
  const hydrated = useHydrated();
  const account = useAccount();
  if (!hydrated || account.status === "loading") return <StepSkeleton />;
  if (account.status === "signed-in") {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        <header className="flex flex-col gap-1 lg:col-span-2">
          <h1 className="text-4xl leading-none font-extrabold">
            {account.name ? `Hi, ${account.name}` : "Your account"}
          </h1>
          <p className="[overflow-wrap:anywhere] text-muted-foreground">{account.email}</p>
        </header>
        <SavedPlans userId={account.userId} />
        <Answers />
        <LeaveButtons />
      </div>
    );
  }
  return <SignedOut />;
}

const PERKS = [
  {
    icon: MonitorSmartphone,
    title: "Open it anywhere",
    body: "Start on your phone, finish on a computer.",
  },
  {
    icon: SlidersHorizontal,
    title: "Skip the questions",
    body: "We remember what your group likes to do.",
  },
] as const;

/** The menu links to either form, so the address picks which one is open. */
function SignedOut() {
  const startMode = useSearchParams().get("new") === "1" ? "sign-up" : "sign-in";
  return <AuthPage key={startMode} startMode={startMode} />;
}

function AuthPage({ startMode }: { startMode: AuthMode }) {
  const [mode, setMode] = useState<AuthMode>(startMode);
  return (
    <div className="mx-auto flex max-w-content flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl leading-none font-extrabold">
          {mode === "sign-in" ? "Sign in" : "Create an account"}
        </h1>
        <p className="text-muted-foreground">
          Your plans and answers, on any device. You can plan without an account too.
        </p>
      </header>
      <Card>
        <CardContent>
          <AuthForm mode={mode} onModeChange={setMode} />
        </CardContent>
      </Card>
      <ul className="grid gap-3 sm:grid-cols-2">
        {PERKS.map(({ icon, title, body }) => (
          <li key={title} className="flex gap-3 glass rounded-2xl p-4 text-sm">
            <IconTile icon={icon} className="bg-secondary text-secondary-foreground" />
            <div>
              <p className="font-bold">{title}</p>
              <p className="text-muted-foreground">{body}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SavedPlans({ userId }: { userId: string }) {
  const query = useQuery({
    queryKey: ["plans", userId],
    queryFn: ({ signal }) => api.plans.list(signal),
  });
  const plans = query.data?.plans;

  return (
    <Card id="plans" className="scroll-mt-20">
      <CardHeader>
        <CardTitle>
          <h2>Your plans</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {query.isPending && <Skeleton className="h-16 w-full" />}
        {query.isError && (
          <div className="flex flex-col items-start gap-3">
            <p role="alert" className="text-sm text-destructive">
              We couldn&apos;t load your plans.
            </p>
            <Button variant="secondary" onClick={() => query.refetch()}>
              Try again
            </Button>
          </div>
        )}
        {plans?.length === 0 && (
          <Empty
            icon={CalendarDays}
            title="No plans yet."
            description="Save one from your timeline and it shows up here."
          >
            <Button asChild>
              <Link href="/?planner=1">Plan my weekend</Link>
            </Button>
          </Empty>
        )}
        {plans && plans.length > 0 && (
          <ul className="flex flex-col divide-y divide-border">
            {plans.map((plan) => (
              <PlanRow key={plan.id} plan={plan} userId={userId} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function PlanRow({ plan, userId }: { plan: PlanSummary; userId: string }) {
  const queryClient = useQueryClient();
  const dates = formatDateRange(plan.dateRange);
  const remove = useMutation({
    mutationFn: () => api.plans.remove(plan.id),
    onSuccess: () => {
      usePlansStore.getState().removePlan(plan.id);
      return queryClient.invalidateQueries({ queryKey: ["plans", userId] });
    },
  });

  return (
    <li className="py-3 first:pt-0 last:pb-0">
      <div className="flex items-center gap-2">
        <Link href={`/?plan=${plan.id}`} className="group min-w-0 flex-1 rounded-2xl">
          <span className="flex items-center gap-1 font-semibold group-hover:underline">
            {dates}
            <ChevronRight aria-hidden className="size-4 text-muted-foreground" />
          </span>
          <span className="block truncate text-sm text-muted-foreground">
            {plan.picks.length > 0 ? plan.picks.join(", ") : "Nothing added yet"}
          </span>
        </Link>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Delete the plan for ${dates}`}
          disabled={remove.isPending}
          onClick={() => remove.mutate()}
        >
          <Trash2 aria-hidden />
        </Button>
      </div>
      {remove.isError && (
        <p role="alert" className="text-sm text-destructive">
          We couldn&apos;t delete that plan. Try again.
        </p>
      )}
    </li>
  );
}

function Answers() {
  const draft = useOnboardingStore((s) => s.draft);
  const answered = firstIncompleteStep(draft) === null;
  return (
    <Card id="answers" className="scroll-mt-20">
      <CardHeader>
        <CardTitle>
          <h2>Your answers</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-4">
        {answered ? (
          <dl className="flex flex-col gap-3 text-sm">
            <Answer label="Things to do">
              {draft.eventTypes.map((t) => EVENT_TYPE_LABELS[t]).join(", ")}
            </Answer>
            {draft.interestsFreeform && (
              <Answer label="Anything else">{draft.interestsFreeform}</Answer>
            )}
            <Answer label="Group">
              {draft.groupSize === 1 ? "Just you" : `${draft.groupSize} people`}
            </Answer>
            <Answer label="Budget per person">{budgetLabel(draft.budget)}</Answer>
          </dl>
        ) : (
          <p className="text-muted-foreground">You haven&apos;t answered the questions yet.</p>
        )}
        <Button asChild variant="secondary">
          <Link href="/?edit=1">{answered ? "Change my answers" : "Answer the questions"}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

function Answer({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="[overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

function LeaveButtons() {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const losesPlan = usePlansStore((s) => s.unsaved.some((id) => s.plans[id]?.timeline.length));

  const leave = useMutation({
    mutationFn: async () => {
      if (!(await signOut())) throw new Error("Sign out failed");
    },
    onSuccess: () => router.push("/"),
  });

  const deleteAccount = useMutation({
    mutationFn: async () => {
      await api.account.remove();
      // The account is gone, so this only needs to forget the sign-in here.
      await getSupabaseBrowserClient()?.auth.signOut({ scope: "local" });
      clearDevice();
    },
    onSuccess: () => router.push("/"),
  });
  const busy = leave.isPending || deleteAccount.isPending;

  return (
    <div id="settings" className="flex scroll-mt-20 flex-col items-start gap-3">
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" disabled={busy} onClick={() => leave.mutate()}>
          {leave.isPending ? "Signing out..." : "Sign out"}
        </Button>
        {!confirming && (
          <Button variant="ghost" disabled={busy} onClick={() => setConfirming(true)}>
            Delete account
          </Button>
        )}
      </div>
      {losesPlan && (
        <p className="text-sm text-muted-foreground">
          Your timeline has changes that aren&apos;t saved. Signing out removes them.{" "}
          <Link
            href="/?planner=1"
            className="font-semibold text-link underline-offset-4 hover:underline"
          >
            Go to it
          </Link>
        </p>
      )}
      <FieldError
        id="sign-out-error"
        message={leave.isError ? "We couldn't sign you out. Try again." : undefined}
      />

      {confirming && (
        <Card className="w-full" role="group" aria-labelledby="delete-account-title">
          <CardContent className="flex flex-col gap-4">
            <h2 id="delete-account-title" className="text-xl font-semibold">
              Delete your account?
            </h2>
            <p className="text-sm text-muted-foreground">
              This deletes your account, answers, and plans for good. We can&apos;t bring them back.
            </p>
            <FieldError
              id="delete-account-error"
              message={
                deleteAccount.isError ? "We couldn't delete your account. Try again." : undefined
              }
            />
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" disabled={busy} onClick={() => setConfirming(false)}>
                Keep it
              </Button>
              <Button variant="destructive" disabled={busy} onClick={() => deleteAccount.mutate()}>
                {deleteAccount.isPending ? "Deleting..." : "Yes, delete it"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
