import { readTimesKey } from "@/lib/activitySchedule";
import { getHomepageData } from "@/lib/homepage/server";
import { scheduleCache } from "@/lib/studio/cacheHeaders";

// The classes are part of the path because Netlify's cache ignores an unknown query.
export const dynamic = "force-dynamic";

/** The schedule of the few classes one page is about. The same page used to download all 200 listings, 900 KB of them. */
export async function GET(_request: Request, { params }: { params: { classes: string } }) {
  const wanted = readTimesKey(decodeURIComponent(params.classes));
  if (!wanted) return Response.json({ error: "Unknown classes" }, { status: 404 });
  const data = await getHomepageData();
  const complete = data.catalogState === "verified" && data.availabilityState === "verified";
  return Response.json({ ...data, activities: data.activities.filter(wanted) }, { headers: scheduleCache(complete) });
}
