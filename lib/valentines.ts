import { localDateAndTime } from "./askccf/schedule";
import type { NormalizedEvent } from "./eventsAPI";
import { STUDIO_LOCATIONS } from "./locations";

export const valentinesPath = "/valentines-night";

export function nextValentine(now = new Date()) {
  const today = localDateAndTime(now.toISOString(), "chicago").date;
  const year = Number(today.slice(0, 4)) + (today.slice(5) > "02-14" ? 1 : 0);
  const date = year + "-02-14";
  const label = new Date(date + "T12:00:00Z").toLocaleDateString("en-US", {
    timeZone: STUDIO_LOCATIONS.chicago.timeZone, weekday: "long", month: "long", day: "numeric", year: "numeric",
  });
  return { date, label, inSeason: Date.parse(date) - Date.parse(today) <= 100 * 86400000 };
}

export const periods = ["Morning", "Afternoon", "Evening"] as const;
const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: STUDIO_LOCATIONS.chicago.timeZone, hour: "numeric", minute: "2-digit",
});

type Source = Pick<NormalizedEvent, "startDate" | "city" | "status" | "slug" | "appointmentTypeId" |
  "formattedPrice" | "title" | "imageUrl" | "detailUrl" | "bookingUrl" | "adultThemed" | "category">;

export function valentineSessions(events: Source[], date: string, now: Date) {
  return events.flatMap(e => {
    if (e.city !== "Chicago" || e.status !== "scheduled" || !(Date.parse(e.startDate) > now.getTime())) return [];
    // The event URL can contain tomorrow’s UTC date for an evening in Pilsen.
    const local = localDateAndTime(e.startDate, "chicago");
    if (local.date !== date) return [];
    const period = periods[local.time < "12:00" ? 0 : local.time < "17:00" ? 1 : 2];
    const detail = e.detailUrl?.startsWith("/activities/") ? e.detailUrl.split("?")[0] + "?city=chicago"
      : e.detailUrl?.startsWith("/workshops/chicago/") ? e.detailUrl : "/events/" + e.slug;
    return [{
      id: e.appointmentTypeId, slug: e.slug, title: e.title, photo: e.imageUrl,
      price: e.formattedPrice, category: e.category, adult: !!e.adultThemed,
      dateNight: /date[ -]night|for two|couples/i.test(e.title),
      period, start: e.startDate, time: clock.format(new Date(e.startDate)), detail, booking: e.bookingUrl,
    }];
  }).sort((a,b) => Date.parse(a.start) - Date.parse(b.start) || a.title.localeCompare(b.title, "en"));
}

export type ValentineSession = ReturnType<typeof valentineSessions>[number];
