import { potteryDateKit } from "@/lib/potteryDateKit";
import { chicagoDay } from "@/lib/potteryDateSessions";
import { sessionLabel, sessionTitle } from "@/lib/visibility";
import { relatedSessions } from "@/lib/sessionLinks";
import MetaActivityView from "@/components/MetaActivityView";
import { eventTimeZone } from "@/lib/locations";
import { getCatalog } from "@/lib/askccf/catalog";
import { cache } from "react";
import { catalogBookingUrl, isKitCalendar, meetsBookingNotice } from "@/lib/booking";
import type { Metadata } from "next";
import { notFound, redirect, permanentRedirect } from "next/navigation";
import Link from "next/link";
import NextImage from "next/image";
import { getPublicEventInventory, getEventPage, eventImageSchema, eventLocationSchema, type NormalizedEvent } from "@/lib/eventsAPI";
import WorkshopCardPhoto from "@/components/WorkshopCardPhoto";
import GlassCard from "@/components/ui/GlassCard";
import ButtonPill from "@/components/ui/ButtonPill";
import BookingLink from "@/components/BookingLink";
import ActivityCalendar from "@/components/ActivityCalendar";
import { studioClock } from "@/lib/homepage/calendar";
import TerrariumArticles, { isTerrariumWorkshop } from "@/components/TerrariumArticles";
import { kits as terrariumKits } from "@/app/online-terrarium-workshop/kits";
import Reveal from "@/components/motion/Reveal";

export const dynamic = 'force-dynamic';

const loadEventPage = cache(async (slug: string) => {
  const result = await getEventPage(slug);
  // Route generic schedule links to the single canonical Chicago-local date.
  if (result.event?.appointmentTypeId === potteryDateKit.id && result.event.city === "Virtual") {
    permanentRedirect(potteryDateKit.path + "/" + chicagoDay(result.event.startDate));
  }
  return result;
});
const eventsOrigin = "https://colorcocktailfactory.com/events";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  if (params.slug.startsWith("eventbrite-")) return { title: "Find Current Class Dates", robots: { index: false, follow: true } };
  const { event, classBookingUrl } = await loadEventPage(params.slug);
  if (!event) {
    if (classBookingUrl) return { title: "Class Schedule", robots: { index: false, follow: true } };
    notFound();
  }

  const images = eventImageSchema(event);
  const title = sessionTitle(event);
  const description = [title,event.streetAddress,event.formattedPrice,event.description].filter(Boolean).join(" · ").slice(0, 260);
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: images ? [images].flat() : ["/og-image.jpg"],
      type: "website",
      url: `${eventsOrigin}/${event.slug}`
    },
    alternates: {
      canonical: `${eventsOrigin}/${event.slug}`
    }
  };
}

// Generate JSON-LD for single event
function generateEventSchema(event: NormalizedEvent) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    "name": event.title,
    "description": event.description,
    "startDate": event.startDate,
    "endDate": event.endDate,
    "eventStatus": event.status === 'scheduled' ? "https://schema.org/EventScheduled" : "https://schema.org/EventCancelled",
    "eventAttendanceMode": event.city === "Virtual" ? "https://schema.org/OnlineEventAttendanceMode" : "https://schema.org/OfflineEventAttendanceMode",
    "location": eventLocationSchema(event),
    "image": eventImageSchema(event),
    "organizer": {
      "@type": "Organization",
      "name": "Color Cocktail Factory",
      "url": "https://colorcocktailfactory.com"
    },
    "offers": event.status === "scheduled" && event.price !== null &&
      (event.availability === "bookable" || event.availability === "sold-out") ? {
      "@type": "Offer",
      "url": event.availability === "bookable" ? event.bookingUrl : `${eventsOrigin}/${event.slug}`,
      "price": event.price,
      "priceCurrency": event.currency,
      "availability": event.availability === "bookable" ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
    } : undefined
  };
}

