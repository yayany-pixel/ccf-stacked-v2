import type { Metadata } from "next";
import BonsaiFeature from "@/app/online-bonsai-workshop/WorkshopFeature";
import MosaicFrameFeature from "@/app/online-mosaic-frame-workshop/WorkshopFeature";
import MosaicTrivetFeature from "@/app/online-mosaic-workshop/WorkshopFeature";
import PotteryDateFeature from "@/app/online-pottery-date-night/WorkshopFeature";
import TerrariumFeature from "@/app/online-terrarium-workshop/WorkshopFeature";
import { ChicagoWeek } from "@/components/ChicagoWeek";
import EventsBoard from "@/components/studio/EventsBoard";
import { EventDates, EventsTop } from "@/components/studio/EventsPage";
import styles from "@/components/studio/EventsBoard.module.css";
import { ACUITY_EVENTS_HREF } from "@/lib/constants";
import { EVENT_PAGE_SIZE, filterListedEvents, formatListedEvent } from "@/lib/eventListing";
import { getEventsSnapshot } from "@/lib/eventsAPI";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Upcoming Workshops & Events",
  description: "Browse upcoming creative workshops in Chicago & Eugene. Pottery, glass fusion, mosaics, bonsai, painting, and more. Book your spot today!",
  openGraph: {
    title: "Upcoming Creative Workshops | Color Cocktail Factory",
    description: "Join us for hands-on pottery, glass art, mosaics, and more. Expert-guided workshops for all skill levels.",
    type: "website",
    url: "https://colorcocktailfactory.com/events",
    images: ["/og-image.jpg"]
  },
  twitter: {
    card: "summary_large_image",
    title: "Upcoming Workshops | Color Cocktail Factory",
    description: "Browse creative workshops: pottery, glass art, mosaics, and more."
  },
  alternates: {
    canonical: "https://colorcocktailfactory.com/events"
  }
};

type Search = { city?: string; category?: string; page?: string; when?: string; byob?: string; audience?: string; budget?: string; q?: string };

/** Every public session of both studios and online, in the order it happens. */
export default async function EventsPage({ searchParams }: { searchParams: Search }) {
  const snapshot = await getEventsSnapshot(60).catch(error => { console.error("Error fetching events:", error); return null; });
  const closed = !snapshot || snapshot.data.availabilityState === "unavailable";
  const city = ["Chicago", "Eugene", "Virtual"].find(name => name.toLowerCase() === searchParams.city?.toLowerCase()) ?? "all";
  const category = searchParams.category || "all";
  const filters = { when: searchParams.when || "any", byob: searchParams.byob || "0", audience: searchParams.audience || "any", budget: searchParams.budget || "0", q: searchParams.q || "" };
  const matching = filterListedEvents(snapshot?.events ?? [], city, category, filters);
  const pages = Math.max(1, Math.ceil(matching.length / EVENT_PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Number.parseInt(searchParams.page ?? "1", 10) || 1));
  const now = new Date();

  return (
    <main id="main-content" tabIndex={-1}>
      <EventsTop title="Upcoming classes and events." line="Pick an hour." />
      {closed ? <p className={styles.none}>We cannot reach the schedule just now. Acuity has every current date and price. <a href={ACUITY_EVENTS_HREF} className="underline">See classes in Acuity</a></p>
        : <EventsBoard events={matching.slice((page - 1) * EVENT_PAGE_SIZE, page * EVENT_PAGE_SIZE).map(event => formatListedEvent(event, now))} total={matching.length} city={city} category={category} filters={filters} page={page} pageSize={EVENT_PAGE_SIZE}>
          {city === "Virtual" && <div className={styles.features}><PotteryDateFeature /><TerrariumFeature /><BonsaiFeature /><MosaicTrivetFeature /><MosaicFrameFeature /></div>}
        </EventsBoard>}
      {city === "Chicago" && <div className={styles.features}><PotteryDateFeature /></div>}
      {snapshot && page === 1 && !Object.values(searchParams).some(Boolean) && <ChicagoWeek events={snapshot.events} data={snapshot.data} now={now} />}
      <EventDates now={now} />
    </main>
  );
}
