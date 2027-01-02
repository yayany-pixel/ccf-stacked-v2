import PotteryDateFeature from "@/app/online-pottery-date-night/WorkshopFeature";
import MosaicTrivetFeature from "@/app/online-mosaic-workshop/WorkshopFeature";
import MosaicFrameFeature from "@/app/online-mosaic-frame-workshop/WorkshopFeature";
import BonsaiFeature from "@/app/online-bonsai-workshop/WorkshopFeature";
import WorkshopFeature from "@/app/online-terrarium-workshop/WorkshopFeature";
import StudioSymbol from "@/components/StudioSymbol";
import WorkshopCardPhoto from "@/components/WorkshopCardPhoto";
import { workshopCover } from "@/lib/homepage/photos";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import GlassCard from "@/components/ui/GlassCard";
import TagPill from "@/components/ui/TagPill";
import Reveal from "@/components/motion/Reveal";
import { COLLECTIONS, getCollectionBySlug, getSectionsForCollection } from "@/lib/collections";
import { getAllEvents, type NormalizedEvent } from "@/lib/eventsAPI";

interface CollectionPageProps {
  params: {
    slug: string;
  };
}

export function generateStaticParams() {
  return COLLECTIONS.map(c => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: CollectionPageProps): Promise<Metadata> {
  const collection = getCollectionBySlug(params.slug);
  if (!collection) return { title: "Collection Not Found" };
  return {
    title: collection.seo.metaTitle,
    description: collection.seo.metaDescription,
    alternates: {
      canonical: `https://colorcocktailfactory.com/collections/${collection.slug}`
    },
    robots: {
      index: collection.slug !== "adults-only"
    },
    openGraph: {
      title: `${collection.title} | Color Cocktail Factory`,
      description: collection.description,
      url: `https://colorcocktailfactory.com/collections/${collection.slug}`,
      type: "website",
      images: [{ url: collection.coverPhoto.path, alt: collection.coverPhoto.alt }],
    },
  };
}

export default async function CollectionDetailPage({ params }: CollectionPageProps) {
  const collection = getCollectionBySlug(params.slug);
  if (!collection) notFound();

  // Load upcoming scheduled events matching this collection
  let upcomingEvents: NormalizedEvent[] = [];
  try {
    const all = await getAllEvents(45);
    upcomingEvents = all.filter(e => {
      // For pottery collection, do not include non-pottery craft categories
      if (collection.slug === "pottery") {
        const nonPotteryCategories = ["Mosaics", "Turkish Lamps", "Candle Making", "Bonsai", "Terrariums", "Glass Art", "Painting", "Soap & Bath", "Watercolor"];
        if (nonPotteryCategories.includes(e.category)) return false;
      }
      const text = `${e.title} ${e.category}`.toLowerCase();
      return collection.filterPattern.test(text);
    });
  } catch (err) {
    console.error("Error loading events for collection:", err);
  }

  // Related base activity sections
  const matchedSections = getSectionsForCollection(collection);

  // Cross-promotion: other popular collections
  const otherCollections = COLLECTIONS.filter(c => c.slug !== collection.slug).slice(0, 3);

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen">
      <section className="border-b-2 border-[#15141a] bg-[#ffc629] px-4 pb-6 pt-2 text-[#15141a] sm:px-6 sm:pb-12">
        <div className="mx-auto max-w-7xl">
          <nav aria-label="Breadcrumb" className="text-sm"><Link href="/collections" className="inline-flex min-h-[44px] items-center underline underline-offset-4">All collections</Link></nav>
          <h1 className="mt-1 font-serif text-5xl sm:text-8xl">{collection.title}</h1>
          <p className="mt-3 max-w-2xl text-lg">{collection.subtitle}</p>
        </div>
      </section>
      {(collection.slug === "online" || collection.slug === "date-night") && <div className="mx-auto max-w-3xl px-4 pt-8 text-center sm:px-6">
        <PotteryDateFeature />
        {collection.slug === "online" && <><WorkshopFeature /><BonsaiFeature /><MosaicTrivetFeature /><MosaicFrameFeature /></>}
      </div>}

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-14">
        <div className="mb-16 grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <h2 className="font-serif text-2xl font-bold text-primary">About This Collection</h2>
            <p className="mt-4 text-base leading-relaxed text-primary/80">
              {collection.longDescription}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-surface-secondary p-6">
            <h3 className="font-serif text-lg font-bold text-accent">{collection.slug === "pottery" ? "What to Expect" : "What’s Included in Every Ticket"}</h3>
            <ul className="mt-4 space-y-3 text-sm text-primary/75">
              {collection.benefits.map((b, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="text-accent mt-0.5">✓</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Upcoming Live Sessions */}
        {upcomingEvents.length > 0 && (
          <section className="mb-16">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <h2 className="font-serif text-3xl font-bold text-primary">Upcoming Dates & Sessions</h2>
                <p className="mt-1 text-sm text-primary/60">
                  Real-time schedule from our Acuity reservation system. Click any date to book direct.
                </p>
              </div>
              <Link
                href="/events"
                className="text-sm font-semibold text-accent hover:text-accent transition"
              >
                View full calendar →
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {upcomingEvents.slice(0, 9).map((event) => {
                const date = new Date(event.startDate);
                const dayStr = date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
                const timeStr = date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

                return (
                  <GlassCard key={event.id} className="p-5 flex flex-col justify-between">
                    <div>
                      {event.imageUrl && (
                        <div className="relative mb-4 aspect-video overflow-hidden rounded-lg">
                          <Image src={event.imageUrl} alt={event.title} fill
                            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                            className="object-cover" />
                        </div>
                      )}
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-accent">
                          📍 {event.city}
                        </span>
                        <TagPill>{event.category}</TagPill>
                      </div>

                      <h3 className="mt-3 font-serif text-lg font-bold text-primary line-clamp-1">
                        {event.title}
                      </h3>

                      <div className="mt-3 flex items-center gap-2 text-sm text-primary/75">
                        <span className="font-medium text-primary">{dayStr}</span>
                        <span>·</span>
                        <span>{timeStr}</span>
                      </div>

                      <div className="mt-2 text-xs text-primary/50">
                        {event.venueName}
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-border flex items-center justify-between">
                      <span className="text-sm font-semibold text-primary">
                        ${event.price}
                      </span>
                      <a
                        href={event.bookingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full bg-surface-secondary px-4 py-1.5 text-xs font-semibold text-accent transition hover:bg-surface-secondary hover:text-accent"
                      >
                        Book Direct
                      </a>
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          </section>
        )}

        {/* Featured Workshops in this Collection */}
        {matchedSections.length > 0 && (
          <section className="mb-16">
            <h2 className="mb-8 font-serif text-3xl font-bold text-primary">
              Signature Experiences in This Collection
            </h2>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {matchedSections.map((section, idx) => (
                <Reveal key={section.id} variant="fade-up" delay={idx * 50}>
                  <Link href={`/activities/${section.slug}`} data-activity={section.slug} data-click-id="class-cover" className="group block h-full">
                    <GlassCard interactive className="flex h-full flex-col justify-between p-6 transition group-hover:border-border">
                      <div>
                        <WorkshopCardPhoto photo={workshopCover({ title: section.heroTitle })} />
                        <div className="text-xs font-semibold uppercase tracking-wider text-accent">
                          {section.badge}
                        </div>
                        <h3 className="mt-2 font-serif text-xl font-bold text-primary group-hover:text-accent">
                          {section.heroTitle}
                        </h3>
                        <p className="mt-3 text-xs leading-relaxed text-primary/70 line-clamp-3">
                          {section.heroDescription}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs font-semibold text-accent">
                        <span>Details & Registration</span>
                        <span>→</span>
                      </div>
                    </GlassCard>
                  </Link>
                </Reveal>
              ))}
            </div>
          </section>
        )}

        {/* Explore Other Collections */}
        <section className="mt-20 border-t border-border pt-12">
          <h2 className="font-serif text-2xl font-bold text-primary">Explore More Collections</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {otherCollections.map((c) => (
              <Link
                key={c.slug}
                href={`/collections/${c.slug}`}
                className="group block rounded-xl border border-border bg-surface-secondary p-5 transition hover:bg-surface-secondary"
              >
                <WorkshopCardPhoto photo={c.coverPhoto} />
                <div className="flex items-center gap-3">
                  <span className="text-3xl"><StudioSymbol symbol={c.icon} /></span>
                  <div>
                    <h3 className="font-serif text-base font-bold text-primary group-hover:text-accent">
                      {c.title}
                    </h3>
                    <p className="mt-1 text-xs text-primary/60 line-clamp-2">
                      {c.subtitle}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
