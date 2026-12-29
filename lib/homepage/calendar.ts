import { eventBookingUrl, studioCalendars } from "@/lib/booking";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { matchesHomepageFilter, type HomepageFilter } from "./data";
import { workshopCategory } from "./artwork";
import type { HomepageActivity, HomepageCity } from "./types";

/**
 * Month calendar on the homepage. Everything here works on studio wall-clock
 * time ("2026-12-12", 930 = 3:30 PM), so a visitor in another time zone still
 * sees the studio's own times.
 */

export type CalendarSession = {
  id: string;
  activity: HomepageActivity;
  iso: string;
  calendarId: number;
  ms: number;
  /** Studio-local date, YYYY-MM-DD. */
  date: string;
  /** Studio-local minutes after midnight. */
  start: number;
  /** Open spots, or null when unknown. */
  spots: number | null;
};

export const TIME_BANDS = [
  { id: "morning", name: "Morning", hint: "before noon", from: 0, to: 720 },
  { id: "afternoon", name: "Afternoon", hint: "noon to 5", from: 720, to: 1020 },
  { id: "evening", name: "Evening", hint: "5 pm on", from: 1020, to: 1440 },
] as const;
export type TimeBand = typeof TIME_BANDS[number];

export const LOW_SPOTS = 3;

/* ---------- dates ---------- */

const pad = (n: number) => String(n).padStart(2, "0");
export function parseDay(day: string): Date {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}
export function formatDay(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}
export function addDays(day: string, n: number): string {
  const date = parseDay(day);
  date.setUTCDate(date.getUTCDate() + n);
  return formatDay(date);
}
/** 1 = Monday … 7 = Sunday */
export function weekday(day: string): number {
  return ((parseDay(day).getUTCDay() + 6) % 7) + 1;
}
export function mondayOf(day: string): string {
  return addDays(day, 1 - weekday(day));
}

const partsCache = new Map<string, Intl.DateTimeFormat>();
function zoneFormatter(timeZone: string) {
  let format = partsCache.get(timeZone);
  if (!format) {
    format = new Intl.DateTimeFormat("en-CA", {
      timeZone, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    });
    partsCache.set(timeZone, format);
  }
  return format;
}
/** Wall-clock date and minutes for a moment in a studio's time zone. */
export function studioClock(ms: number, timeZone: string): { date: string; minutes: number } {
  const parts: Record<string, string> = {};
  for (const part of zoneFormatter(timeZone).formatToParts(ms)) parts[part.type] = part.value;
  return { date: `${parts.year}-${parts.month}-${parts.day}`, minutes: Number(parts.hour) * 60 + Number(parts.minute) };
}

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const fullDate = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric" });

export function fullDayLabel(day: string): string {
  return fullDate.format(parseDay(day));
}

export function shiftMonth(month: string, offset: number): string {
  const date = parseDay(month + "-01");
  date.setUTCMonth(date.getUTCMonth() + offset);
  return formatDay(date).slice(0, 7);
}

export function monthDays(month: string): string[] {
  const first = month + "-01";
  const last = addDays(shiftMonth(month, 1) + "-01", -1);
  return Array.from({ length: parseDay(last).getUTCDate() }, (_, index) => addDays(first, index));
}

/** "3:30 PM" in the studio's local time. */
export function clockLabel(minutes: number, suffix = false): string {
  const h = Math.floor(minutes / 60), m = minutes % 60;
  return `${h % 12 || 12}:${pad(m)}${suffix ? (h >= 12 ? " PM" : " AM") : ""}`;
}

/* ---------- classes ---------- */

/** Bookable, in-studio, classes and series starts for one studio. Lamp variants
 *  stay separate here: each has its own price and booking page. */
export function calendarActivities(activities: HomepageActivity[], city: HomepageCity): HomepageActivity[] {
  return activities.filter(activity =>
    activity.city === city && activity.mode === "in-person" && activity.eligibility === "ready" &&
    activity.offeringState === "active" && Boolean(activity.bookingUrl) &&
    (activity.calendarSlots?.length ?? activity.filterSessions?.length ?? 0) > 0,
  );
}

export function matchesCalendarQuery(activity: HomepageActivity, filter: HomepageFilter | string, words: string[]): boolean {
  if (filter !== "All workshops" && !matchesHomepageFilter(activity, filter)) return false;
  if (!words.length) return true;
  const text = [activity.title, activity.acuityTitle, activity.description, activity.listingDescription ?? "", workshopCategory(activity)].join(" ").toLowerCase();
  return words.every(word => text.includes(word));
}

export function calendarSessions(activities: HomepageActivity[], city: HomepageCity): CalendarSession[] {
  const timeZone = STUDIO_LOCATIONS[city].timeZone;
  const sessions: CalendarSession[] = [];
  for (const activity of calendarActivities(activities, city)) {
    const slots = activity.calendarSlots ?? (activity.filterSessions ?? []).map((time, index) => ({ time, calendarId: activity.calendarIds[0], spots: activity.filterSpots?.[index] ?? null }));
    const firstLesson = activity.isSeries
      ? Math.min(...slots.map(slot => Date.parse(slot.time)).filter(Number.isFinite)) : null;
    slots.forEach(slot => {
      if (firstLesson !== null && Date.parse(slot.time) !== firstLesson) return;
      const iso = slot.time;
      if (!studioCalendars(city).includes(slot.calendarId) || !activity.calendarIds.includes(slot.calendarId)) return;
      const ms = Date.parse(iso);
      if (!Number.isFinite(ms)) return;
      const clock = studioClock(ms, timeZone);
      const spots = slot.spots;
      sessions.push({
        id: `${activity.appointmentTypeId}:${slot.calendarId}:${iso}`, activity, iso, ms, calendarId: slot.calendarId,
        date: clock.date, start: clock.minutes,
        spots: typeof spots === "number" && Number.isFinite(spots) ? spots : null,
      });
    });
  }
  return sessions.sort((a, b) => a.ms - b.ms || a.activity.title.localeCompare(b.activity.title));
}

/** The initial view adds the next day with openings when today is quiet. */
export function daysToShow(days: ReadonlyMap<string, CalendarSession[]>, today: string, pickedDate: string | null): string[] {
  if (pickedDate) return [pickedDate];
  const hasOpening = (session: CalendarSession) => session.spots !== null && session.spots > 0;
  if ((days.get(today) ?? []).filter(hasOpening).length > 3) return [today];
  const next = [...days.keys()].sort().find(date => date > today && days.get(date)?.some(hasOpening));
  return next ? [today, next] : [today];
}

/** Acuity's scheduler keeps a chosen time only on its session URL. */
export function sessionBookingUrl(session: CalendarSession, city: HomepageCity): string {
  if (session.activity.isSeries && session.activity.bookingUrl) return session.activity.bookingUrl;
  const calendar = session.calendarId;
  const zone = STUDIO_LOCATIONS[city].timeZone;
  const url = new URL(eventBookingUrl(session.activity.appointmentTypeId, studioOffsetTime(session.ms, zone), calendar));
  // Acuity otherwise labels the selected wall-clock time in the visitor's zone.
  url.searchParams.set("timezone", zone);
  return url.toString();
}

/** "2026-12-12T15:30:00-06:00" for a moment, in the studio's time zone. */
export function studioOffsetTime(ms: number, timeZone: string): string {
  const { date, minutes } = studioClock(ms, timeZone);
  const local = Date.parse(`${date}T${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}:00Z`);
  const offset = Math.round((local - ms) / 60000);
  const sign = offset < 0 ? "-" : "+";
  const abs = Math.abs(offset);
  return `${date}T${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}:00${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}
