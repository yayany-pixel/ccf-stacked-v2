import EventsPage from "@/components/studio/EventsPage";
import type { Studio } from "@/lib/chicagoDates";
import { getPublicEventInventory } from "@/lib/eventsAPI";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { guides, matchesGuide } from "@/lib/visibility";

const MOST = 120;

/** "Today", "Date nights" and the other addresses people search for, one studio at a time. */
export async function StudioGuide({ city, view }: { city: Studio; view: keyof typeof guides }) {
  const { events, checkedAt, catalog, hasSchedule } = await getPublicEventInventory();
  const rows = events.filter(event => matchesGuide(event, city, view, checkedAt)).sort((a, b) => a.startDate.localeCompare(b.startDate));
  return <EventsPage studio={city} title={`${guides[view]} in ${STUDIO_LOCATIONS[city].label}.`} events={catalog && hasSchedule ? rows.slice(0, MOST) : null} now={checkedAt}
    empty="Nothing in this selection yet. Pick another day or month below." more={rows.length > MOST} />;
}
