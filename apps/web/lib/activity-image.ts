import type { Category, Suggestion } from "@fortyeight/core";

// In reading order in activity-grid.png.
export const activityTiles = {
  climbing: 0,
  yoga: 1,
  cooking: 2,
  painting: 3,
  basketball: 4,
  hockey: 5,
  football: 6,
  soccer: 7,
  cheesesteak: 8,
  tacos: 9,
  arcade: 10,
  jazz: 11,
  garden: 12,
  riverTrail: 13,
  dance: 14,
  lecture: 15,
} as const;

type Scene = keyof typeof activityTiles | Category;

const curated: Record<string, Scene> = {
  "movement-callowhill": "climbing",
  "clay-studio": "class",
  "schuylkill-river-trail": "riverTrail",
  "morris-arboretum": "garden",
  "bartrams-garden": "garden",
  "art-museum": "attraction",
  barnes: "attraction",
  dalessandros: "cheesesteak",
  "south-philly-barbacoa": "tacos",
  barcade: "arcade",
};

// An activity's broad category alone cannot tell us the craft, sport or cuisine.
export function activityImage(
  item: Pick<Suggestion, "category" | "title" | "source" | "sourceId" | "venueName">,
): Scene {
  if (item.source === "curated") {
    const slug = item.sourceId.replace(/-\d{4}-\d{2}-\d{2}$/, "");
    if (Object.hasOwn(curated, slug)) return curated[slug]!;
  }
  const title = item.title.toLowerCase();
  switch (item.category) {
    case "class":
    case "other":
    case "outdoors":
    case "attraction":
      if (
        /\b(climbing|bouldering|rock climb)\b/.test(title) ||
        /^movement callowhill$/i.test(item.venueName ?? "")
      )
        return "climbing";
      if (/\b(pottery|ceramics?|wheel throwing|clay studio)\b/.test(title)) return "class";
      if (/\byoga\b/.test(title)) return "yoga";
      if (/\b(cooking|culinary|chef class)\b/.test(title)) return "cooking";
      if (/\b(painting|paint and sip|watercolor)\b/.test(title)) return "painting";
      if (/\b(dance class|dance lesson|salsa dancing|ballroom dancing)\b/.test(title))
        return "dance";
      if (/\b(lecture|seminar|panel discussion)\b/.test(title)) return "lecture";
      if (/\b(arboretum|botanical gardens?)\b/.test(title)) return "garden";
      if (/\b(art museum|museum of art|art gallery)\b/.test(title)) return "attraction";
      if (/\b(hiking|hike|nature walk|forest trail)\b/.test(title)) return "outdoors";
      if (/\b(pinball|arcade)\b/.test(title)) return "arcade";
      return "other";
    case "sports":
      if (/\b(climbing|bouldering)\b/.test(title)) return "climbing";
      if (/\b(basketball|76ers|sixers|nba)\b/.test(title)) return "basketball";
      if (/\b(hockey|flyers|nhl)\b/.test(title)) return "hockey";
      if (/\b(soccer|philadelphia union|mls)\b/.test(title)) return "soccer";
      if (/\b(football|eagles|nfl)\b/.test(title)) return "football";
      if (/\b(baseball|phillies|mlb)\b/.test(title)) return "sports";
      return "other";
    case "restaurant":
      if (/\b(cheesesteaks?|philly steaks?)\b/.test(title)) return "cheesesteak";
      if (/\b(tacos?|taqueria)\b/.test(title)) return "tacos";
      return /\b(italian|pasta|trattoria)\b/.test(title) ? "restaurant" : "other";
    case "concert":
      return /\bjazz\b/.test(title) ? "jazz" : "concert";
    case "bar":
    case "nightlife":
      return /\b(pinball|arcade|barcade)\b/.test(title) ? "arcade" : item.category;
    default:
      return item.category;
  }
}
