import type { LatLng } from "../geo";

/**
 * Where venues are, for calendars that give a name and nothing else. Close
 * enough for "4 mi away". Venues not listed still show, just with no distance.
 */
const VENUES: Record<string, readonly [lat: number, lng: number]> = {
  "118 north": [40.0445, -75.3877],
  // Inside Parx Casino in Bensalem, like Liberty Bell Gastropub.
  "360": [40.1187, -74.9516],
  "ardmore music hall": [40.0079, -75.2857],
  "arden gild hall": [39.8093, -75.4867],
  "cellar dog": [39.9489, -75.1622],
  "cherry street pier": [39.9536, -75.1395],
  "chris jazz cafe": [39.9507, -75.1662],
  "city winery": [39.9521, -75.1589],
  "dawson street pub": [40.0214, -75.2116],
  "franklin music hall": [39.9604, -75.1497],
  "jersey shore arts center": [40.2137, -74.0127],
  "johnny brendas": [39.9727, -75.1343],
  "keswick theatre": [40.1035, -75.1527],
  "kung fu necktie": [39.9776, -75.1322],
  "liberty bell gastropub": [40.1187, -74.9516],
  "marian anderson hall": [39.9469, -75.1651],
  milkboy: [39.9499, -75.1587],
  "new hope winery": [40.3563, -74.9859],
  "newtown theatre": [40.2293, -74.9364],
  "nikki lopez": [39.9417, -75.1497],
  ortliebs: [39.9645, -75.1404],
  "perelman theatre": [39.9469, -75.1651],
  philamoca: [39.9618, -75.1575],
  "sellersville theater": [40.3543, -75.3085],
  "south jazz club": [39.9636, -75.1618],
  "the kelly center": [39.979, -75.309],
  "the met philadelphia": [39.9698, -75.1602],
  "the mill at rockdale": [39.8913, -75.4349],
  "the fillmore philadelphia": [39.9655, -75.1349],
  "theatre of living arts": [39.9415, -75.1488],
  time: [39.9499, -75.1613],
  "underground arts": [39.9601, -75.1582],
  "union transfer": [39.9614, -75.1553],
  "world cafe live": [39.9522, -75.185],
  "xfinity mobile arena": [39.9012, -75.172],
};

/** Case, punctuation, and curly quotes don't matter. */
export function findVenue(name: string): LatLng | null {
  const key = name
    .toLowerCase()
    .replace(/['’.,]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const spot = Object.hasOwn(VENUES, key) ? VENUES[key] : undefined;
  return spot ? { lat: spot[0], lng: spot[1] } : null;
}
