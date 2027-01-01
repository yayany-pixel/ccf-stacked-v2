import { ChicagoWeek } from "@/components/ChicagoWeek";
import PotteryDateFeature from "@/app/online-pottery-date-night/WorkshopFeature";
import MosaicTrivetFeature from "@/app/online-mosaic-workshop/WorkshopFeature";
import MosaicFrameFeature from "@/app/online-mosaic-frame-workshop/WorkshopFeature";
import BonsaiFeature from "@/app/online-bonsai-workshop/WorkshopFeature";
import WorkshopFeature from "@/app/online-terrarium-workshop/WorkshopFeature";
import { guideNav } from "@/components/StudioGuide";
import { studioMonths } from "@/lib/chicagoDates";
import type { Metadata } from "next";
import Link from "next/link";
import { getEventsSnapshot, type NormalizedEvent } from "@/lib/eventsAPI";
import type { HomepageData } from "@/lib/homepage/types";
import { ACUITY_EVENTS_HREF } from "@/lib/constants";
import GlassCard from "@/components/ui/GlassCard";
import Reveal from "@/components/motion/Reveal";
import ButtonPill from "@/components/ui/ButtonPill";
import { EVENT_PAGE_SIZE, filterListedEvents, formatListedEvent } from "@/lib/eventListing";
import EventsGrid from "@/components/EventsGrid";
import { ACUITY_BOOKING_URL, cityBookingUrl } from "@/lib/booking";
import { CLASS_FILTERS } from "@/lib/workshopFilters";

// Force dynamic rendering - don't pre-render at build time
export const dynamic = 'force-dynamic';
export const revalidate = 60; // Revalidate every 60 seconds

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

/**
 * Server component that displays upcoming events from the public Acuity schedule
 * Automatically revalidates every 60 seconds
 */
