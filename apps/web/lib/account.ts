"use client";

import { accountSyncStep, preferencesSchema, withServiceArea } from "@fortyeight/core";
import { api } from "@/lib/api";
import { useAccountStore } from "@/lib/stores/account-store";
import { useOnboardingStore } from "@/lib/stores/onboarding-store";
import { usePlansStore } from "@/lib/stores/plans-store";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";

/** Removes everything about the last person from this device. */
export function clearDevice() {
  useOnboardingStore.getState().reset();
  usePlansStore.getState().reset();
  useAccountStore.getState().reset();
}

/** Account whose answers were loaded since this page opened, so we load them once. */
let loadedFor: string | null = null;

async function saveAnswers() {
  const { draft } = useOnboardingStore.getState();
  const local = preferencesSchema.safeParse(withServiceArea(draft));
  // Half-finished answers wait until the questions are done.
  if (!local.success) return;
  await api.preferences.put(local.data);
  // Changed again while saving? Then it is still unsaved, and the next run gets it.
  if (useOnboardingStore.getState().draft === draft) useOnboardingStore.getState().markSaved();
}

async function loadAnswers(userId: string) {
  if (loadedFor === userId) return;
  const { preferences } = await api.preferences.get();
  // The person changed an answer, or left, while this loaded. Theirs wins.
  if (useOnboardingStore.getState().unsaved) return;
  if (useAccountStore.getState().ownerId !== userId) return;
  if (preferences) useOnboardingStore.getState().load(preferences);
  else await saveAnswers();
  loadedFor = userId;
}

async function syncOnce() {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;
  const { data, error } = await supabase.auth.getSession();
  // Offline, for example. We can't tell who this is, so touch nothing.
  if (error) return;
  const userId = data.session?.user.id ?? null;

  const step = accountSyncStep({
    userId,
    ownerId: useAccountStore.getState().ownerId,
    unsavedAnswers: useOnboardingStore.getState().unsaved,
  });
  if (step === "clear" || step === "switch") clearDevice();
  if (userId === null) {
    loadedFor = null;
    return;
  }
  if (step === "adopt" || step === "switch") {
    loadedFor = null;
    useAccountStore.getState().setOwner(userId);
    // So the account's saved answers win. With none saved, these are kept.
    useOnboardingStore.getState().markSaved();
  }

  if (step === "push") await saveAnswers();
  else await loadAnswers(userId);
}

let running: Promise<void> | null = null;
let again = false;

/**
 * Makes the answers here and in the signed-in account agree, and clears the
 * device when they belong to someone else. Plans are only saved by hand. Safe to call any time:
 * calls while one is running share it, and it goes around once more for them.
 * Rejects when the server can't be reached. Nothing is lost, it stays "unsaved".
 */
export function syncAccount(): Promise<void> {
  if (running) {
    again = true;
    return running;
  }
  running = (async () => {
    try {
      do {
        again = false;
        await syncOnce();
      } while (again);
    } finally {
      running = null;
    }
  })();
  return running;
}

/** Saves one plan to the signed-in account. Only runs when the person asks for it. */
export async function savePlanToAccount(id: string): Promise<void> {
  // First, so a plan made by someone else can't end up in this account.
  await syncAccount();
  const plan = usePlansStore.getState().plans[id];
  if (useAccountStore.getState().ownerId === null) throw new Error("Not signed in");
  if (!plan) throw new Error("The plan is gone");
  await api.plans.save(plan);
  // Changed again while saving? Then it is still unsaved.
  if (usePlansStore.getState().plans[id] === plan) usePlansStore.getState().markSaved(id);
}

/** Signs out on this device only, and clears it. Returns false if it didn't work. */
export async function signOut(): Promise<boolean> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return false;
  // Last chance to save what isn't in the account yet.
  await syncAccount().catch((error: unknown) => console.error("Last save failed", error));
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) return false;
  clearDevice();
  return true;
}
