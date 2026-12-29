import WorkshopFeature from "@/app/online-terrarium-workshop/WorkshopFeature";
import WorkshopCardPhoto from "@/components/WorkshopCardPhoto";
import { getActivityDetailBySlug } from "@/lib/activityRegistry";
import { getActivityPhotoForCity } from "@/lib/classPhotos";
import PaintingCalendar from "@/components/PaintingCalendar";
import ActivityCalendar from "@/components/ActivityCalendar";
import { activitySources } from "@/lib/activityCalendarSources";
import MetaActivityView from "@/components/MetaActivityView";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import SectionBand from "@/components/SectionBand";
import GlassCard from "@/components/ui/GlassCard";
import TagPill from "@/components/ui/TagPill";
import ButtonPill from "@/components/ui/ButtonPill";
import BookingLink from "@/components/BookingLink";
import PrivateEventFormCard from "@/components/PrivateEventFormCard";
import PotteryFinishingSection from "@/components/PotteryFinishingSection";
import { sections, type CityParam, type SectionConfig } from "@/lib/config";
import { cities, getCityByParam, buildBookingLink } from "@/lib/links";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { buildActivityMetadata } from "@/lib/seo";
import { activityJsonLd, faqJsonLd, breadcrumbJsonLd } from "@/lib/structuredData";
import { generateFAQSchema, generateCourseSchema, generateBreadcrumbSchema } from "@/lib/enhancedStructuredData";
import { getClassGiftingContext } from "@/lib/gifts";
import { DATE_NIGHT_PHOTOS } from "@/lib/workshopPhotos";
import { EUGENE_LANDINGS, eugeneLandingMetadata, getEugeneLanding } from "@/lib/eugeneLandings";
import EugeneLandingPage from "@/components/EugeneLandingPage";
import EugeneGiftShop from "@/components/EugeneGiftShop";
import EugeneGroupPricing from "@/components/EugeneGroupPricing";
import TerrariumArticles from "@/components/TerrariumArticles";

const eugeneDateNightCopy = {
  badge: "Wheel throwing for two",
  heroTitle: "Pottery Wheel Date Night",
  heroDescription:
    "Spend a date night at our Eugene pottery studio. You’ll share a wheel, take turns shaping clay, and get hands-on guidance from your instructor. One ticket covers both of you.",
  tags: ["Beginners welcome", "One ticket for two"],
  faqs: [
    {
      q: "Do both people need a ticket?",
      a: "Book one ticket for the two of you. You’ll share a pottery wheel, and clay, tools, and instruction are included."
    },
    {
      q: "Can we come if neither of us has tried pottery?",
      a: "Yes. Your instructor will demonstrate the basics and help each of you when it’s your turn at the wheel."
    },
    {
      q: "Can we keep what we make?",
      a: "You can take your piece home to air-dry as a decorative keepsake, or arrange optional firing and glazing with the studio."
    },
    {
      q: "What should we wear?",
      a: "Wear comfortable clothes you don’t mind getting a little clay on."
    }
  ]
} satisfies Pick<SectionConfig, "badge" | "heroTitle" | "heroDescription" | "tags" | "faqs">;

function isEugeneDateNight(city: CityParam, slug: string) {
  return city === "eugene" && slug === "date-night-wheel";
}

function getSection(city: CityParam, slug: string): SectionConfig | undefined {
  const section = sections.find((s) => s.slug === slug);
  return section && isEugeneDateNight(city, slug) ? { ...section, ...eugeneDateNightCopy } : section;
}

// Only slugs that exist in config are valid routes. Anything else must be a
// real 404 (previously these soft-404'd with a 200 status because the
// streaming boundary committed the response before notFound() ran).
export function generateStaticParams() {
  const activityParams = cities.flatMap((city) =>
    sections.map((section) => ({ city: city.param, slug: section.slug }))
  );
  const localParams = Object.keys(EUGENE_LANDINGS)
    .filter(slug => !sections.some(section => section.slug === slug))
    .map(slug => ({ city: "eugene", slug }));
  return [...activityParams, ...localParams];
}
export const dynamicParams = false;

