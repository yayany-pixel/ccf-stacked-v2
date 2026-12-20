import { getPublicClassSchedule, type CatalogClass } from "@/lib/askccf/catalog";
import { eventDays, studioMonths } from "@/lib/chicagoDates";
import { buildEventsFromCatalog, mergeEventAvailability } from "@/lib/eventsAPI";
import { STUDIO_BOOKING_CALENDARS } from "@/lib/booking";

export const vanGoghId = 101137400;

// Scheduled sessions are public even when checkout has not opened yet.
// The second feed is used solely to select a safe Acuity destination.
export async function vanGoghSessions(catalog: CatalogClass[], now: Date) {
  const months = studioMonths("chicago", now);
  const query = {
    appointmentTypeId: String(vanGoghId),
    timeoutMs: 8000,
    range: { minDate: months[0].minDate, maxDate: months[months.length - 1].maxDate },
  };
  const [schedule, checkout] = await Promise.all([
    getPublicClassSchedule(60, true, query).catch(() => null),
    getPublicClassSchedule(60, false, query).catch(() => null),
  ]);
  const workshop = catalog.filter(row => Number(row.id) === vanGoghId);
  const days = eventDays(now);
  const listed = buildEventsFromCatalog(workshop, schedule, now, days, true).events;
  const open = buildEventsFromCatalog(workshop, checkout, now, days).events;
  return mergeEventAvailability(listed, open, checkout !== null)
    .filter(event => event.city === "Chicago" && event.calendarId === STUDIO_BOOKING_CALENDARS.chicago &&
      event.status === "scheduled" && Date.parse(event.startDate) > now.getTime())
    .sort((a, b) => Date.parse(a.startDate) - Date.parse(b.startDate));
}
