import { describe, expect, it } from "vitest";
import { haversineMiles } from "../geo";
import { SERVICE_AREA } from "../service-area";
import { findVenue } from "./venues";

describe("findVenue", () => {
  it("ignores case and punctuation", () => {
    expect(findVenue("Johnny Brenda’s")).not.toBeNull();
    expect(findVenue("CHRIS' Jazz Cafe")).not.toBeNull();
    expect(findVenue("Nowhere Hall")).toBeNull();
    expect(findVenue("constructor")).toBeNull();
  });

  it("knows which venues are out of range", () => {
    const miles = (name: string) => haversineMiles(SERVICE_AREA.location, findVenue(name)!);
    expect(miles("Union Transfer")).toBeLessThan(2);
    expect(miles("Jersey Shore Arts Center")).toBeGreaterThan(25);
  });
});