export async function generateMetadata({
  params
}: {
  params: { city: string; slug: string };
}): Promise<Metadata> {
  const localPage = params.city === "eugene" ? getEugeneLanding(params.slug) : undefined;
  if (localPage) return eugeneLandingMetadata(params.slug, localPage);

  const city = getCityByParam(params.city);
  const section = getSection(city.param, params.slug);
  if (!section) {
    // Ensure the response carries a real 404 status even though this
    // segment streams (a loading.tsx boundary would otherwise commit a
    // 200 before the page body can call notFound()).
    notFound();
  }

  const metadata = buildActivityMetadata(city, section);

  if (isEugeneDateNight(city.param, section.slug)) {
    const title = "Pottery Date Night in Eugene, OR | Color Cocktail Factory";
    const description = "Try wheel throwing together at Color Cocktail Factory in Eugene, Oregon. One ticket covers two people, with clay, tools, and beginner-friendly instruction.";
    return {
      ...metadata,
      title: { absolute: title },
      description,
      openGraph: { ...metadata.openGraph, title, description, images: [DATE_NIGHT_PHOTOS.eugene.path] },
      twitter: { ...metadata.twitter, title, description }
    };
  }

  // The shared activity is canonical for pages that use the same workshop content.
  return {
    ...metadata,
    alternates: {
      canonical:
        section.slug === "gift-cards"
          ? "https://colorcocktailfactory.com/gift-cards"
          : `https://colorcocktailfactory.com/activities/${section.slug}`
    }
  };
}

