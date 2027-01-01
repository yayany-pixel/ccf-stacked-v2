import { settings as mosaic } from "../app/online-mosaic-workshop/kits";
import type { getCatalog } from "./askccf/catalog";
import { isKitCalendar, STUDIO_BOOKING_CALENDARS, STUDIO_KIT_CALENDARS, studioCalendars } from "./booking";
import type { ActivityDefinition } from "./homepage/types";
import { potteryDateKit } from "./potteryDateKit";

type PaidActivity = Pick<ActivityDefinition, "appointmentTypeId" | "title" | "city">;

/** Resolve only the IDs on a payment-verified Acuity appointment. Never use
 * form answers, customer text or a guessed city as analytics metadata. */
export async function resolvePaidActivity(
  typeId: number,
  calendarId: number,
  saved: ActivityDefinition | undefined,
  readCatalog: typeof getCatalog,
): Promise<PaidActivity | null> {
  if (!Number.isSafeInteger(typeId) || typeId <= 0 || !Number.isSafeInteger(calendarId) || calendarId <= 0)
    return null;

  // This dedicated group workshop is intentionally absent from the public
  // Acuity catalog. Its specific registration pair is the only exception.
  if (typeId === mosaic.appointmentId || calendarId === mosaic.calendarId) {
    return typeId === mosaic.appointmentId && calendarId === mosaic.calendarId
      ? { appointmentTypeId: typeId, city: "online", title: "Online Mosaic Workshop" }
      : null;
  }

  // Preserve existing registrations. Kit calendars require a current match,
  // even when an older online listing has no saved calendar restriction.
  const wheel = typeId === potteryDateKit.id;
  if (!wheel && !isKitCalendar(calendarId) && saved && saved.city !== "unknown" &&
      (saved.calendarIds.includes(calendarId) || (saved.calendarIds.length === 0 &&
        (saved.city === "online" || STUDIO_BOOKING_CALENDARS[saved.city] === calendarId)))) {
    return saved;
  }

  // The at-home wheel shares Chicago's kit calendar but is taught online.
  if (wheel && calendarId !== STUDIO_KIT_CALENDARS.chicago) return null;
  const city = wheel ? "online"
    : studioCalendars("chicago").includes(calendarId) ? "chicago"
    : studioCalendars("eugene").includes(calendarId) ? "eugene" : null;
  if (!city || (saved && saved.city !== city)) return null;
  const catalog = await readCatalog({ fresh: true, timeoutMs: 4500 });
  const matches = catalog.filter(c => c.id === String(typeId) && c.location === city &&
    c.calendarIds?.includes(calendarId) && !c.isPrivateSession && !/\bprivate\b/i.test(c.category));
  if (matches.length !== 1) return null;
  const title = matches[0].title;
  if (typeof title !== "string" || !title.trim() || /[@\r\n]/.test(title)) return null;
  return { appointmentTypeId: typeId, city, title: saved?.title || title.trim().slice(0, 100) };
}
