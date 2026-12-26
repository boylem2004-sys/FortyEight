import { describe, expect, it } from "vitest";
import { preferencesSchema } from "./schemas/preferences";
import { SERVICE_AREA, withServiceArea } from "./service-area";
import { makePreferences } from "./test/factories";

describe("withServiceArea", () => {
  it("fills in the place for a draft that has none", () => {
    const { location: _location, radiusMiles: _radius, ...draft } = makePreferences();
    expect(preferencesSchema.safeParse(withServiceArea(draft)).success).toBe(true);
  });

  it("replaces a place saved earlier and keeps the other answers", () => {
    const old = makePreferences({
      location: { label: "Pittsburgh, PA", lat: null, lng: null },
      radiusMiles: 5,
      groupSize: 7,
    });
    expect(withServiceArea(old)).toEqual({ ...old, ...SERVICE_AREA });
  });
});
