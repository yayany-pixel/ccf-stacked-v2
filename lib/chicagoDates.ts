import { localDateAndTime, validDate } from "./askccf/schedule";

const day = 86_400_000;
// Acuity excludes maxDate. Request the following midnight for an inclusive last date.
export function exclusiveEnd(last: string) {
  return new Date(Date.parse(last) + day).toISOString().slice(0, 10);
}

// Always include the current month and the next 18 full months.
export const FUTURE_MONTHS = 18;
function windowEnd(today: string) {
  const [year, month] = today.split("-").map(Number);
  return new Date(Date.UTC(year, month + FUTURE_MONTHS, 0)).toISOString().slice(0, 10);
}
export function chicagoMonths(now = new Date()) {
  return studioMonths("chicago", now);
}

export type Studio = "chicago" | "eugene";
export function studioMonths(studio: Studio, now = new Date()) {
  const today = localDateAndTime(now.toISOString(), studio).date;
  const months = [];
  const end = windowEnd(today);
  for (let first = today; first <= end;) {
    const [year, month] = first.split("-").map(Number);
    const last = new Date(Date.UTC(year, month, 0));
    months.push({ month: first.slice(0, 7), minDate: first, maxDate: last.toISOString().slice(0, 10) });
    first = new Date(last.getTime() + day).toISOString().slice(0, 10);
  }
  return months;
}

// Existing slugs carry the UTC date and the account's local clock.
// Evening classes may be one calendar day earlier in Chicago.
export function eventDateRange(utcDate: string, now = new Date()) {
  if (!validDate(utcDate)) return;
  const stamp = Date.parse(utcDate);
  if (stamp < Date.parse(now.toISOString().slice(0, 10)) ||
      stamp > Date.parse(windowEnd(localDateAndTime(now.toISOString(), "chicago").date)) + day) return;
  return { minDate: new Date(stamp - day).toISOString().slice(0, 10), maxDate: utcDate };
}

export function eventDays(now: Date) {
  // Central can roll into a new month two hours before Pacific.
  const end = windowEnd(localDateAndTime(now.toISOString(), "chicago").date);
  return Math.ceil((Date.parse(end) + day + 8 * 3600000 - now.getTime()) / day);
}
