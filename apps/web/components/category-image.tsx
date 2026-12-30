import type { Category, EventType } from "@fortyeight/core";
import Image from "next/image";
import { activityTiles } from "@/lib/activity-image";
import activities from "./activity-grid.png";
import grid from "./category-grid.png";

// The bundled illustration grid is four columns wide, in reading order.
// Keep both maps exhaustive when new activities or categories are introduced.
const tiles: Record<EventType | Category, number> = {
  concerts: 0,
  concert: 0,
  sports_games: 1,
  sports: 1,
  movies: 2,
  movie: 2,
  theater: 3,
  comedy_shows: 4,
  comedy: 4,
  festivals: 5,
  festival: 5,
  bars_breweries: 6,
  bar: 6,
  restaurants: 7,
  restaurant: 7,
  outdoor_activities: 8,
  outdoors: 8,
  classes_workshops: 9,
  class: 9,
  museums_tours: 10,
  attraction: 10,
  other: 11,
  market: 12,
  nightlife: 13,
};

export function CategoryImage({
  type,
}: {
  type: EventType | Category | keyof typeof activityTiles;
}) {
  const specific = Object.hasOwn(activityTiles, type);
  const sheet = specific ? activities : grid;
  const tile = specific
    ? activityTiles[type as keyof typeof activityTiles]
    : (tiles[type as EventType | Category] ?? tiles.other);
  const col = tile % 4;
  const row = Math.floor(tile / 4);
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ containerType: "size" }}
    >
      {/* Fit a square to the longer edge and inset slightly to hide tile seams. */}
      <div
        className="absolute top-1/2 left-1/2 aspect-square -translate-x-1/2 -translate-y-1/2"
        style={{ width: "max(103cqw, 103cqh)" }}
      >
        <Image
          src={sheet}
          alt=""
          loading="eager"
          draggable={false}
          className="absolute h-auto max-w-none"
          style={{ width: "400%", left: -100 * col + "%", top: -100 * row + "%" }}
          onError={(event) => {
            const image = event.currentTarget;
            if (image.getAttribute("src") === sheet.src) return;
            image.removeAttribute("srcset");
            image.src = sheet.src;
          }}
        />
      </div>
    </div>
  );
}
