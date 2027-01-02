import type { HomepageActivity, HomepageData } from "@/lib/homepage/types";
import { calendarSessions, sessionBookingUrl, studioClock, studioOffsetTime } from "@/lib/homepage/calendar";
import { eventBookingUrl, meetsBookingNotice, normalizedBookingTitle } from "@/lib/booking";
import { eventTimeZone } from "@/lib/locations";
import { isAdultOnly, matchesClassFilter } from "@/lib/workshopFilters";

export type ScheduleCity = "chicago" | "eugene" | "online";
export type ActivitySource = {
  city: ScheduleCity;
  offerings?: { id: number; title?: string }[];
  group?: "handbuilding" | "painting" | "paper-pigment" | "parent-and-me";
  fallback?: string;
  // Extra Acuity dates for seasonal workshop pages, beyond the homepage window.
  later?: { id: number; slots: NonNullable<HomepageActivity["calendarSlots"]> }[];
};
export type ActivityTime = {
  id: string;
  date: string;
  start: number;
  ms: number;
  spots: number | null;
  activity: HomepageActivity;
  url: string;
};

export function matchingActivities(activities: HomepageActivity[], source: ActivitySource) {
  return activities.filter(a => {
    if (a.city !== source.city || a.offeringState !== "active" || a.eligibility !== "ready" || !a.bookingUrl) return false;
    if (source.group) {
      if (a.mode !== "in-person" || isAdultOnly(a)) return false;
      switch (source.group) {
        case "handbuilding": return matchesClassFilter(a, "Handbuilding");
        case "painting": return a.category === "Painting";
        case "paper-pigment": return /water[ -]?colou?r|gouache|paper.*paint/i.test(a.acuityTitle);
        case "parent-and-me": return a.kidsFamily && /parent|guardian|adult.*child|child.*adult|family|grown.?up/i.test(a.acuityTitle);
      }
    }
    return source.offerings?.some(o => a.appointmentTypeId === o.id &&
      (!o.title || normalizedBookingTitle(a.acuityTitle) === normalizedBookingTitle(o.title)));
  });
}

const GROUPS = ["handbuilding", "painting", "paper-pigment", "parent-and-me"] as const;
/** Which classes a page is about, short enough for an address: "79006071,91935746" or "handbuilding". */
export function timesKey(sources: ActivitySource[]): string {
  return [...new Set(sources.flatMap(source => source.group ? [source.group] : (source.offerings ?? []).map(offering => String(offering.id))))].sort().join(",");
}
/** The other direction, for the server. Null for anything that is not a short list of class numbers and known groups. */
export function readTimesKey(key: string): ((activity: HomepageActivity) => boolean) | null {
  const parts = key.split(",");
  if (!key || parts.length > 40 || !parts.every(part => /^\d{1,12}$/.test(part) || (GROUPS as readonly string[]).includes(part))) return null;
  const ids = new Set(parts.filter(part => /^\d/.test(part)).map(Number)), groups = GROUPS.filter(group => parts.includes(group));
  return activity => ids.has(activity.appointmentTypeId) || groups.some(group => (["chicago", "eugene"] as const).some(city => matchingActivities([activity], { city, group }).length > 0));
}

export function activityTimes(data: HomepageData, source: ActivitySource, now: number): ActivityTime[] {
  if (data.catalogState !== "verified" || data.availabilityState !== "verified") return [];
  const { city } = source;
  const matches = matchingActivities(data.activities, source);
  const end = Date.parse(data.checkedAt) + data.availabilityWindowDays * 86_400_000;
  const zone = eventTimeZone(city);
  if (city !== "online") {
    const extended = matches.map(activity => {
      const later = source.later?.find(item => item.id === activity.appointmentTypeId);
      if (!later) return activity;
      const extra = later.slots.filter(slot => Date.parse(slot.time) > end && slot.spots >= 0);
      return { ...activity, calendarSlots: [...(activity.calendarSlots ?? []), ...extra] };
    });
    const verifiedLater = new Set(source.later?.flatMap(item => item.slots.filter(slot => slot.spots >= 0)
      .map(slot => item.id + ":" + slot.calendarId + ":" + slot.time)));
    return calendarSessions(extended, city).filter(s => meetsBookingNotice(s.calendarId, s.ms, now) && (s.ms <= end || verifiedLater.has(s.id))).map(s => ({
      ...s, url: sessionBookingUrl(s, city),
    }));
  }
  // Online classes use their assigned calendars and the account's Central clock.
  return matches.flatMap(activity => {
    if (activity.mode !== "online") return [];
    const slots = (activity.calendarSlots ?? []).filter(slot =>
      slot.calendarId > 0 && activity.calendarIds.includes(slot.calendarId) && slot.spots >= 0
    ).sort((a, b) => Date.parse(a.time) - Date.parse(b.time));
    return (activity.isSeries ? slots.slice(0, 1) : slots).flatMap(slot => {
      const ms = Date.parse(slot.time);
      if (!(ms > now && ms <= end)) return [];
      const { date, minutes } = studioClock(ms, zone);
      const url = new URL(eventBookingUrl(activity.appointmentTypeId, studioOffsetTime(ms, zone), slot.calendarId));
      url.searchParams.set("timezone", zone);
      return [{ id: activity.appointmentTypeId + ":" + slot.calendarId + ":" + ms,
        date, start: minutes, ms, spots: slot.spots, activity,
        url: activity.isSeries ? activity.bookingUrl! : url.toString() }];
    });
  }).sort((a, b) => a.ms - b.ms);
}

export function groupTimes(sessions: ActivityTime[]) {
  const byDay = new Map<string, ActivityTime[]>();
  for (const session of sessions) {
    const day = byDay.get(session.date);
    if (day) day.push(session);
    else byDay.set(session.date, [session]);
  }
  const dates = [...byDay.keys()].sort();
  const soldOut = dates.filter(day => byDay.get(day)!.every(t => t.spots === 0));
  return { byDay, dates, soldOut, first: dates.find(date => !soldOut.includes(date)) ?? dates[0] };
}
