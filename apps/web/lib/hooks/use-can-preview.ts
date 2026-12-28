"use client";

import { useSyncExternalStore } from "react";

/** A mouse, and the timeline beside the options (Tailwind's `lg`). */
const QUERY = "(min-width: 64rem) and (hover: hover)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/** Whether pointing at an option can show it on the timeline. Not on phones. */
export function useCanPreview(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