export default async function DetailPage({ params, searchParams }: {
  params: { city: string; slug: string };
  searchParams?: Record<string, string | string[] | undefined>;
}) {
  const localPage = params.city === "eugene" ? getEugeneLanding(params.slug) : undefined;
  if (localPage) {
    return (
      <EugeneLandingPage slug={params.slug} page={localPage}>
        {params.slug === "gift-cards" && <EugeneGiftShop initialAmount={Number(searchParams?.amount) || 50} />}
        {params.slug === "group-pricing" && <EugeneGroupPricing />}
        {params.slug === "terrarium" && <WorkshopFeature />}
        {params.slug === "terrarium" && <TerrariumArticles />}
      </EugeneLandingPage>
    );
  }

  const city = getCityByParam(params.city);
  const section = getSection(city.param, params.slug);

  if (!section) {
    notFound();
  }

  if (section.slug === "gift-cards") {
    const query = new URLSearchParams();
    for (const [key, values] of Object.entries(searchParams ?? {})) {
      if (typeof values === "string") query.set(key, values);
      else if (values) values.forEach((value) => query.append(key, value));
    }
    query.delete("city");
    query.delete("location");
    const search = query.toString();
    redirect(search ? "/gift-cards?" + search : "/gift-cards");
  }

  const detail = getActivityDetailBySlug(section.slug);
  const eugeneDateNight = isEugeneDateNight(city.param, section.slug);
  const photo = eugeneDateNight ? DATE_NIGHT_PHOTOS.eugene : detail && getActivityPhotoForCity(detail, city.param);
  const booking = buildBookingLink(city, section);
  const sources = activitySources(section.slug, undefined, city.param);
  const bookingStyle = "btn-interactive inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-white/20 border-0 text-primary shadow-lg shadow-soft hover:shadow-soft";
  const studio = STUDIO_LOCATIONS[city.param];
  const giftContext = getClassGiftingContext(section.slug, city.param, [
    city.param,
  ]);
  const related = sections
    .filter((s) => s.id !== section.id)
    .filter((s) => section.relatedSlugs?.includes(s.slug))
    .slice(0, 3);

  // Generate structured data
  const faqSchema = generateFAQSchema(section);
  const courseSchema = generateCourseSchema(city, section);
  const breadcrumbs = generateBreadcrumbSchema([
    { name: "Home", url: "https://colorcocktailfactory.com" },
    { name: city.label, url: `https://colorcocktailfactory.com/${city.param}` },
    { name: section.heroTitle, url: `https://colorcocktailfactory.com/${city.param}/${section.slug}` }
  ]);

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen">
      <MetaActivityView id={`activity:${section.slug}`} name={section.heroTitle} city={city.param} />
      {/* JSON-LD Structured Data */}
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />

      <div className="h-20" />
      <SectionBand section={section}>
        <div className="mx-auto grid max-w-6xl gap-6 px-6 py-10 md:grid-cols-12">
          <div className="md:col-span-7">
            <GlassCard className="p-7">
              <div className="flex flex-wrap items-center gap-2">
                <TagPill>{section.badge}</TagPill>
                {section.tags.slice(0, 5).map((t) => (
                  <TagPill key={t} subtle>
                    {t}
                  </TagPill>
                ))}
              </div>

              <h1 className="mt-5 font-serif text-4xl leading-tight md:text-5xl">{eugeneDateNight || section.heroTitle.includes('Class') || section.heroTitle.includes('Workshop') ? section.heroTitle : `${section.heroTitle} Class`} in {city.label}</h1>

              <p className="mt-4 text-base leading-relaxed text-primary/80">{section.heroDescription}</p>

              <div className="mt-6 flex flex-wrap gap-3">
                {sources.length ? (
                  <a href="#class-calendar" className={bookingStyle}>
                    {eugeneDateNight ? "See dates and book for two" : "See dates and book"}
                  </a>
                ) : <BookingLink
                  href={booking}
                  city={city.label}
                  classNameText={section.heroTitle}
                  classId={section.slug}
                  className={bookingStyle}
                >
                  {eugeneDateNight ? "See dates and book for two" : "Open booking"}
                </BookingLink>}
                {giftContext && (
                  <ButtonPill href={giftContext.href} variant="secondary">
                    🎁 {giftContext.label}
                  </ButtonPill>
                )}
                <ButtonPill href={`/${city.param}/private-parties`} variant="ghost">
                  Private events
                </ButtonPill>
              </div>

              {eugeneDateNight && (
                <div className="mt-8 grid gap-6 border-t border-border pt-6">
                  <div>
                    <h2 className="font-serif text-2xl">What you’ll do on the wheel</h2>
                    <p className="mt-2 leading-relaxed text-primary/80">
                      Learn how to center the clay, open it, and shape the walls of a small vessel. While one of you works at the wheel, the other can watch the technique up close. Then you’ll swap and try it for yourself.
                    </p>
                  </div>
                  <div>
                    <h2 className="font-serif text-2xl">Plan your visit to the Eugene studio</h2>
                    <p className="mt-2 leading-relaxed text-primary/80">
                      The class meets at {studio.address}. All class times are shown in {studio.timeZoneLabel}.
                    </p>
                    <a
                      className="mt-2 inline-block font-semibold underline underline-offset-4"
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(studio.address)}`}
                    >
                      Get directions to the Eugene studio
                    </a>
                  </div>
                </div>
              )}

              <div className="mt-8 border-t border-border pt-6">
                <h2 className="text-sm font-semibold tracking-wide text-primary/85">{eugeneDateNight ? "Date night FAQs" : "Fast FAQs"}</h2>
                <div className="mt-4 grid gap-3">
                  {section.faqs.map((f) => (
                    <details key={f.q} className="group rounded-xl border border-border bg-surface-secondary p-4">
                      <summary className="cursor-pointer list-none text-sm font-semibold text-primary/90">
                        {f.q}
                        <span className="float-right text-primary/50 transition group-open:rotate-45">+</span>
                      </summary>
                      <p className="mt-2 text-sm text-primary/75">{f.a}</p>
                    </details>
                  ))}
                </div>
              </div>
            </GlassCard>
          </div>

          <div className="md:col-span-5">
            <WorkshopCardPhoto photo={photo} className="mb-4 aspect-[4/3] rounded-2xl" sizes="(min-width: 768px) 420px, 90vw" />
            <WorkshopCardPhoto photo={detail?.secondaryImage} className="mb-4 aspect-video rounded-2xl" sizes="(min-width: 768px) 420px, 90vw" />
            {section.slug === "private-parties" ? (
              <PrivateEventFormCard
                city={city}
                timeWindows={[
                  "Sat · 2:30–5:00 PM (Best overall slot)",
                  "Fri · 5:30–7:30 PM (After-work win)",
                  "Sun · 1:00–4:30 PM (Easy daytime)"
                ]}
              />
            ) : (
              <GlassCard className="p-6">
                <div className="rounded-2xl border border-border bg-surface-secondary p-4">
                  <div className="text-sm font-semibold">Quick links</div>
                  <div className="mt-3 grid gap-2">
                    {sources.length > 0 && <a href="#class-calendar" className={bookingStyle + " w-full"}>Open calendar</a>}
                    <BookingLink
                      href={booking}
                      city={city.label}
                      classNameText={section.heroTitle}
                      classId={section.slug}
                      className={sources.length ? "py-2 text-center text-sm font-semibold underline underline-offset-4" : bookingStyle + " w-full"}
                    >
                      {sources.length ? "More dates in Acuity" : "Open calendar"}
                    </BookingLink>
                    {giftContext && (
                      <ButtonPill href={giftContext.href} variant="secondary" full>
                        🎁 {giftContext.label}
                      </ButtonPill>
                    )}
                    {related.map((r) => (
                      <ButtonPill key={r.id} href={`/${city.param}/${r.slug}`} variant="secondary" full>
                        Related: {r.navLabel}
                      </ButtonPill>
                    ))}
                  </div>
                </div>
              </GlassCard>
            )}
          </div>
        </div>
      </SectionBand>

      <ActivityCalendar sources={sources} />
      {city.param === "chicago" && section.slug === "painting" && (
        <details className="mx-auto mb-8 max-w-6xl px-6">
          <summary className="cursor-pointer py-3 font-semibold">Browse more painting dates by month</summary>
          <PaintingCalendar />
        </details>
      )}

      {!eugeneDateNight && (
        <>
          <script
            type="application/ld+json"
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{ __html: JSON.stringify(activityJsonLd(city, section)) }}
          />
          <script
            type="application/ld+json"
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(section.faqs)) }}
          />
          <script
            type="application/ld+json"
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(
                breadcrumbJsonLd([
                  { name: "Home", url: `https://colorcocktailfactory.com/${city.param}` },
                  { name: section.heroTitle, url: `https://colorcocktailfactory.com/${city.param}/${section.slug}` }
                ])
              )
            }}
          />
        </>
      )}

      {["beginner-wheel", "date-night-wheel", "handbuilding"].includes(section.slug) && (
        <div className="mx-auto max-w-6xl px-6 py-6">
          <PotteryFinishingSection />
        </div>
      )}

      {section.slug === "terrarium" && (
        <div className="px-6"><WorkshopFeature /></div>
      )}
      {section.slug === "terrarium" && <TerrariumArticles />}

      <div className="px-6 pb-16">
        <div className="mx-auto max-w-6xl">
          <GlassCard className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold">Explore more</div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/${city.param}`}
                  className="rounded-full border border-border bg-surface-secondary px-4 py-2 text-sm text-primary/85 hover:bg-surface-secondary"
                >
                  Home
                </Link>
                <Link
                  href={`/${city.param}/beginner-wheel`}
                  className="rounded-full border border-border bg-surface-secondary px-4 py-2 text-sm text-primary/85 hover:bg-surface-secondary"
                >
                  Beginner Wheel
                </Link>
                <Link
                  href={`/${city.param}/handbuilding`}
                  className="rounded-full border border-border bg-surface-secondary px-4 py-2 text-sm text-primary/85 hover:bg-surface-secondary"
                >
                  Handbuilding
                </Link>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </main>
  );
}
