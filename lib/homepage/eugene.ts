import type { HomepageActivity, HomepageData } from "./types";
import { studioPickRank } from "./artwork";

// Alternate projects and techniques. Only these evergreen picks can fill in
// during an outage, when the public catalog may contain undated seasonal work.
const studioPicks = [
  101260263, // Cat Vase Making
  93539343,  // Cup Creations
  89290193,  // Date Night Terrarium
  90210750,  // Ceramic Mug and a Bowl
  94932997,  // Date Night Watercolor
  101410694, // Wheel-thrown vase
  91935746,  // Date Night Pottery on the Wheel
  89287658,  // Matcha Bowl on the wheel
  97861588,  // Ceramic Chess
  90532757,  // Mushroom Pottery
];

export function homepageRank(activity: HomepageActivity): number {
  if (activity.city !== "eugene") return studioPickRank(activity);
  const pick = studioPicks.indexOf(activity.appointmentTypeId);
  return pick < 0 ? studioPicks.length + studioPickRank(activity) : pick;
}

/** Curate only the two home galleries. Events and the calendar keep their full data. */
export function eugeneHomepageCards(data: HomepageData, now: number): HomepageActivity[] {
  return data.activities.filter(activity => {
    if (activity.city !== "eugene" || activity.mode !== "in-person" || activity.offeringState === "inactive") return false;
    if (data.catalogState === "verified" && (!activity.bookingUrl || activity.offeringState !== "active")) return false;
    if (data.catalogState !== "verified" || data.availabilityState !== "verified") {
      return studioPicks.includes(activity.appointmentTypeId);
    }
    // These are open sessions in the studio's rolling schedule, excluding sold-out slots.
    return (activity.filterSessions ?? activity.upcomingSessions ?? []).some(time => Date.parse(time) > now);
  });
}
