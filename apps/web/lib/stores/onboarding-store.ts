"use client";

import {
  budgetFromPreset,
  DEFAULT_BUDGET_PRESET_ID,
  type Budget,
  type EventType,
  type Interest,
} from "@fortyeight/core";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/** Onboarding answers so far. `withServiceArea` adds the place to make `Preferences`. */
export interface PreferencesDraft {
  interests: Interest[];
  interestsFreeform: string;
  eventTypes: EventType[];
  groupSize: number;
  budget: Budget;
}

export const INITIAL_DRAFT: PreferencesDraft = {
  interests: [],
  interestsFreeform: "",
  eventTypes: [],
  groupSize: 4,
  budget: budgetFromPreset(DEFAULT_BUDGET_PRESET_ID),
};

interface OnboardingState {
  draft: PreferencesDraft;
  /** True when answers changed here and are not in the person's account yet. */
  unsaved: boolean;
  update: (patch: Partial<PreferencesDraft>) => void;
  /** Puts in answers that came from the account. */
  load: (draft: PreferencesDraft) => void;
  markSaved: () => void;
  reset: () => void;
}

/**
 * Onboarding wizard state, saved on this device so anonymous users keep their
 * answers. When signed in, `syncAccount` keeps them in the account too.
 */
export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      draft: INITIAL_DRAFT,
      unsaved: false,
      update: (patch) => set((s) => ({ draft: { ...s.draft, ...patch }, unsaved: true })),
      load: ({ interests, interestsFreeform, eventTypes, groupSize, budget }) =>
        set({
          draft: { interests, interestsFreeform, eventTypes, groupSize, budget },
          unsaved: false,
        }),
      markSaved: () => set({ unsaved: false }),
      reset: () => set({ draft: INITIAL_DRAFT, unsaved: false }),
    }),
    {
      name: "fortyeight:onboarding",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ draft: s.draft, unsaved: s.unsaved }),
    },
  ),
);
