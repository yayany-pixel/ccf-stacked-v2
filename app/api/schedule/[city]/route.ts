import { getHomepageData } from "@/lib/homepage/server";
import { scheduleCache } from "@/lib/studio/cacheHeaders";
import { packSchedule } from "@/lib/studio/pack";

// The city is part of the path because Netlify's cache ignores a city in the query.
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: { city: string } }) {
  if (params.city !== "chicago" && params.city !== "eugene") return Response.json({ error: "Unknown studio" }, { status: 404 });
  const schedule = packSchedule(await getHomepageData(), params.city);
  // A failed Acuity request must not be handed to everyone who asks next.
  return Response.json(schedule, { headers: scheduleCache(schedule.verified) });
}
