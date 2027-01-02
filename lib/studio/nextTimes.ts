import { activityTimes, type ActivitySource, type ActivityTime } from "@/lib/activitySchedule";
import type { HomepageData } from "@/lib/homepage/types";
import { eventTimeZone } from "@/lib/locations";
import { matchesClassFilter } from "@/lib/workshopFilters";
import { suggestStart, towardsEvening } from "./board";
import { local, weekdayOf } from "./schedule";

export type NextTime = { id: string; url: string; ms: number; date: string; start: number; title: string; typeId: string; contentId: string; price: number | null; minutes: number | null };
/** `evenings` means one time a night. `ask` is the time a couple is most likely to ask each other about. */
export type CityTimes = { times: NextTime[]; evenings: boolean; ask: NextTime | null };
/** The next bookable times of one class in each of its studios, and the moment they were read. */
export type NextTimes = { now: number; cities: Record<string, CityTimes> };

const EVENING_FROM = 17 * 60;

/**
 * A date happens in the evening. The next four times of a class that runs all
 * day are four times on one day, so couples see one time a night instead, and
 * early in the week the weekend follows right after the next night.
 */
function nights(times: ActivityTime[], now: number, zone: string, count: number): ActivityTime[] {
  const byDay = new Map<number, ActivityTime[]>();
  for (const time of times) if (time.start >= EVENING_FROM) { const { day } = local(time.ms, zone); byDay.set(day, [...(byDay.get(day) ?? []), time]); }
  const each = [...byDay.values()].map(list => towardsEvening(list, zone)!), today = local(now, zone).day, weekday = weekdayOf(today);
  if (weekday < 1 || weekday > 4) return each.slice(0, count);
  const friday = today + 5 - weekday;
  return [...each.filter(time => local(time.ms, zone).day < friday).slice(0, 1), ...each.filter(time => local(time.ms, zone).day >= friday)].slice(0, count);
}

const pack = ({ id, url, ms, date, start, activity }: ActivityTime): NextTime => {
  const typeId = String(activity.appointmentTypeId);
  return { id, url, ms, date, start, title: activity.title, typeId, contentId: activity.analyticsContentId ?? typeId, price: activity.currentPrice, minutes: activity.durationMinutes ?? null };
};

export function nextTimes(data: HomepageData, sources: ActivitySource[], now: number, count = 4): NextTimes {
  return { now, cities: Object.fromEntries(sources.map(source => {
    const zone = eventTimeZone(source.city), open = activityTimes(data, source, now).filter(time => time.spots !== 0);
    const date = source.city !== "online" && open.length > 0 && open.every(({ activity }) => matchesClassFilter({ ...activity, title: activity.acuityTitle || activity.title }, "Date night"));
    const evenings = date ? nights(open, now, zone, count) : [], chosen = evenings.length > 1 ? evenings : open.slice(0, count);
    const ask = date ? suggestStart(chosen, now, zone, true)?.start : null;
    return [source.city, { times: chosen.map(pack), evenings: chosen === evenings, ask: ask ? pack(ask) : null }];
  })) };
}
