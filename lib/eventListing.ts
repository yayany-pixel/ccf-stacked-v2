import { differenceInCalendarDays } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import type { NormalizedEvent } from "@/lib/eventsAPI";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { matchesClassFilter, matchesWorkshopDate, isStudioByob, matchesWorkshopAudience } from "@/lib/workshopFilters";

export const EVENT_PAGE_SIZE = 48;

export type EventFilters = { when?: string; byob?: string; audience?: string; budget?: string; q?: string };
export function filterListedEvents(events: NormalizedEvent[], city: string, category: string, filters: EventFilters = {}, now = Date.now()) {
  const words = (filters.q || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  return events.filter(event =>
    (city === "all" || event.city.toLowerCase() === city.toLowerCase()) &&
    matchesClassFilter(event, category) &&
    (!filters.when || filters.when === "any" || matchesWorkshopDate(event.startDate, filters.when, now, event.timeZone)) &&
    (filters.byob !== "1" || (event.byob ?? isStudioByob(event))) &&
    matchesWorkshopAudience(event, filters.audience) &&
    (filters.audience !== "online" || event.city === "Virtual") &&
    (filters.budget !== "1" || (event.price !== null && event.price >= 0 && event.price < 40)) &&
    words.every(word => (event.title + " " + event.description).toLowerCase().includes(word)));
}

export type ListedEvent = NormalizedEvent & {
  dateGroup: string;
  timelineDate: string;
  gridDate: string;
};

// Compute the labels once on the server so Safari and the server render the same text.
export function formatListedEvent(event: NormalizedEvent, now: Date): ListedEvent {
  const start = new Date(event.startDate);
  const { timeZone } = event;
  const daysAhead = differenceInCalendarDays(toZonedTime(start, timeZone), toZonedTime(now, timeZone));

  let dateGroup = start.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone });
  if (daysAhead === 0) dateGroup = "Today";
  else if (daysAhead === 1) dateGroup = "Tomorrow";
  else if (start.getTime() < now.getTime() + 7 * 86400000) dateGroup = "This Week";

  const dayOptions = { weekday: "short", month: "short", day: "numeric" } as const;
  const timeOptions = { hour: "numeric", minute: "2-digit", timeZoneName: "short" } as const;
  const localTime = (zone: string) => start.toLocaleTimeString("en-US", { ...timeOptions, timeZone: zone });
  const gridTime = event.city === "Virtual"
    ? localTime(timeZone) + " / " + localTime(STUDIO_LOCATIONS.eugene.timeZone)
    : localTime(timeZone);
  return {
    ...event,
    dateGroup,
    timelineDate: start.toLocaleString("en-US", { ...dayOptions, ...timeOptions, timeZone }),
    gridDate: start.toLocaleDateString("en-US", { ...dayOptions, timeZone }) + " at " + gridTime,
  };
}