// Format date range for display
function formatEventDateRange(startDate: string, endDate: string, city: string): string {
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (city.toLowerCase() === "virtual" || city.toLowerCase() === "online") {
    const centralDate = start.toLocaleDateString('en-US', {
      timeZone: 'America/Chicago',
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    const centralStart = start.toLocaleTimeString('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
    const centralEnd = end.toLocaleTimeString('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
    const pacificStart = start.toLocaleTimeString('en-US', { timeZone: 'America/Los_Angeles', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
    const pacificEnd = end.toLocaleTimeString('en-US', { timeZone: 'America/Los_Angeles', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
    return `${centralDate} from ${centralStart} to ${centralEnd} (${pacificStart} – ${pacificEnd} Pacific)`;
  }

  const dateOptions: Intl.DateTimeFormatOptions = {
    timeZone: eventTimeZone(city),
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  };

  const timeOptions: Intl.DateTimeFormatOptions = {
    timeZone: eventTimeZone(city),
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short'
  };

  return `${start.toLocaleDateString('en-US', dateOptions)} from ${start.toLocaleTimeString('en-US', timeOptions)} to ${end.toLocaleTimeString('en-US', timeOptions)}`;
}

async function nextKitDates(event: NormalizedEvent, now: number) {
  const day = (offset: number) => new Date(now + offset * 86400000).toISOString().slice(0, 10);
  const inventory = await getPublicEventInventory(String(event.appointmentTypeId),
    { minDate: day(13), maxDate: day(29) }, event.calendarId).catch(() => null);
  return (inventory?.events ?? []).filter(item =>
    item.city === event.city && item.appointmentTypeId === event.appointmentTypeId &&
    item.calendarId === event.calendarId && item.slug !== event.slug && item.status === "scheduled" &&
    item.availability === "bookable" && meetsBookingNotice(item.calendarId, Date.parse(item.startDate), Date.now())
  ).sort((a,b) => Date.parse(a.startDate) - Date.parse(b.startDate)).slice(0, 4);
}

export default async function EventDetailPage({ params }: { params: { slug: string } }) {
  if (params.slug.startsWith("eventbrite-")) {
    const city = params.slug.includes("eugene") ? "eugene" : params.slug.includes("online") ? "online" : "chicago";
    redirect(catalogBookingUrl(await getCatalog(), city, params.slug));
  }
  const { event: original, classBookingUrl } = await loadEventPage(params.slug);
  if (!original) {
    if (classBookingUrl) redirect(classBookingUrl);
    notFound();
  }

  const now = Date.now();
  const pastNotice = original.city !== "Virtual" && isKitCalendar(original.calendarId) &&
    !meetsBookingNotice(original.calendarId, Date.parse(original.startDate), now);
  const event: NormalizedEvent = pastNotice && original.availability !== "sold-out"
    ? { ...original, availability: "closed" } : original;
  // Archive rows can include closed sessions. Only suggest a verified open time.
  const others = pastNotice ? await nextKitDates(event, now) : await relatedSessions(event);
  const next = pastNotice ? others[0] : undefined;
  const eventSchema = generateEventSchema(event);
  const bookingMessages = {
    "sold-out": "This session is sold out.",
    closed: pastNotice ? "Registration closed for this date" : "Registration is closed for this session.",
    unconfirmed: "Booking availability is temporarily unconfirmed. Please check again shortly.",
  };

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen">
      {event.availability === "bookable" && <MetaActivityView id={event.slug} name={event.title} city={event.city === "Virtual" ? "online" : event.city.toLowerCase()} url={event.bookingUrl} price={event.currency === "USD" ? event.price ?? undefined : undefined} />}
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventSchema).replace(/</g, "\\u003c") }}
      />

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Back Link */}
        <Reveal variant="fade-up">
          <Link
            href="/events"
            className="mb-6 inline-flex items-center gap-2 text-sm text-accent hover:text-accent"
          >
            ← Back to all events
          </Link>
        </Reveal>

        {/* Event Header */}
        <Reveal variant="fade-up" delay={100}>
          <GlassCard className="overflow-hidden">
            {/* Event Image */}
            {event.imageUrl && (
              <div className="h-64 overflow-hidden sm:h-96 relative">
                <NextImage
                  src={event.imageUrl}
                  alt={event.title}
                  fill
                  sizes="100vw"
                  priority
                  className="object-cover"
                />
              </div>
            )}
            <WorkshopCardPhoto photo={event.secondaryImage} className="mx-auto mt-4 aspect-video max-w-xl rounded-xl" sizes="(min-width: 640px) 576px, 90vw" />

            <div className="p-8">
              {/* Badges */}
              <div className="mb-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-btn/20 px-4 py-1.5 text-sm font-semibold text-accent">
                  {event.category}
                </span>
                <span className="rounded-full bg-surface-secondary px-4 py-1.5 text-sm font-semibold text-accent">
                  {event.city}
                </span>
                {event.price === 0 && (
                  <span className="rounded-full bg-green-500/20 px-4 py-1.5 text-sm font-semibold text-green-300">
                    Free Event
                  </span>
                )}
              </div>

              {/* Title */}
              <h1 className="mb-4 font-serif text-3xl font-bold text-accent sm:text-4xl">
                {event.title}
                <span className="mt-2 block font-sans text-lg font-medium">{event.city === "Chicago" ? "Pilsen, Chicago" : event.city} · {sessionLabel(event)}</span>
              </h1>

              {/* Event Details */}
              <div className="mb-6 space-y-3 border-b border-border pb-6">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">📅</span>
                  <div>
                    <div className="font-semibold text-primary">Date & Time</div>
                    <div className="text-primary/70">{formatEventDateRange(event.startDate, event.endDate, event.city)}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="text-2xl">📍</span>
                  <div>
                    <div className="font-semibold text-primary">Location</div>
                    <div className="text-primary/70">
                      {event.venueName}<br />
                      {event.streetAddress}<br />
                      {event.addressLocality}, {event.addressRegion} {event.postalCode}
                    </div>
                  </div>
                </div>

                {event.price !== null && (
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">💰</span>
                    <div>
                      <div className="font-semibold text-primary">Price</div>
                      <div className="text-primary/70">
                        {event.formattedPrice || (event.price === 0 ? 'Free' : `$${event.price.toFixed(2)} ${event.ticketUnit || "per ticket"}`)}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="mb-8">
                <h2 className="mb-3 text-xl font-bold text-primary">About This Event</h2>
                <p className="whitespace-pre-line text-primary/80">
                  {event.description}
                </p>
              </div>

              {event.availability !== "bookable" && (
                <p className="mb-4 font-semibold text-primary" role="status">{bookingMessages[event.availability]}</p>
              )}
              <div className="flex flex-col gap-4 sm:flex-row">
                {event.availability === "bookable" && <BookingLink
                  href={event.bookingUrl}
                  city={event.city}
                  classNameText={event.title}
                  classId={event.slug}
                  className="btn-interactive inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-white/20 flex-1 border-0 text-primary shadow-lg shadow-soft hover:shadow-soft"
                >
                  Book This Event →
                </BookingLink>}
                <ButtonPill
                  href={event.availability === "bookable"
                    ? event.city === "Virtual" ? "/events?city=Virtual" : `/${event.city.toLowerCase()}`
                    : next ? "/events/" + next.slug
                    : pastNotice && event.detailUrl ? event.detailUrl + "#class-calendar"
                    : "/events?" + new URLSearchParams({ city: event.city, q: event.title }).toString()}
                  variant="secondary"
                >
                  {event.availability === "bookable" ? `More ${event.city} Classes` : next ? "Next available · " + sessionLabel(next) : "See Other Dates"}
                </ButtonPill>
              </div>

              {/* Source Info */}
              <div className="mt-6 text-sm text-primary/40">
                Booking powered by Acuity Scheduling
              </div>
            </div>
          </GlassCard>
        </Reveal>

        {/* Additional Info */}
        <Reveal variant="fade-up" delay={200}>
          <div className="mt-8 text-center">
            <p className="mb-4 text-primary/60">
              Questions about this event?
            </p>
            <Link
              href="/private-events"
              className="text-accent hover:text-accent underline"
            >
              Contact us about private events
            </Link>
          </div>
        </Reveal>
        {event.city !== "Virtual" && !event.isSeries && event.detailUrl && (
          <ActivityCalendar sources={[{
            city: event.city === "Eugene" ? "eugene" : "chicago",
            offerings: [{ id: event.appointmentTypeId }],
          }]} initialDay={studioClock(Date.parse(event.startDate), event.timeZone).date} />
        )}
        <nav aria-label="More workshop dates" className="my-8 space-y-4">
          {event.detailUrl && <Link className="underline" href={event.detailUrl}>About {event.title} and all dates</Link>}
          {others.length > 0 && <><h2 className="font-serif text-2xl">Other dates in {event.city}</h2>
            <ul className="space-y-3">{others.map(other => <li key={other.slug}><Link prefetch={false} className="underline" href={"/events/"+other.slug}>{sessionLabel(other)}</Link></li>)}</ul></>}
          {event.city === "Chicago" && <Link prefetch={false} className="block underline" href="/events#chicago-week">Next 7 days in Chicago</Link>}
          {event.city !== "Virtual" && <Link className="block underline" href={"/events/"+event.city.toLowerCase()+"/week"}>This week in {event.city}</Link>}
        </nav>
        {(isTerrariumWorkshop(event.title) || terrariumKits.some(kit => kit.appointment === event.appointmentTypeId)) && <TerrariumArticles />}
      </div>
    </main>
  );
}
