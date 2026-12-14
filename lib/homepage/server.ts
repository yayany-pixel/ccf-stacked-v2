import { getCatalog, getPublicClassSchedule } from "@/lib/askccf/catalog";
import { AVAILABILITY_WINDOW_DAYS, buildHomepageData } from "./data";
import type { HomepageData } from "./types";

export async function getHomepageData(): Promise<HomepageData> {
  const [catalog, schedule] = await Promise.allSettled([
    getCatalog(),
    getPublicClassSchedule(AVAILABILITY_WINDOW_DAYS, true),
  ]);
  const data = buildHomepageData(
    catalog.status === "fulfilled" ? catalog.value : null,
    schedule.status === "fulfilled" ? schedule.value : null,
  );
  // Touch-n-Clay PlayDay is a private event, not a homepage workshop.
  // Filter after building the data so both live and fallback catalogs exclude it.
  return {
    ...data,
    activities: data.activities.filter(activity => activity.appointmentTypeId !== 97799262),
  };
}
