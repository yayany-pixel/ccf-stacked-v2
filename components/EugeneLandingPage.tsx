import BookingLink from "@/components/BookingLink";
import ActivityCalendar from "@/components/ActivityCalendar";
import { eugeneSources } from "@/lib/activityCalendarSources";
import type { ReactNode } from "react";
import MetaActivityView from "@/components/MetaActivityView";
import GlassCard from "@/components/ui/GlassCard";
import WorkshopCardPhoto from "@/components/WorkshopCardPhoto";
import { appointmentBookingUrl, STUDIO_BOOKING_CALENDARS } from "@/lib/booking";
import type { EugeneLanding } from "@/lib/eugeneLandings";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { breadcrumbJsonLd } from "@/lib/structuredData";

const primary = "btn-interactive inline-flex w-fit items-center justify-center rounded-full px-5 py-3 text-sm font-semibold text-primary shadow-lg shadow-soft";
const secondary = "inline-flex w-fit items-center justify-center rounded-full border border-border bg-surface-secondary px-5 py-3 text-sm font-semibold text-primary hover:underline";

function BookEugene({ id, title, moreDates, analyticsId }: { id: number; title: string; moreDates: boolean; analyticsId?: string }) {
  return (
    <BookingLink
      href={appointmentBookingUrl(id, STUDIO_BOOKING_CALENDARS.eugene)}
      city="Eugene"
      classNameText={title}
      classId={analyticsId ?? String(id)}
      appointmentTypeId={String(id)}
      className={moreDates ? secondary : primary}
      ariaLabel={moreDates ? `More dates in Acuity for ${title}` : `See dates and book ${title}`}
      target="_self"
    >
      {moreDates ? "More dates in Acuity" : "See dates and book"}
    </BookingLink>
  );
}

export default function EugeneLandingPage({ slug, page, children }: { slug: string; page: EugeneLanding; children?: ReactNode }) {
  const studio = STUDIO_LOCATIONS.eugene;
  const sources = eugeneSources(slug, page.appointment, page.cards);
  const hasCalendar = sources.length > 0;
  const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(studio.address)}`;
  const inquiryHref = page.inquiry && `mailto:support@colorcocktailfactory.com?subject=${encodeURIComponent(page.inquiry)}`;
  const browseLabel = page.inquiry ? "Explore project options" : "Compare workshops";
  const breadcrumbs = breadcrumbJsonLd([
    { name: "Eugene Studio", url: "https://colorcocktailfactory.com/eugene" },
    { name: page.heading, url: `https://colorcocktailfactory.com/eugene/${slug}` },
  ]);

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen px-6 pb-20 pt-28 md:pt-32">
      {page.appointment && <MetaActivityView id={`activity:${slug}`} name={page.heading} city="eugene" />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />
      <div className="mx-auto max-w-6xl">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm">
          <a href="/eugene" className="font-semibold underline underline-offset-4">Eugene Studio</a>
          <span aria-hidden="true" className="mx-2">/</span>
          <span aria-current="page">{page.heading}</span>
        </nav>
        <section className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
          <div>
            <h1 className="font-serif text-4xl leading-tight text-primary md:text-6xl">{page.heading}</h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-primary/80">{page.description}</p>
            {page.admission && <p className="mt-3 font-semibold text-primary">{page.admission}</p>}
            <div className="mt-7 flex flex-wrap gap-3">
              {hasCalendar && <a href="#class-calendar" className={primary}>See dates and book</a>}
              {page.appointment ? (
                <BookEugene id={page.appointment} title={page.heading} moreDates={hasCalendar} analyticsId={slug} />
              ) : page.action ? (
                <a href={page.action.href} className={primary}>{page.action.label}</a>
              ) : (
                <a href={inquiryHref || "#workshop-options"} className={hasCalendar ? secondary : primary}>
                  {inquiryHref ? "Email the Eugene studio" : hasCalendar ? browseLabel : "Browse Eugene workshops"}
                </a>
              )}
              {inquiryHref && (
                <a href={page.action ? inquiryHref : "#workshop-options"} className={secondary}>
                  {page.action ? "Email the Eugene studio for a quote" : browseLabel}
                </a>
              )}
            </div>
          </div>
          <WorkshopCardPhoto photo={page.photo} className="aspect-[4/3] rounded-3xl" sizes="(min-width: 768px) 540px, 90vw" />
        </section>

        <ActivityCalendar sources={sources} />
        {children}

        <section className="mt-12 max-w-3xl md:mt-16">
          <h2 className="font-serif text-3xl text-primary md:text-4xl">{page.section}</h2>
          {page.details.map(paragraph => <p key={paragraph} className="mt-4 leading-relaxed text-primary/80">{paragraph}</p>)}
        </section>

        {page.cards?.length ? (
          <section id="workshop-options" className="mt-9 grid scroll-mt-28 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label={browseLabel}>
            {page.cards.map(card => (
              <GlassCard key={card.title} className="flex flex-col items-start p-6">
                <h3 className="font-serif text-xl text-primary">{card.title}</h3>
                <p className="mb-5 mt-2 flex-1 leading-relaxed text-primary/80">{card.description}</p>
                <a href={`/eugene/${card.slug}`} className={secondary} aria-label={`Explore ${card.title}`}>Explore details</a>
              </GlassCard>
            ))}
          </section>
        ) : null}

        <GlassCard className="mt-12 p-6 md:p-8">
          <h2 className="font-serif text-2xl text-primary">Visit the Eugene studio</h2>
          <address className="mt-2 not-italic text-primary/85">{studio.address}</address>
          <p className="mt-2 text-primary/80">{page.inquiry ? "Please use Pacific Time when suggesting an event time." : "The Eugene booking calendar shows times in Pacific Time."}</p>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
            <a href={mapHref} className="underline underline-offset-4">Get directions</a>
            {slug !== "visit" && <a href="/eugene/visit" className="underline underline-offset-4">Arrival and pottery pickup</a>}
            <a href="/eugene#workshops" className="underline underline-offset-4">All Eugene workshops</a>
            <a href="mailto:support@colorcocktailfactory.com" className="underline underline-offset-4">Email the studio</a>
          </div>
        </GlassCard>
      </div>
    </main>
  );
}
