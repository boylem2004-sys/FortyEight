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
  update: (patch: Partial<PreferencesDraft>) => void;
  reset: () => void;
}

/**
 * Onboarding wizard state, saved on this device so anonymous users keep their
 * answers. Signed-in users also sync to /api/v1/preferences (Phase 1).
 */
export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      draft: INITIAL_DRAFT,
      update: (patch) => set((s) => ({ draft: { ...s.draft, ...patch } })),
      reset: () => set({ draft: INITIAL_DRAFT }),
    }),
    {
      name: "fortyeight:onboarding",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ draft: s.draft }),
    },
  ),
);
