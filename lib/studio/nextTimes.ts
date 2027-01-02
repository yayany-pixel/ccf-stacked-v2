import { activityTimes, type ActivitySource } from "@/lib/activitySchedule";
import type { HomepageData } from "@/lib/homepage/types";

export type NextTime = { id: string; url: string; date: string; start: number; title: string; typeId: string; contentId: string; price: number | null; minutes: number | null };
/** The next bookable times of one class in each of its studios, and the moment they were read. */
export type NextTimes = { now: number; cities: Record<string, NextTime[]> };

export function nextTimes(data: HomepageData, sources: ActivitySource[], now: number, count = 4): NextTimes {
  return { now, cities: Object.fromEntries(sources.map(source => [source.city,
    activityTimes(data, source, now).filter(time => time.spots !== 0).slice(0, count).map(({ id, url, date, start, activity }): NextTime => {
      const typeId = String(activity.appointmentTypeId);
      return { id, url, date, start, title: activity.title, typeId, contentId: activity.analyticsContentId ?? typeId, price: activity.currentPrice, minutes: activity.durationMinutes ?? null };
    })])) };
}
