import { eventBookingUrl, STUDIO_BOOKING_CALENDARS } from "@/lib/booking";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { matchesHomepageFilter, type HomepageFilter } from "./data";
import { workshopCategory } from "./artwork";
import type { HomepageActivity, HomepageCity } from "./types";

/**
 * Week calendar on the homepage. Everything here works on studio wall-clock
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

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const short = (name: string) => name.slice(0, 3);

/** "2:30" inside a time-of-day row, "2:30 PM" elsewhere. */
export function clockLabel(minutes: number, suffix = false): string {
  const h = Math.floor(minutes / 60), m = minutes % 60;
  return `${h % 12 || 12}:${pad(m)}${suffix ? (h >= 12 ? " PM" : " AM") : ""}`;
}
/** "December 7–13", "Dec 28 – Jan 3" */
export function weekRange(monday: string, long = false): string {
  const a = parseDay(monday), b = parseDay(addDays(monday, 6));
  const name = (d: Date) => long ? MONTHS[d.getUTCMonth()] : short(MONTHS[d.getUTCMonth()]);
  return a.getUTCMonth() === b.getUTCMonth()
    ? `${name(a)} ${a.getUTCDate()}–${b.getUTCDate()}`
    : `${name(a)} ${a.getUTCDate()} – ${name(b)} ${b.getUTCDate()}`;
}
export function dayLabel(day: string, long = true): string {
  const d = parseDay(day), name = DAYS[weekday(day) - 1];
  return `${long ? name : short(name)}, ${short(MONTHS[d.getUTCMonth()])} ${d.getUTCDate()}`;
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
      if (slot.calendarId !== STUDIO_BOOKING_CALENDARS[city]) return;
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

/** Same class, same time of day → one tile with several start times. */
export function groupForBand<T extends CalendarSession>(sessions: T[], band: TimeBand): { activity: HomepageActivity; sessions: T[] }[] {
  const groups = new Map<number, { activity: HomepageActivity; sessions: T[] }>();
  for (const session of sessions) {
    if (session.start < band.from || session.start >= band.to) continue;
    const key = session.activity.appointmentTypeId;
    if (!groups.has(key)) groups.set(key, { activity: session.activity, sessions: [] });
    groups.get(key)!.sessions.push(session);
  }
  return [...groups.values()].sort((a, b) => a.sessions[0].start - b.sessions[0].start || a.activity.title.localeCompare(b.activity.title));
}

/** Shorter name for a calendar tile; the full name stays in the class panel. */
export function tileTitle(activity: HomepageActivity): string {
  const cleaned = activity.title
    .replace(/\s*\((?:groupon|[^)]*accepted)[^)]*\)/gi, "")
    .replace(/\s*[-–—:|]\s*(?:chicago|eugene|pilsen)\s*$/i, "")
    .replace(/^(?:chicago|eugene)\s*[:\-–]\s*/i, "")
    .replace(/\s+/g, " ").trim();
  return cleaned || activity.title;
}

/** "$35", "$55 for two"; null price → empty (shown at checkout). */
export function tilePrice(activity: HomepageActivity): string {
  if (activity.currentPrice === null) return "";
  const amount = "$" + activity.currentPrice.toFixed(2).replace(/\.00$/, "");
  return activity.priceUnit === "for two" ? `${amount} for two` : amount;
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

/* ---------- colours: glaze tints per craft, kept inside the cobalt-and-clay palette ---------- */

export const CRAFT_GLAZE: Record<string, { name: string; tint: string; edge: string; dot: string }> = {
  "Wheel throwing": { name: "Pottery wheel", tint: "#f6ebe4", edge: "#e2c6b6", dot: "#b4643f" },
  Handbuilding: { name: "Handbuilding", tint: "#e8f0eb", edge: "#c3d7ca", dot: "#4f8a73" },
  "Pottery painting": { name: "Pottery painting", tint: "#efedf7", edge: "#d4cee8", dot: "#6858a8" },
  Painting: { name: "Painting", tint: "#efedf7", edge: "#d4cee8", dot: "#6858a8" },
  "Glass & lamps": { name: "Glass & lamps", tint: "#e8eff8", edge: "#c5d4e8", dot: "#254c88" },
  Plants: { name: "Plants", tint: "#edf2e4", edge: "#cfdbbb", dot: "#5b7c34" },
  Candles: { name: "Candles", tint: "#f7f0df", edge: "#e4d3aa", dot: "#a17a24" },
  "Soap & bath": { name: "Soap & bath", tint: "#f6ebf1", edge: "#e2c9d7", dot: "#9c5a79" },
  "Creative workshop": { name: "Creative workshop", tint: "#f1f1ec", edge: "#dad9cf", dot: "#77756a" },
};
export function craftGlaze(activity: HomepageActivity) {
  return CRAFT_GLAZE[workshopCategory(activity)] ?? CRAFT_GLAZE["Creative workshop"];
}
