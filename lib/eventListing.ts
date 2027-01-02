import { differenceInCalendarDays } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import type { NormalizedEvent } from "@/lib/eventsAPI";
import { tidyTitle } from "@/lib/studio/pack";
import { matchesClassFilter, matchesWorkshopDate, isStudioByob, isAdultOnly } from "@/lib/workshopFilters";

export const EVENT_PAGE_SIZE = 48;

export type EventFilters = { when?: string; byob?: string; audience?: string; budget?: string; q?: string };
export function filterListedEvents(events: NormalizedEvent[], city: string, category: string, filters: EventFilters = {}, now = Date.now()) {
  const words = (filters.q || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  return events.filter(event =>
    (city === "all" || event.city.toLowerCase() === city.toLowerCase()) &&
    matchesClassFilter(event, category) &&
    (!filters.when || filters.when === "any" || matchesWorkshopDate(event.startDate, filters.when, now, event.timeZone)) &&
    (filters.byob !== "1" || (event.byob ?? isStudioByob(event))) &&
    (filters.audience !== "adults" || isAdultOnly(event)) &&
    (filters.audience !== "online" || event.city === "Virtual") &&
    (filters.budget !== "1" || (event.price !== null && event.price >= 0 && event.price < 40)) &&
    words.every(word => (event.title + " " + event.description).toLowerCase().includes(word)));
}

export type ListedEvent = NormalizedEvent & {
  /** The class name without the city and the shouting Acuity needs. */
  name: string;
  /** "2027-01-02", "Saturday, January 2", "Tomorrow" */
  date: string;
  day: string;
  near: string | null;
  /** "7:30 PM", and the time zone where the studio is not in Chicago. */
  clock: string;
  zone: string | null;
};

// Compute the labels once on the server so Safari and the server render the same text.
export function formatListedEvent(event: NormalizedEvent, now: Date): ListedEvent {
  const start = new Date(event.startDate), { timeZone } = event;
  const daysAhead = differenceInCalendarDays(toZonedTime(start, timeZone), toZonedTime(now, timeZone));
  const label = (options: Intl.DateTimeFormatOptions) => start.toLocaleString("en-US", { ...options, timeZone }).replace(/\u202f/g, " ");
  return {
    ...event,
    name: tidyTitle(event.title, event.city === "Eugene" ? "eugene" : "chicago"),
    date: start.toLocaleDateString("en-CA", { timeZone }),
    day: label({ weekday: "long", month: "long", day: "numeric" }),
    near: daysAhead === 0 ? "Today" : daysAhead === 1 ? "Tomorrow" : null,
    clock: label({ hour: "numeric", minute: "2-digit" }).replace(":00", ""),
    zone: event.city === "Chicago" ? null : label({ hour: "numeric", timeZoneName: "short" }).split(" ").pop() ?? null,
  };
}
