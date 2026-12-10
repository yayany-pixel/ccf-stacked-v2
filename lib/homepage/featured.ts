import type { HomepageActivity, HomepageCity } from "./types";

export type FeaturedClass = {
  activity: HomepageActivity;
  label: "Premium workshop" | "Under $40" | "Next sip & paint";
};

function isSipAndPaint(activity: HomepageActivity) {
  return /\b(?:sip(?:\s*(?:&|and)\s*|\s+n['’]?\s+)paint|paint(?:\s*(?:&|and)\s*|\s+n['’]?\s+)sip)\b/i.test(activity.acuityTitle);
}

export function featuredClasses(activities: HomepageActivity[], city: HomepageCity, now: number): FeaturedClass[] {
  const available = activities.flatMap(activity => {
    if (activity.offeringState !== "active" || activity.availabilityState !== "available" ||
        !activity.bookingUrl || activity.currentPrice === null || activity.mode !== "in-person") return [];
    const next = (activity.filterSessions ?? activity.upcomingSessions ?? [activity.nextAvailability])
      .filter((date): date is string => typeof date === "string" && Date.parse(date) > now)
      .sort((a, b) => Date.parse(a) - Date.parse(b))[0];
    return next ? [{ ...activity, currentPrice: activity.currentPrice, nextAvailability: next }] : [];
  });
  const local = available.filter(activity => activity.city === city);
  const byDate = (a: typeof available[number], b: typeof available[number]) =>
    Date.parse(a.nextAvailability) - Date.parse(b.nextAvailability) || a.priority - b.priority;
  const sipAndPaint = local.filter(isSipAndPaint).sort(byDate)[0] ??
    available.filter(isSipAndPaint).sort(byDate)[0];
  const eligible = local.filter(activity => !activity.adultThemed && !activity.isSeries && activity.key !== sipAndPaint?.key);
  const premium = eligible.filter(activity => activity.currentPrice >= 40)
    .sort((a, b) => b.currentPrice - a.currentPrice || byDate(a, b)).slice(0, 3);
  const budget = eligible.filter(activity => activity.currentPrice < 40)
    .sort((a, b) => a.currentPrice - b.currentPrice || byDate(a, b)).slice(0, 2);
  return [
    ...premium.map(activity => ({ activity, label: "Premium workshop" as const })),
    ...budget.map(activity => ({ activity, label: "Under $40" as const })),
    ...(sipAndPaint ? [{ activity: sipAndPaint, label: "Next sip & paint" as const }] : []),
  ];
}
