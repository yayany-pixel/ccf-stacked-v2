import { getCatalog, getPublicClassSchedule, type PublicClassSlot } from "@/lib/askccf/catalog";
import { AVAILABILITY_WINDOW_DAYS, buildHomepageData } from "./data";
import type { HomepageData } from "./types";

function slotKey(slot: PublicClassSlot) {
  return `${slot.appointmentTypeID}:${slot.calendarID}:${Date.parse(slot.time)}`;
}

export async function getHomepageData(): Promise<HomepageData> {
  const [catalog, bookable, schedule] = await Promise.allSettled([
    getCatalog(),
    getPublicClassSchedule(AVAILABILITY_WINDOW_DAYS, false, { revalidate: 30 }),
    getPublicClassSchedule(AVAILABILITY_WINDOW_DAYS, true),
  ]);
  const soldOut = schedule.status === "fulfilled" ? schedule.value.filter(slot => slot.slotsAvailable === 0) : [];
  const soldOutKeys = new Set(soldOut.map(slotKey));
  const data = buildHomepageData(
    catalog.status === "fulfilled" ? catalog.value : null,
    bookable.status === "fulfilled" ? [...bookable.value.filter(slot => !soldOutKeys.has(slotKey(slot))), ...soldOut] : null,
  );
  // Touch-n-Clay PlayDay is a private event, not a homepage workshop.
  // Filter after building the data so both live and fallback catalogs exclude it.
  return {
    ...data,
    activities: data.activities.filter(activity => activity.appointmentTypeId !== 97799262),
  };
}
