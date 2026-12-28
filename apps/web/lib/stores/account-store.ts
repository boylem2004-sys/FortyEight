"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface AccountState {
  /** Account the answers and plans on this device belong to. null = made while signed out. */
  ownerId: string | null;
  /** True once the person said "not now" to saving their answers. */
  nudgeDismissed: boolean;
  setOwner: (ownerId: string) => void;
  dismissNudge: () => void;
  reset: () => void;
}

/** Small account facts kept on this device. The sign-in itself lives in a cookie. */
export const useAccountStore = create<AccountState>()(
  persist(
    (set) => ({
      ownerId: null,
      nudgeDismissed: false,
      setOwner: (ownerId) => set({ ownerId }),
      dismissNudge: () => set({ nudgeDismissed: true }),
      reset: () => set({ ownerId: null, nudgeDismissed: false }),
    }),
    {
      name: "fortyeight:account",
      version: 2,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ ownerId: s.ownerId, nudgeDismissed: s.nudgeDismissed }),
      migrate: (stored) => ({
        ownerId: null,
        nudgeDismissed: (stored as { nudgeDismissed?: boolean }).nudgeDismissed ?? false,
      }),
    },
  ),
);
