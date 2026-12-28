import type { Category, EventType } from "@fortyeight/core";
import {
  Beer,
  Clapperboard,
  Drama,
  Landmark,
  Martini,
  Mic,
  Music,
  Palette,
  PartyPopper,
  ShoppingBasket,
  Sparkles,
  Trees,
  Trophy,
  Utensils,
  type LucideIcon,
} from "lucide-react";

export const EVENT_TYPE_ICONS: Record<EventType, LucideIcon> = {
  concerts: Music,
  sports_games: Trophy,
  movies: Clapperboard,
  theater: Drama,
  comedy_shows: Mic,
  festivals: PartyPopper,
  bars_breweries: Beer,
  restaurants: Utensils,
  outdoor_activities: Trees,
  classes_workshops: Palette,
  museums_tours: Landmark,
};

/** Tile colors by kind of outing, so a long list is quicker to scan. */
const SHOW = "bg-foreground text-background";
const FOOD = "bg-panel text-panel-foreground";
const OUTSIDE = "bg-secondary text-secondary-foreground";
const CULTURE = "bg-accent text-accent-foreground";

export const CATEGORY_LOOKS: Record<Category, { icon: LucideIcon; tone: string }> = {
  concert: { icon: Music, tone: SHOW },
  sports: { icon: Trophy, tone: SHOW },
  movie: { icon: Clapperboard, tone: SHOW },
  theater: { icon: Drama, tone: SHOW },
  comedy: { icon: Mic, tone: SHOW },
  festival: { icon: PartyPopper, tone: OUTSIDE },
  market: { icon: ShoppingBasket, tone: OUTSIDE },
  outdoors: { icon: Trees, tone: OUTSIDE },
  bar: { icon: Beer, tone: FOOD },
  restaurant: { icon: Utensils, tone: FOOD },
  nightlife: { icon: Martini, tone: FOOD },
  class: { icon: Palette, tone: CULTURE },
  attraction: { icon: Landmark, tone: CULTURE },
  other: { icon: Sparkles, tone: CULTURE },
};
