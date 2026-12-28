"use client";

import {
  EVENT_TYPE_LABELS,
  EVENT_TYPES,
  interestsForEventTypes,
  type EventType,
} from "@fortyeight/core";
import Link from "next/link";
import { EVENT_TYPE_ICONS } from "@/lib/activity-icons";
import { hrefForStep } from "@/lib/onboarding";
import { useOnboardingStore } from "@/lib/stores/onboarding-store";

/** Every kind of thing to do. Tapping one starts the questions with it already picked. */
export function MoodPicker() {
  function pick(type: EventType) {
    const { draft, update } = useOnboardingStore.getState();
    if (draft.eventTypes.includes(type)) return;
    const eventTypes = [...draft.eventTypes, type];
    update({ eventTypes, interests: interestsForEventTypes(eventTypes) });
  }

  return (
    <section aria-labelledby="mood-title">
      <h2 id="mood-title" className="text-3xl leading-none font-extrabold text-balance sm:text-5xl">
        What are you in the mood for?
      </h2>
      <p className="mt-2 text-muted-foreground sm:text-lg">Tap one to start with it.</p>
      <ul className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
        {EVENT_TYPES.map((type) => {
          const Icon = EVENT_TYPE_ICONS[type];
          return (
            <li key={type} className="last:col-span-2">
              <Link
                href={hrefForStep("activities")}
                onClick={() => pick(type)}
                className="group flex h-full items-center gap-3 glass glass-hover rounded-2xl p-3 text-sm leading-tight font-semibold sm:flex-col sm:items-start sm:gap-8 sm:p-4 sm:text-base"
              >
                <span
                  aria-hidden
                  className="grid size-10 shrink-0 place-items-center rounded-md bg-secondary text-secondary-foreground transition-colors duration-300 group-hover:bg-foreground group-hover:text-background"
                >
                  <Icon className="size-5" />
                </span>
                {EVENT_TYPE_LABELS[type]}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
