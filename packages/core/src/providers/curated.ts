import { dayOfWeek, listDates, zonedTimeToUtc } from "../dates";
import type { Category } from "../schemas/enums";
import { suggestionId, type Suggestion } from "../schemas/suggestion";
import type { Provider } from "./types";

/** One place worth going any weekend. No Google data in here: we may not store it. */
export interface CuratedPlace {
  slug: string;
  name: string;
  category: Category;
  area: string;
  lat: number;
  lng: number;
  /** Rough dollars per person, [low, high]. [0, 0] is free. */
  dollars: [low: number, high: number];
  url: string;
  /** For something on only one day of the week. 0 = Sunday ... 6 = Saturday. */
  onlyOn?: number;
}

/** A place, plus the start of its day when it is only on one day of the week. */
type CuratedPick = CuratedPlace & { startsAt: string | null };

const place = (
  slug: string,
  name: string,
  category: Category,
  area: string,
  lat: number,
  lng: number,
  dollars: [number, number],
  url: string,
  onlyOn?: number,
): CuratedPlace => ({ slug, name, category, area, lat, lng, dollars, url, onlyOn });

/**
 * Starter list. Written from general knowledge, so prices are estimates and
 * locations are close, not exact. Add your own picks and drop ones you don't
 * rate: this list is what makes FortyEight ours.
 */
export const CURATED_PLACES: readonly CuratedPlace[] = [
  // Outdoors
  place(
    "wissahickon",
    "Hike Forbidden Drive in the Wissahickon",
    "outdoors",
    "Northwest Philadelphia",
    40.0567,
    -75.2177,
    [0, 0],
    "https://fow.org/",
  ),
  place(
    "schuylkill-river-trail",
    "Walk or bike the Schuylkill River Trail",
    "outdoors",
    "Center City",
    39.9546,
    -75.1803,
    [0, 0],
    "https://www.schuylkillbanks.org/",
  ),
  place(
    "valley-forge",
    "Valley Forge National Historical Park",
    "outdoors",
    "King of Prussia",
    40.1013,
    -75.4227,
    [0, 0],
    "https://www.nps.gov/vafo/index.htm",
  ),
  place(
    "john-heinz",
    "John Heinz National Wildlife Refuge",
    "outdoors",
    "Tinicum",
    39.8926,
    -75.2571,
    [0, 0],
    "https://www.fws.gov/refuge/john-heinz-tinicum",
  ),
  place(
    "morris-arboretum",
    "Morris Arboretum and Gardens",
    "outdoors",
    "Chestnut Hill",
    40.0899,
    -75.2235,
    [10, 25],
    "https://www.morrisarboretum.org/",
  ),
  place(
    "bartrams-garden",
    "Bartram's Garden",
    "outdoors",
    "Southwest Philadelphia",
    39.9327,
    -75.2124,
    [0, 0],
    "https://www.bartramsgarden.org/",
  ),
  place(
    "ridley-creek",
    "Hike Ridley Creek State Park",
    "outdoors",
    "Media",
    39.9518,
    -75.4513,
    [0, 0],
    "https://www.pa.gov/agencies/dcnr/recreation/where-to-go/state-parks/find-a-park/ridley-creek-state-park",
  ),
  // Attractions
  place(
    "art-museum",
    "Philadelphia Museum of Art",
    "attraction",
    "Fairmount",
    39.9656,
    -75.181,
    [15, 30],
    "https://www.philamuseum.org/",
  ),
  place(
    "barnes",
    "Barnes Foundation",
    "attraction",
    "Logan Square",
    39.9606,
    -75.1727,
    [15, 30],
    "https://www.barnesfoundation.org/",
  ),
  place(
    "magic-gardens",
    "Philadelphia's Magic Gardens",
    "attraction",
    "South Street",
    39.9426,
    -75.1593,
    [10, 20],
    "https://www.phillymagicgardens.org/",
  ),
  place(
    "eastern-state",
    "Eastern State Penitentiary",
    "attraction",
    "Fairmount",
    39.9683,
    -75.1727,
    [15, 30],
    "https://www.easternstate.org/",
  ),
  place(
    "franklin-institute",
    "The Franklin Institute",
    "attraction",
    "Logan Square",
    39.9582,
    -75.1731,
    [20, 35],
    "https://www.fi.edu/",
  ),
  place(
    "mutter",
    "Mütter Museum",
    "attraction",
    "Rittenhouse",
    39.9532,
    -75.1766,
    [15, 25],
    "https://muttermuseum.org/",
  ),
  // Markets
  place(
    "reading-terminal",
    "Reading Terminal Market",
    "market",
    "Center City",
    39.9533,
    -75.1594,
    [10, 25],
    "https://readingterminalmarket.org/",
  ),
  place(
    "italian-market",
    "The Italian Market on 9th Street",
    "market",
    "South Philadelphia",
    39.9387,
    -75.1581,
    [5, 25],
    "https://italianmarketphilly.org/",
  ),
  place(
    "clark-park",
    "Clark Park Farmers' Market",
    "market",
    "West Philadelphia",
    39.9484,
    -75.2093,
    [0, 20],
    "https://thefoodtrust.org/",
    6,
  ),
  // Restaurants
  place(
    "johns-roast-pork",
    "John's Roast Pork",
    "restaurant",
    "South Philadelphia",
    39.9213,
    -75.1448,
    [10, 20],
    "https://www.johnsroastpork.com/",
  ),
  place(
    "dalessandros",
    "Dalessandro's Steaks",
    "restaurant",
    "Roxborough",
    40.0293,
    -75.2059,
    [10, 20],
    "https://dalessandros.com/",
  ),
  place(
    "zahav",
    "Zahav",
    "restaurant",
    "Society Hill",
    39.9462,
    -75.1453,
    [80, 130],
    "https://www.zahavrestaurant.com/",
  ),
  place(
    "dizengoff",
    "Dizengoff",
    "restaurant",
    "Rittenhouse",
    39.9515,
    -75.1709,
    [12, 25],
    "https://www.dizengoffhummus.com/",
  ),
  place(
    "el-vez",
    "El Vez",
    "restaurant",
    "Midtown Village",
    39.9499,
    -75.1617,
    [25, 50],
    "https://elvezrestaurant.com/",
  ),
  place(
    "parc",
    "Parc",
    "restaurant",
    "Rittenhouse",
    39.949,
    -75.1709,
    [35, 70],
    "https://parc-restaurant.com/",
  ),
  place(
    "south-philly-barbacoa",
    "South Philly Barbacoa",
    "restaurant",
    "South Philadelphia",
    39.9366,
    -75.158,
    [12, 25],
    "https://www.southphillybarbacoa.com/",
  ),
  // Bars
  place(
    "mcgillins",
    "McGillin's Olde Ale House",
    "bar",
    "Midtown Village",
    39.9503,
    -75.1626,
    [10, 30],
    "https://mcgillins.com/",
  ),
  place(
    "yards",
    "Yards Brewing Company",
    "bar",
    "Northern Liberties",
    39.9622,
    -75.1477,
    [10, 30],
    "https://yardsbrewing.com/",
  ),
  place(
    "evil-genius",
    "Evil Genius Beer Company",
    "bar",
    "Fishtown",
    39.9781,
    -75.1282,
    [10, 30],
    "https://evilgeniusbeer.com/",
  ),
  place(
    "human-robot",
    "Human Robot",
    "bar",
    "Kensington",
    39.9789,
    -75.1391,
    [10, 30],
    "https://www.humanrobotbeer.com/",
  ),
  place(
    "garage",
    "Garage Fishtown",
    "bar",
    "Fishtown",
    39.9716,
    -75.1335,
    [10, 25],
    "https://garagephilly.com/",
  ),
  place(
    "barcade",
    "Barcade",
    "bar",
    "Fishtown",
    39.9722,
    -75.1347,
    [10, 30],
    "https://barcade.com/",
  ),
  // Shows with their own changing calendars
  place(
    "punch-line",
    "Punch Line Philly",
    "comedy",
    "Fishtown",
    39.9666,
    -75.1345,
    [20, 45],
    "https://www.punchlinephilly.com/",
  ),
  place(
    "helium",
    "Helium Comedy Club",
    "comedy",
    "Rittenhouse",
    39.9524,
    -75.1757,
    [20, 45],
    "https://philadelphia.heliumcomedy.com/",
  ),
  place(
    "walnut-street-theatre",
    "Walnut Street Theatre",
    "theater",
    "Washington Square West",
    39.9485,
    -75.1555,
    [30, 100],
    "https://www.walnutstreettheatre.org/",
  ),
  place(
    "arden",
    "Arden Theatre Company",
    "theater",
    "Old City",
    39.9513,
    -75.1437,
    [30, 70],
    "https://ardentheatre.org/",
  ),
  place(
    "film-center",
    "Philadelphia Film Center",
    "movie",
    "Center City",
    39.9507,
    -75.1651,
    [12, 20],
    "https://filmadelphia.org/",
  ),
  place(
    "bryn-mawr-film",
    "Bryn Mawr Film Institute",
    "movie",
    "Bryn Mawr",
    40.0215,
    -75.3172,
    [10, 18],
    "https://brynmawrfilm.org/",
  ),
  // Classes
  place(
    "clay-studio",
    "The Clay Studio",
    "class",
    "South Kensington",
    39.9783,
    -75.1388,
    [40, 80],
    "https://www.theclaystudio.org/",
  ),
  place(
    "movement-callowhill",
    "Indoor climbing at Movement Callowhill",
    "class",
    "Callowhill",
    39.9606,
    -75.1539,
    [25, 45],
    "https://movementgyms.com/callowhill/",
  ),
];

