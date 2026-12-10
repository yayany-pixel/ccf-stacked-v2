import { appointmentGroupBookingUrl } from "@/lib/booking";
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

function wheelClub(bookable: BookableActivity[], now: number): BookableActivity | undefined {
  const cohorts = bookable.filter(activity => activity.city === "chicago" &&
    activity.isSeries && /^Wheel Club\b/i.test(activity.acuityTitle));
  const first = cohorts[0];
  if (!first) return;
  const ids = cohorts.map(cohort => cohort.appointmentTypeId);
  return {
    ...first,
    key: "chicago-wheel-club",
    analyticsContentId: "activity:wheel-club",
    bookingUrl: ids.length === 1 ? first.bookingUrl : appointmentGroupBookingUrl(ids),
    bookingVariantIds: ids,
    currentPrice: cohorts.every(cohort => cohort.currentPrice === first.currentPrice && cohort.priceUnit === first.priceUnit)
      ? first.currentPrice : null,
    nextAvailability: nextSession(cohorts, now),
  };
}

export function featuredClasses(activities: HomepageActivity[], city: HomepageCity, now: number): FeaturedClass[] {
  const bookable = activities.filter((activity): activity is BookableActivity => activity.offeringState === "active" &&
    Boolean(activity.bookingUrl) && activity.mode === "in-person");
  const byId = new Map(bookable.map(activity => [activity.appointmentTypeId, activity]));

  return PICKS.flatMap(({ title, chicago, eugene, detailHref }) => {
    if (chicago === "wheel-club") {
      const activity = wheelClub(bookable, now);
      return activity ? [{ activity, title }] : [];
    }
    const activity = (city === "eugene" && eugene ? byId.get(eugene) : undefined) ?? byId.get(chicago);
    return activity ? [{ activity: { ...activity, nextAvailability: nextSession([activity], now) }, title, detailHref }] : [];
  });
}
