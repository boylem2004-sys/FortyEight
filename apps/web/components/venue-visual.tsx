"use client";

import { useState } from "react";
import type { Suggestion } from "@fortyeight/core";
import { CategoryImage } from "./category-image";
import { activityImage } from "@/lib/activity-image";
import { venuePhotos } from "@/lib/venue-photos";

export function VenueVisual({ item }: { item: Suggestion }) {
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const photo = venuePhotos(item)[index];

  return (
    <div className="absolute inset-0 overflow-hidden bg-gradient-to-br from-teal-700 via-emerald-900 to-slate-950">
      <CategoryImage type={activityImage(item)} />
      {!loaded && (
        <span className="absolute top-5 right-4 z-20 rounded-full bg-black/65 px-3 py-1 text-xs font-semibold text-white">
          Illustration
        </span>
      )}
      {photo && (
        <>
          {/* Each venue has its own image host. Load only the active card. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={photo.url}
            src={photo.url}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            draggable={false}
            className={
              "absolute inset-0 size-full object-cover object-center motion-safe:transition-opacity " +
              (loaded ? "opacity-100" : "opacity-0")
            }
            onLoad={(event) => {
              const img = event.currentTarget;
              if (img.naturalWidth < 100 || img.naturalHeight < 80) setIndex(index + 1);
              else setLoaded(true);
            }}
            onError={() => {
              setLoaded(false);
              setIndex(index + 1);
            }}
          />
          {loaded && photo.source && (
            <a
              href={photo.source}
              target="_blank"
              rel="noreferrer"
              className="absolute top-5 right-4 z-20 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white underline underline-offset-2"
            >
              Photo source
            </a>
          )}
        </>
      )}
    </div>
  );
}