const curatedCategories = new Set(CURATED_PLACES.map((p) => p.category));

/** Places that are there every weekend. No calls, no cost, no refresh. */
export const curatedPlacesProvider: Provider<CuratedPick> = {
  id: "curated",
  supports: (category) => curatedCategories.has(category),
  async search({ categories, dateRange, timezone }) {
    return CURATED_PLACES.filter((p) => categories.includes(p.category)).flatMap(
      (p): CuratedPick[] => {
        if (p.onlyOn === undefined) return [{ ...p, startsAt: null }];
        return listDates(dateRange)
          .filter((date) => dayOfWeek(date) === p.onlyOn)
          .map((date) => ({
            ...p,
            slug: `${p.slug}-${date}`,
            startsAt: zonedTimeToUtc(date, "00:00", timezone),
          }));
      },
    );
  },
  normalize(p): Suggestion {
    return {
      id: suggestionId("curated", p.slug),
      source: "curated",
      sourceId: p.slug,
      title: p.name,
      category: p.category,
      startsAt: p.startsAt,
      allDay: p.startsAt !== null,
      venueName: p.area,
      lat: p.lat,
      lng: p.lng,
      distanceMiles: null,
      priceMinCents: p.dollars[0] * 100,
      priceMaxCents: p.dollars[1] * 100,
      priceKnown: true,
      priceEstimated: p.dollars[1] > 0,
      url: p.url,
      imageUrl: null,
      fitScore: null,
      fitReason: null,
      verified: true,
    };
  },
};
