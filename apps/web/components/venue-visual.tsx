"use client";

import { useState } from "react";
import type { Suggestion } from "@fortyeight/core";
import { CATEGORY_LOOKS } from "@/lib/activity-icons";
import { venuePhotos } from "@/lib/venue-photos";

export function VenueVisual({ item }: { item: Suggestion }) {
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const photo = venuePhotos(item)[index];
  const Icon = CATEGORY_LOOKS[item.category].icon;

  return (
    <div className="absolute inset-0 overflow-hidden bg-gradient-to-br from-teal-700 via-emerald-900 to-slate-950">
      {!loaded && (
        <div aria-hidden className="absolute inset-x-0 top-[5.75rem] grid -translate-y-1/2 place-items-center">
          <div className="grid size-20 place-items-center rounded-full border border-white/30 bg-white/10 text-white shadow-[0_0_0_32px_#ffffff0a,0_0_0_68px_#ffffff08]">
            <Icon className="size-11" strokeWidth={1.5} />
          </div>
        </div>
      )}
      {photo && (
        <>
          {/* Each venue has its own image host. Load only the active card. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={photo.url}
            src={photo.url}
            alt=""
            referrerPolicy="no-referrer"
            draggable={false}
            className={"absolute inset-0 size-full object-cover object-center motion-safe:transition-opacity " +
              (loaded ? "opacity-100" : "opacity-0")}
            onLoad={() => setLoaded(true)}
            onError={() => { setLoaded(false); setIndex(index + 1); }}
          />
          {loaded && photo.source && (
            <a href={photo.source} target="_blank" rel="noreferrer"
              className="absolute top-5 right-4 z-20 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white underline underline-offset-2">
              Photo source
            </a>
          )}
        </>
      )}
    </div>
  );
}
