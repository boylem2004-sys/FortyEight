"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import type { Suggestion } from "@fortyeight/core";
import { CATEGORY_LOOKS } from "@/lib/activity-icons";

// Center a street map on the supplied venue coordinates using Web Mercator.
// Only request tiles for the active card. The browser handles normal HTTP caching.
export function venueTiles(lat: number, lng: number) {
  const zoom = 15;
  const scale = 2 ** zoom;
  const x = ((lng + 180) / 360) * scale;
  const y = ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * scale;
  const tiles: { url: string; left: number; top: number }[] = [];
  for (let row = Math.floor(y) - 1; row <= Math.floor(y) + 1; row++) {
    for (let col = Math.floor(x) - 1; col <= Math.floor(x) + 1; col++) {
      tiles.push({
        url: "https://tile.openstreetmap.org/" + zoom + "/" + ((col + scale) % scale) + "/" + row + ".png",
        left: Math.round((col - x) * 256),
        top: Math.round((row - y) * 256),
      });
    }
  }
  return tiles;
}

export function VenueVisual({ item }: { item: Suggestion }) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const [mapFailed, setMapFailed] = useState(false);
  const Icon = CATEGORY_LOOKS[item.category].icon;
  const photo = item.imageUrl?.startsWith("https://") && !photoFailed;
  const lat = item.lat;
  const lng = item.lng;
  const mapped = lat !== null && lng !== null && Math.abs(lat) < 85 && !mapFailed;

  return (
    <div className="absolute inset-0 overflow-hidden bg-gradient-to-br from-teal-700 via-emerald-900 to-slate-950">
      <div aria-hidden className="absolute inset-x-0 top-[5.75rem] grid -translate-y-1/2 place-items-center">
        <div className="grid size-20 place-items-center rounded-full border border-white/30 bg-white/10 text-white shadow-[0_0_0_32px_#ffffff0a,0_0_0_68px_#ffffff08]">
          <Icon className="size-11" strokeWidth={1.5} />
        </div>
      </div>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.imageUrl!}
          alt=""
          referrerPolicy="no-referrer"
          draggable={false}
          className="absolute inset-0 size-full object-cover"
          onError={() => setPhotoFailed(true)}
        />
      ) : mapped ? (
        <>
          <div role="img" aria-label={"Map of " + (item.venueName || item.title)}
            className="absolute inset-0 max-h-[386px] overflow-hidden bg-stone-200">
            {venueTiles(lat, lng).map(tile => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={tile.url} alt="" src={tile.url} draggable={false}
                className="absolute max-w-none"
                style={{ left: "calc(50% + " + tile.left + "px)", top: "calc(34% + " + tile.top + "px)",
                  width: 256, height: 256 }}
                onError={() => setMapFailed(true)} />
            ))}
            <MapPin aria-hidden fill="#065f46" strokeWidth={1.5}
              className="absolute top-[34%] left-1/2 size-11 -translate-x-1/2 -translate-y-full text-white drop-shadow-lg" />
          </div>
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer"
            className="absolute top-5 right-2 z-20 rounded bg-white/95 px-1.5 py-1 text-[11px] font-semibold text-black underline">
            © OpenStreetMap contributors
          </a>
        </>
      ) : null}
    </div>
  );
}
