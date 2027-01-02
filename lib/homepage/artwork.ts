import type { HomepageActivity } from "./types";
import { workshopCraft } from "@/lib/workshopFilters";

/** A varied opening shelf; catalog priorities still order the rest of the list. */
const featuredSlugs = ["mug-and-bowl", "date-night-wheel", "turkish-lamp", "glass-fusion", "beginner-wheel", "kids-wheel-throwing", "cup-creations", "cat-vase", "candle", "bonsai", "cauldron", "matcha-bowl", "terrarium", "date-night-terrarium"];
export function studioPickRank(activity: HomepageActivity): number {
  const index = featuredSlugs.indexOf(activity.key.replace(/^(chicago|eugene)-/, ""));
  return index < 0 ? 1000 + activity.priority : index;
}

export function workshopCategory(activity: HomepageActivity): string {
  return activity.category ?? workshopCraft({ title: activity.acuityTitle || activity.title });
}
