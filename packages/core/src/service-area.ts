import type { Location } from "./schemas/preferences";
import type { RadiusMiles } from "./schemas/enums";

/** The one area we cover for now. Every plan is built around this point. */
export const SERVICE_AREA = {
  location: { label: "Philadelphia, PA", lat: 39.9526, lng: -75.1652 },
  radiusMiles: 25,
} as const satisfies { location: Location; radiusMiles: RadiusMiles };

/**
 * Puts a draft in the service area. Replaces any place saved back when people
 * could type their own city.
 */
export function withServiceArea<T extends object>(
  draft: T,
): Omit<T, "location" | "radiusMiles"> & { location: Location; radiusMiles: RadiusMiles } {
  return {
    ...draft,
    location: { ...SERVICE_AREA.location },
    radiusMiles: SERVICE_AREA.radiusMiles,
  };
}