export default async function EventsPage({ searchParams }: { searchParams: { booking?: string; city?: string; category?: string; page?: string; when?: string; byob?: string; audience?: string; budget?: string; q?: string } }) {
  let events: NormalizedEvent[] = [];
  let catalogData: HomepageData | undefined;
  let error: string | null = null;

  try {
    const snapshot = await getEventsSnapshot(60);
    events = snapshot.events;
    catalogData = snapshot.data;
    if (catalogData.availabilityState === "unavailable") error = "The schedule is temporarily unavailable. Class prices remain available; check current dates in Acuity.";
  } catch (e) {
    error = "The schedule is temporarily unavailable. You can still view dates and book directly in Acuity.";
    console.error("Error fetching events:", e);
  }

  const cityOptions = ["Chicago", "Eugene", "Virtual"];
  const categoryOptions = CLASS_FILTERS.filter(category => category !== "All classes");
  const requestedCity = typeof searchParams.city === "string" ? searchParams.city.toLowerCase() : "";
  const selectedCity = cityOptions.find(city => city.toLowerCase() === requestedCity) ?? "all";
  const scheduler = selectedCity === "all" ? ACUITY_BOOKING_URL :
    cityBookingUrl(selectedCity === "Virtual" ? "online" : selectedCity.toLowerCase());
  const scheduleLabel = selectedCity === "all" ? "all classes" : selectedCity === "Virtual" ? "online classes" : selectedCity + " classes";
  const selectedCategory = searchParams.category || "all";
  const eventFilters = { when: searchParams.when || "any", byob: searchParams.byob || "0", audience: searchParams.audience || "any", budget: searchParams.budget || "0", q: searchParams.q || "" };
  const matchingEvents = filterListedEvents(events ?? [], selectedCity, selectedCategory, eventFilters);
  const pageSize = EVENT_PAGE_SIZE;
  const pageCount = Math.max(1, Math.ceil(matchingEvents.length / pageSize));
  const requestedPage = Number.parseInt(searchParams.page ?? "1", 10) || 1;
  const currentPage = Math.min(pageCount, Math.max(1, requestedPage));
  const pageEvents = matchingEvents.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const now = new Date();
  const listedEvents = pageEvents.map(event => formatListedEvent(event, now));

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen">
      {/* Header */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Reveal variant="fade-up">
          <div className="mb-12 text-center">
            <h1 className="mb-4 font-serif text-4xl font-bold text-accent sm:text-5xl">
              Upcoming Events
            </h1>
            {searchParams.booking === "unavailable" && (
              <aside className="mx-auto mb-6 max-w-2xl rounded-xl border border-border bg-surface-secondary p-5">
                <h2 className="text-xl font-semibold">We couldn’t confirm that workshop from this link.</h2>
                <p className="mt-2">Choose a current date below or check {scheduleLabel} directly with the studio.</p>
                <a className="mt-4 inline-block rounded-full bg-accent px-5 py-3 font-semibold text-white" href={scheduler}>
                  See {scheduleLabel} on Acuity
                </a>
                <a className="ml-4 inline-block py-3 underline" href="mailto:support@colorcocktailfactory.com">Contact the studio</a>
              </aside>
            )}
            <p className="mx-auto max-w-2xl text-lg text-primary/70">
              Discover our upcoming pottery, glass, painting, and creative workshops in Chicago, Eugene, and online.
              All skill levels welcome!
            </p>
          </div>
        </Reveal>


        {(selectedCity === "Virtual" || selectedCity === "Chicago") && <PotteryDateFeature />}
        {selectedCity === "Virtual" && <><WorkshopFeature /><BonsaiFeature /><MosaicTrivetFeature /><MosaicFrameFeature /></>}

        {catalogData && currentPage === 1 && !Object.values(searchParams).some(Boolean) &&
          <ChicagoWeek events={events} data={catalogData} now={now} />}

        {(["chicago", "eugene"] as const).map(studio => {
          const months = studioMonths(studio, now);
          const label = studio === "chicago" ? "Chicago" : "Eugene";
          if (searchParams.booking === "unavailable" && selectedCity !== "all" && selectedCity !== label) return null;
          return months.length > 0 && <nav key={studio} aria-label={label + " workshops by month"} className="mb-8 text-center">
            {guideNav(studio)}
            <h2 className="mb-3 font-serif text-2xl">{label} workshops by month</h2>
            <div className="flex flex-wrap justify-center gap-3">{months.map(({ month }) =>
              <Link prefetch={false} key={month} href={"/events/" + studio + "/" + month} className="rounded-full border border-border px-3 py-1 text-sm underline">
                {new Date(month + "-01T12:00Z").toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" })}
              </Link>)}</div>
          </nav>;
        })}

        {/* Error State */}
        {error && (
          <Reveal variant="scale">
            <GlassCard className="mx-auto max-w-2xl p-8 text-center">
              <div className="text-xl font-semibold text-red-800">Unable to Load Events</div>
              <p className="mt-3 text-primary/70">{error}</p>
              <p className="mt-4 text-sm text-primary/60">
                Availability and booking remain available on our scheduling page.
              </p>
              <Link
                href={scheduler}
                className="mt-6 inline-block rounded-full border border-border bg-surface-secondary px-6 py-2 text-sm font-semibold transition hover:bg-surface-secondary"
              >
                View Dates in Acuity
              </Link>
            </GlassCard>
          </Reveal>
        )}

        {/* Empty State */}
        {!error && events && events.length === 0 && (
          <Reveal variant="fade-up" delay={100}>
            <GlassCard className="p-12 text-center">
              <p className="text-primary/70">
                No upcoming events scheduled at this time. Check back soon or{" "}
                <Link href="/chicago" className="text-accent underline hover:text-accent">
                  browse our regular classes
                </Link>
                .
              </p>
            </GlassCard>
          </Reveal>
        )}

        {/* Events Grid with Filters */}
        {catalogData && (
          <EventsGrid catalogData={catalogData} events={listedEvents} totalEvents={matchingEvents.length} cityOptions={cityOptions} categoryOptions={categoryOptions} selectedCity={selectedCity} selectedCategory={selectedCategory} filters={eventFilters} currentPage={currentPage} pageSize={pageSize} />
        )}

        {/* Call to Action */}
        <Reveal variant="fade-up" delay={200}>
          <div className="mt-12 text-center">
            <p className="mb-4 text-primary/60">
              Looking for ongoing classes?
            </p>
            <div className="flex justify-center gap-4">
              <ButtonPill href="/chicago" variant="secondary">
                Chicago Classes
              </ButtonPill>
              <ButtonPill href="/eugene" variant="secondary">
                Eugene Classes
              </ButtonPill>
            </div>
          </div>
        </Reveal>
      </div>
    </main>
  );
}
