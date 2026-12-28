"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { syncAccount } from "@/lib/account";
import { useHydrated } from "@/lib/hooks/use-hydrated";
import { useAccountStore } from "@/lib/stores/account-store";
import { useOnboardingStore } from "@/lib/stores/onboarding-store";
import { usePlansStore } from "@/lib/stores/plans-store";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";

/**
 * Keeps answers and plans in the signed-in person's account, and clears the
 * device when they leave. Renders nothing. The work is in `lib/account.ts`.
 */
export function AccountSync() {
  const hydrated = useHydrated();
  const queryClient = useQueryClient();
  const draft = useOnboardingStore((s) => s.draft);
  const unsavedPlans = usePlansStore((s) => s.unsaved);

  // Runs on load and after changes. The wait turns a burst of edits into one save.
  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(() => {
      // Not worth interrupting anyone. It stays on this device and is tried again.
      syncAccount().catch((error: unknown) => console.error("Saving to the account failed", error));
    }, 800);
    return () => window.clearTimeout(timer);
  }, [hydrated, draft, unsavedPlans]);

  // Runs right away when someone signs in or out, in this tab or another.
  useEffect(() => {
    if (!hydrated) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT") return;
      // Supabase can't be called from inside this callback, so step out of it first.
      window.setTimeout(() => {
        syncAccount().catch((error: unknown) => console.error("Account sync failed", error));
      }, 0);
    });
    return () => data.subscription.unsubscribe();
  }, [hydrated]);

  // The list of saved plans is out of date once one more is saved.
  useEffect(
    () =>
      usePlansStore.subscribe((now, before) => {
        if (now.unsaved.length < before.unsaved.length) {
          const { ownerId } = useAccountStore.getState();
          void queryClient.invalidateQueries({ queryKey: ["plans", ownerId], exact: true });
        }
      }),
    [queryClient],
  );

  // Nothing fetched for one person may be shown to the next.
  useEffect(
    () =>
      useAccountStore.subscribe((now, before) => {
        if (before.ownerId !== null && now.ownerId !== before.ownerId) {
          queryClient.removeQueries({ queryKey: ["plans"] });
        }
      }),
    [queryClient],
  );

  return null;
}
