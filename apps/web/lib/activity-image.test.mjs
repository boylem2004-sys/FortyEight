import assert from "node:assert/strict";
import { activityImage } from "./activity-image.ts";

const cases = [
  ["class", "Indoor climbing at Movement Callowhill", "climbing"],
  ["class", "Bouldering basics", "climbing"],
  ["class", "Intro to pottery", "class"],
  ["class", "Drawing for beginners", "other"],
  ["class", "Yoga in the park", "yoga"],
  ["class", "Cooking for two", "cooking"],
  ["sports", "Philadelphia Flyers", "hockey"],
  ["sports", "76ers vs Heat", "basketball"],
  ["sports", "Philadelphia Union", "soccer"],
  ["restaurant", "Taco Tuesday", "tacos"],
  ["restaurant", "Sushi night", "other"],
  ["attraction", "Science center", "other"],
];
for (const [category, title, expected] of cases) {
  assert.equal(activityImage({ category, title }), expected, title);
}
assert.equal(
  activityImage({
    source: "curated",
    sourceId: "movement-callowhill",
    category: "class",
    title: "Open gym",
  }),
  "climbing",
);
