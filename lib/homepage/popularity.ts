import { activitiesForCity } from "./data";
import { homepageRank as fallbackRank } from "./eugene";
import type { HomepageActivity, HomepageCity } from "./types";

// December 2026 registration review. Keep only the order in the public site.
// Chicago starts with the requested top twelve. Remaining matches and Eugene
// use each studio's own averages, including workshops with short histories.
const chicago = [
  "beginner-wheel",
  "date-night-wheel",
  "date-night-handbuilding",
  "paint-pottery",
  "mug-and-bowl",
  "dildos-and-bottles",
  "turkish-lamp",
  "mosaic",
  "hanging-turkish-lamp",
  "cup-creations",
  "date-night-candle",
  "matcha-bowl",
  "pipe-and-ashtray",
  "candle",
  "make-and-paint-wheel",
  "acuity-101260659", // Date Night ceramic chess
  "cat-vase",
  "glass-fusion",
  "cauldron",
  "date-night-on-fire",
  "wheel-vase",
  "terrarium",
  "acuity-97904101", // Date Night Chix
  "boobs-mug",
  "pussy-pottery",
  "mushroom",
  "charcuterie-board",
  "bonsai",
  "date-night-turkish-lamp",
  "clay-pumpkin",
  "date-night-watercolor",
  "wine-glass-painting",
  "open-studio",
  "acuity-96474464", // Fat Belly Mugs
  "acuity-100467655", // Date Night face mugs
  "wheel-pumpkin",
  "acuity-79186489", // Bunny cup
  "soap",
  "handbuilt-vase",
  "watercolor",
  "oogie-boogie",
  "vip-paint-night",
  "acuity-100738872", // Ceramic planter
  "ghost",
  "acuity-94782610", // Plate set
  "acuity-100076094", // Date Night Art Flight, bonsai
  "acuity-100075983", // Date Night Art Flight, pottery
  "monster-lantern",
  "acuity-101574106", // Gingerbread house
  "acuity-98323116", // Make Your Pet in Clay
];

const eugene = [
  "date-night-wheel",
  "cauldron",
  "matcha-bowl",
  "acuity-91154739", // Alternate matcha bowl listing
  "acuity-100953364", // Baby plates
  "mug-and-bowl",
  "mushroom",
  "charcuterie-board",
  "date-night-watercolor",
  "cup-creations",
  "ceramic-chess",
  "acuity-92720069", // Mother's Day handbuilding
  "pipe-and-ashtray",
  "acuity-89288998", // Date Night mosaic
  "date-night-bonsai",
  "watercolor",
  "wine-glass-painting",
  "date-night-terrarium",
  "vip-paint-night",
  "duck-soap-holder",
];

const ranks = new Map<string, number>([
  ...chicago.map((key, rank) => [`chicago-${key}`, rank] as const),
  ...eugene.map((key, rank) => [`eugene-${key}`, rank] as const),
]);

export function compareHomepagePopularity(a: HomepageActivity, b: HomepageActivity): number {
  const left = ranks.get(a.key);
  const right = ranks.get(b.key);
  if (left !== undefined || right !== undefined) return (left ?? Infinity) - (right ?? Infinity);
  // New or unmatched classes remain discoverable in the previous studio order.
  return fallbackRank(a) - fallbackRank(b) || a.priority - b.priority || a.key.localeCompare(b.key);
}

/** Each lamp workshop has its own rank, price, sessions and booking link.
 * Keep the shared catalog and multi-date course groupings unchanged. */
export function homepageShelfCards(activities: HomepageActivity[], city: HomepageCity): HomepageActivity[] {
  return activitiesForCity(activities, city).flatMap(card =>
    card.key === "chicago-turkish-lamp" && card.bookingVariants?.length ? card.bookingVariants : [card]
  );
}
