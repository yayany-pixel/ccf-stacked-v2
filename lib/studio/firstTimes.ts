import type { ActivitySource } from "@/lib/activitySchedule";
import { getHomepageData } from "@/lib/homepage/server";
import type { HomepageData } from "@/lib/homepage/types";
import { nextTimes, type NextTimes } from "./nextTimes";

const PATIENCE = 2_500, FRESH = 30_000;
let recent: { at: number; data: Promise<HomepageData> } | undefined;

/** One reading of the schedule serves every class page this server answers in the next half minute. */
function schedule(): Promise<HomepageData> {
  if (!recent || Date.now() - recent.at > FRESH) {
    const reading = { at: Date.now(), data: getHomepageData() };
    recent = reading;
    const forget = () => { if (recent === reading) recent = undefined; };
    reading.data.then(data => { if (data.catalogState !== "verified" || data.availabilityState !== "verified") forget(); }, forget);
  }
  return recent.data;
}

/**
 * The next times of a class, sent along with its page, so that they can be
 * booked before any script has run. The page does not wait for them: they
 * follow in the same answer. Null when Acuity is slow or silent, and then the
 * page asks again by itself.
 */
export async function firstTimes(sources: ActivitySource[]): Promise<NextTimes | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<null>(done => { timer = setTimeout(done, PATIENCE, null); });
  const times = schedule().then(data => data.catalogState === "verified" && data.availabilityState === "verified" ? nextTimes(data, sources, Date.now()) : null, () => null);
  try { return await Promise.race([times, late]); } finally { clearTimeout(timer); }
}
