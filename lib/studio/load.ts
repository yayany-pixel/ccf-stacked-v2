import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { getHomepageData } from "@/lib/homepage/server";
import { packSchedule } from "./pack";
import type { StudioCity, StudioSchedule } from "./schedule";

/**
 * The schedule for a page that is built once and shared by every visitor.
 * When Acuity is unavailable this throws, and Next.js goes on serving the last
 * good page instead of saving one without prices. A deploy has no last page yet,
 * so a build accepts what it gets.
 */
export async function loadSchedule(city: StudioCity): Promise<StudioSchedule> {
  const schedule = packSchedule(await getHomepageData(), city);
  if (!schedule.verified && process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) {
    throw new Error(`The ${city} schedule is incomplete. Keeping the last good page.`);
  }
  return schedule;
}
