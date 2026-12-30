import { cache } from "react";
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import { getCatalog, getPublicClassSchedule } from "@/lib/askccf/catalog";
import { addDays } from "@/lib/homepage/calendar";
import { eventBookingUrl, STUDIO_KIT_CALENDARS } from "@/lib/booking";
import { potteryDateKit as kit } from "@/lib/potteryDateKit";

const zone = "America/Chicago";
const calendarId = STUDIO_KIT_CALENDARS.chicago;
const appointmentTypeId = String(kit.id);
const first = "2027-01-16";
const last = "2027-09-26";
export const origin = "https://colorcocktailfactory.com";
const localISO = (date: Date) => formatInTimeZone(date, zone, "yyyy-MM-dd'T'HH:mm:ssXXX");
export const chicagoDay = (iso: string) => formatInTimeZone(iso, zone, "yyyy-MM-dd");
export const local = (iso: string, pattern: string) => formatInTimeZone(iso, zone, pattern);

function occurrence(iso: string, duration: number, price: number) {
  const instant = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(iso) ? new Date(iso) : fromZonedTime(iso, zone);
  const start = localISO(instant);
  const day = start.slice(0, 10);
  const url = new URL(eventBookingUrl(kit.id, start, calendarId));
  url.searchParams.set("timezone", zone);
  return {
    day, start, price, duration, href: kit.path + "/" + day,
    end: localISO(new Date(instant.getTime() + duration * 60000)),
    // The kit calendar enforces 336 elapsed hours, including across DST.
    cutoff: localISO(new Date(instant.getTime() - 336 * 3600000)),
    booking: url.toString(),
  };
}
export type PotterySession = ReturnType<typeof occurrence>;

// Only the 74 sessions verified in Acuity are used if the feed is temporarily
// unreachable. An empty successful response must never republish removed dates.
function verifiedSchedule() {
  return Array.from({length: 74}, (_, i) => occurrence(
    addDays(first, Math.floor(i / 2) * 7 + i % 2) + "T19:00:00", 90, 149
  ));
}

export const potterySchedule = cache(async () => {
  const [catalog, slots] = await Promise.all([
    getCatalog({ timeoutMs: 8000 }).catch(() => null),
    getPublicClassSchedule(90, true, {
      appointmentTypeId, calendarId, range: { minDate: first, maxDate: last },
      revalidate: 300, timeoutMs: 8000,
    }).catch(() => null),
  ]);
  const workshop = catalog?.find(w => w.id === appointmentTypeId && w.location === "online");
  if (catalog && !workshop) return [];
  if (!slots) return verifiedSchedule();
  const dates = new Map<string, PotterySession>();
  for (const row of slots) {
    if (Number(row.appointmentTypeID) !== kit.id || Number(row.calendarID) !== calendarId) continue;
    const session = occurrence(row.time, Number(row.duration) || workshop?.durationMinutes || 90, workshop?.pricing.price ?? 149);
    if (session.day >= first && session.day <= last) dates.set(session.day, session);
  }
  return Array.from(dates.values()).sort((a,b) => a.day.localeCompare(b.day));
});

export const upcomingPotteryDates = async () => {
  const sessions = await potterySchedule();
  return sessions.filter(session => Date.parse(session.end) > Date.now());
};
