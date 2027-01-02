import { localDateAndTime } from "@/lib/askccf/schedule";
import { chatPricing, getBookableSlotsInRange, getCatalog, getPublicClassSchedule, type PublicClassSlot } from "@/lib/askccf/catalog";
import { AVAILABILITY_WINDOW_DAYS, buildHomepageData } from "./data";
import type { HomepageData } from "./types";

function slotKey(slot: PublicClassSlot) {
  return `${slot.appointmentTypeID}:${slot.calendarID}:${Date.parse(slot.time)}`;
}

export async function getHomepageData(): Promise<HomepageData> {
  // The single 60-day availability lookup can time out on busy calendars.
  // Reuse the short, cached date ranges used on Events. A missing range
  // fails the whole lookup so no partial month ever looks empty.
  const now = new Date();
  const end = new Date(now.getTime() + AVAILABILITY_WINDOW_DAYS * 86_400_000);
  const range = {
    minDate: localDateAndTime(now.toISOString(), "eugene").date,
    maxDate: localDateAndTime(end.toISOString(), "chicago").date,
  };
  const [catalog, bookable, schedule] = await Promise.allSettled([
    getCatalog({ timeoutMs: 12_000 }),
    getBookableSlotsInRange(range),
    getPublicClassSchedule(AVAILABILITY_WINDOW_DAYS, true, { range, timeoutMs: 12_000 }),
  ]);
  const soldOut = schedule.status === "fulfilled" ? schedule.value.filter(slot => slot.slotsAvailable === 0) : [];
  const soldOutKeys = new Set(soldOut.map(slotKey));
  const data = buildHomepageData(
    // Date Night Candle Making states that one ticket covers two on our own class
    // page, not in Acuity. Cleo already reads it; the homepage now agrees with her.
    catalog.status === "fulfilled" ? catalog.value.map(item => ({ ...item, pricing: chatPricing(item) })) : null,
    bookable.status === "fulfilled" ? [...bookable.value.filter(slot => !soldOutKeys.has(slotKey(slot))), ...soldOut] : null,
  );
  // Touch-n-Clay PlayDay is a private event, not a homepage workshop.
  // Filter after building the data so both live and fallback catalogs exclude it.
  return {
    ...data,
    activities: data.activities.filter(activity => activity.appointmentTypeId !== 97799262),
  };
}
