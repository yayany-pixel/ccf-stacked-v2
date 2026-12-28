import { getHomepageData } from "@/lib/homepage/server";

// Only complete snapshots may be cached. A failed first request must not
// become a static response that every visitor receives on their next retry.
export const revalidate = 0;

export async function GET() {
  const data = await getHomepageData();
  const complete = data.catalogState === "verified" && data.availabilityState === "verified";
  return Response.json(data, {
    headers: { "Cache-Control": complete ? "public, max-age=60, s-maxage=120" : "no-store" },
  });
}
