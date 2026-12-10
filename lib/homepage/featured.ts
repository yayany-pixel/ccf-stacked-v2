import { groupChicagoWheelClub } from "./data";
import type { HomepageActivity, HomepageCity } from "./types";

type BookableActivity = HomepageActivity & { bookingUrl: string };

export type FeaturedClass = {
  activity: BookableActivity;
  title: string;
  detailHref?: string;
};

type FeaturedPick = {
  title: string;
  chicago: number | "wheel-club";
  eugene?: number;
  detailHref?: string;
};

const PICKS: FeaturedPick[] = [
  { title: "Date Night Pottery on the Wheel", chicago: 79006071, eugene: 91935746 },
  { title: "Wheel Club · Kids’ Wheel Throwing Series", chicago: "wheel-club" },
  { title: "Date Night Chix Pottery for Two", chicago: 97904101 },
  { title: "Van Gogh Visits Chicago", chicago: 101137400 },
  { title: "Date Night Ceramic Chess Set", chicago: 101260659, eugene: 97861588 },
  { title: "Date Night Watercolor for Two", chicago: 94935292, detailHref: "/activities/date-night-watercolor?city=chicago" },
];

function nextSession(activities: HomepageActivity[], now: number) {
  return activities.flatMap(activity =>
    activity.filterSessions ?? activity.upcomingSessions ?? (activity.nextAvailability ? [activity.nextAvailability] : []),
  ).filter(session => Date.parse(session) > now).sort((left, right) => Date.parse(left) - Date.parse(right))[0] ?? null;
}

export function featuredClasses(activities: HomepageActivity[], city: HomepageCity, now: number): FeaturedClass[] {
  // Featured selections are a Chicago-only editorial shelf.
  if (city !== "chicago") return [];
  const bookable = activities.filter((activity): activity is BookableActivity => activity.offeringState === "active" &&
    activity.city === city && Boolean(activity.bookingUrl) && activity.mode === "in-person");
  const byId = new Map(bookable.map(activity => [activity.appointmentTypeId, activity]));

  return PICKS.flatMap(({ title, chicago, detailHref }) => {
    if (chicago === "wheel-club") {
      const activity = groupChicagoWheelClub(bookable);
      return activity ? [{ activity: { ...activity, nextAvailability: nextSession([activity], now) }, title }] : [];
    }
    const activity = byId.get(chicago);
    return activity ? [{ activity: { ...activity, nextAvailability: nextSession([activity], now) }, title, detailHref }] : [];
  });
}
