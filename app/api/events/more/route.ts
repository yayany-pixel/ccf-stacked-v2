import { getAllEvents } from "@/lib/eventsAPI";
import { EVENT_PAGE_SIZE, filterListedEvents, formatListedEvent } from "@/lib/eventListing";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const after = query.get("after") ?? "";
  const id = query.get("id") ?? "";
  if (!Number.isFinite(Date.parse(after)) || !id || id.length > 180) {
    return Response.json({ error: "Invalid event cursor" }, { status: 400 });
  }

  const events = filterListedEvents(await getAllEvents(60), query.get("city") ?? "all", query.get("category") ?? "all", { when: query.get("when") ?? undefined, byob: query.get("byob") ?? undefined, audience: query.get("audience") ?? undefined, budget: query.get("budget") ?? undefined, q: query.get("q") ?? undefined });
  // A time and ID cursor still works when an earlier session sells out.
  const start = Date.parse(after);
  const remaining = events.filter(event => {
    const time = Date.parse(event.startDate);
    return time > start || (time === start && event.id.localeCompare(id, "en") > 0);
  });
  const now = new Date();
  return Response.json({
    events: remaining.slice(0, EVENT_PAGE_SIZE).map(event => formatListedEvent(event, now)),
    hasMore: remaining.length > EVENT_PAGE_SIZE,
    total: events.length,
  });
}
