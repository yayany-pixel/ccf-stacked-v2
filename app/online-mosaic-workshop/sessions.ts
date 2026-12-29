import { eventBookingUrl } from "@/lib/booking";
import { studioClock, studioOffsetTime } from "@/lib/homepage/calendar";
import { settings, zone, type Kit } from "./kits";

export type Session = { start: number; spots: number | null };
export type Schedule = { sessions: Session[]; unavailable: boolean };
export const deadline = (start: number) => start - settings.leadHours * 3600000;
export const dayKey = (start: number) => studioClock(start, zone).date;

const clock = (timeZone: string) =>
  new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit" });
const central = clock(zone);
const pacific = clock("America/Los_Angeles");
const eastern = clock("America/New_York");
const date = new Intl.DateTimeFormat("en-US", { timeZone: zone, month: "short", day: "numeric" });
const full = new Intl.DateTimeFormat("en-US", {
  timeZone: zone, weekday: "long", month: "long", day: "numeric", year: "numeric",
});

export const timeLabel = (ms: number) => central.format(ms);
export const dayLabel = (ms: number) => full.format(ms);
export const summary = (ms: number) => date.format(ms) + " · " + timeLabel(ms) + " CT";
export const deadlineLabel = (ms: number) => date.format(deadline(ms)) + " at " + timeLabel(deadline(ms)) + " CT";
export const localTimes = (ms: number) => pacific.format(ms) + " Pacific · " + eastern.format(ms) + " Eastern";

export function bookingLink(kit: Kit, session: Session | undefined, now: number) {
  const { appointmentId, calendarId, designParameter } = settings;
  if (!session || deadline(session.start) <= now || session.spots === 0 ||
      !appointmentId || !calendarId || !designParameter) return null;
  const booking = new URL(eventBookingUrl(appointmentId, studioOffsetTime(session.start, zone), calendarId));
  booking.searchParams.set("timezone", zone);
  booking.searchParams.set(designParameter, kit.name);
  return booking.toString();
}
