import { getActivityPhotoForCity } from "@/lib/classPhotos";
import MetaActivityView from "@/components/MetaActivityView";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { preload } from "react-dom";
import TerrariumArticles from "@/components/TerrariumArticles";
import { activitySources } from "@/lib/activityCalendarSources";
import { timesKey } from "@/lib/activitySchedule";
import { firstTimes } from "@/lib/studio/firstTimes";
import ActivityDetailView from "@/components/ActivityDetailView";
import {
  getActivityDetailBySlug,
  getAllActivitySlugs,
  getAllActivityDetails,
} from "@/lib/activityRegistry";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { getCatalog } from "@/lib/askccf/catalog";
import { getActivityPricing } from "@/lib/pricing";
import { getWorkshopGuidesForActivity } from "@/lib/workshopGuides";
import { getLocalFeaturesForActivity } from "@/lib/localFeatures";
import { getLocalDiscoveryGuidesForActivity } from "@/lib/localDiscovery";

export const revalidate = 120;

export async function generateStaticParams() {
  const slugs = getAllActivitySlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams?: { city?: string; location?: string };
}): Promise<Metadata> {
  const activity = getActivityDetailBySlug(params.slug);

  if (!activity) {
    return {
      title: { absolute: "Activity Not Found | Color Cocktail Factory" },
      description: "This activity could not be found."
    };
  }

  const city = searchParams?.city || searchParams?.location;
  const name = activity.searchTitle ?? activity.heroTitle;
  const fullTitle = `${city === "eugene" ? name.replace("Chicago", "Eugene") : name} | Color Cocktail Factory`;
  const photo = getActivityPhotoForCity(activity, city === "chicago" || city === "eugene" ? city : undefined);
  const photos = [photo, ...(activity.secondaryImage ? [activity.secondaryImage] : [])];
  // The price in the description is the live one, or none at all.
  const datePrice = activity.slug === "date-night-wheel"
    ? (await getActivityPricing(activity, await getCatalog().catch(() => null))).destinations[city === "eugene" ? "eugene" : "chicago"]?.currentPrice : null;
  const description = activity.slug === "date-night-wheel"
    ? `A pottery date night in ${city === "eugene" ? "Eugene, Oregon" : "Pilsen, Chicago"}. ${datePrice ? `$${datePrice} covers two` : "One ticket covers two"}, with clay, tools and step-by-step teaching. Beginners welcome. BYOB. Pick a night and book.`
    : activity.heroDescription;
  const url = `https://colorcocktailfactory.com/activities/${activity.slug}`;

  return {
    title: { absolute: fullTitle },
    description,
    alternates: {
      canonical: url
    },
    openGraph: {
      title: fullTitle,
      description,
      url,
      type: "website",
      images: photos.map(({ path, alt }) => ({ url: path, alt }))
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [{ url: photo.path, alt: photo.alt }]
    }
  };
}

export default async function ActivityPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams?: { city?: string; location?: string };
}) {
  const activity = getActivityDetailBySlug(params.slug);

  if (!activity) {
    notFound();
  }

  // Fetch live Acuity catalog
  let catalog = null;
  try {
    catalog = await getCatalog();
  } catch {
    catalog = null;
  }

  const pricing = await getActivityPricing(activity, catalog);
  // How long it takes, in Acuity's own numbers, so that the page never says "90 to 120 minutes" above a class of 90.
  const minutes = Object.fromEntries((["chicago", "eugene"] as const).flatMap(city => {
    const found = pricing.variants?.length ? null : catalog?.find(item => item.location === city && item.id === String(activity.destinations[city]?.appointmentTypeId))?.durationMinutes;
    return found && found > 0 ? [[city, found]] : [];
  })) as Partial<Record<"chicago" | "eugene", number>>;

  // Get related activities from same or other categories, protecting general audience
  const allActivities = getAllActivityDetails();
  const relatedBase = allActivities
    .filter((a) => a.slug !== activity.slug)
    .filter((a) => {
      // General audience activities should prioritize general audience workshops
      if (!activity.adultThemed && a.adultThemed) return false;
      return true;
    })
    .sort((a, b) => {
      // Prioritize same category, then beginner-friendly
      if (a.category === activity.category && b.category !== activity.category) return -1;
      if (b.category === activity.category && a.category !== activity.category) return 1;
      if (a.beginnerFriendly && !b.beginnerFriendly) return -1;
      if (b.beginnerFriendly && !a.beginnerFriendly) return 1;
      return 0;
    })
    .slice(0, 5);

  const relatedActivities = await Promise.all(
    relatedBase.map(async (related) => {
      const relatedPricing = await getActivityPricing(related, catalog);
      return {
        ...related,
        displayPrice: relatedPricing.displayPrice,
        wasPrice: relatedPricing.wasPrice,
        hasSaleBadge: relatedPricing.hasSaleBadge,
      };
    }),
  );

  const primaryLivePrice =
    pricing.destinations.chicago?.currentPrice ??
    pricing.destinations.eugene?.currentPrice ??
    pricing.destinations.online?.currentPrice ??
    (pricing.variants && pricing.variants.length > 0 ? pricing.variants[0].currentPrice : null);

  // JSON-LD structured data
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "name": activity.title,
        "description": activity.heroDescription,
        "provider": {
          "@type": "LocalBusiness",
          "name": "Color Cocktail Factory",
          "image": "https://colorcocktailfactory.com/apple-touch-icon.png",
          "address": [
            {
              "@type": "PostalAddress",
              "streetAddress": STUDIO_LOCATIONS.chicago.streetAddress,
              "addressLocality": STUDIO_LOCATIONS.chicago.addressLocality,
              "addressRegion": STUDIO_LOCATIONS.chicago.addressRegion,
              "postalCode": STUDIO_LOCATIONS.chicago.postalCode,
              "addressCountry": "US"
            },
            {
              "@type": "PostalAddress",
              "streetAddress": STUDIO_LOCATIONS.eugene.streetAddress,
              "addressLocality": STUDIO_LOCATIONS.eugene.addressLocality,
              "addressRegion": STUDIO_LOCATIONS.eugene.addressRegion,
              "postalCode": STUDIO_LOCATIONS.eugene.postalCode,
              "addressCountry": "US"
            }
          ],
          "telephone": "+1-312-881-9929"
        },
        "category": activity.categoryLabel,
        "offers": {
          "@type": "Offer",
          "availability": "https://schema.org/InStock",
          "priceCurrency": "USD",
          ...(primaryLivePrice !== null ? { price: primaryLivePrice } : {})
        }
      },
      {
        "@type": "FAQPage",
        "mainEntity": activity.faqs.map((faq) => ({
          "@type": "Question",
          "name": faq.q,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": faq.a
          }
        }))
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": "https://colorcocktailfactory.com"
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "Activities",
            "item": "https://colorcocktailfactory.com/activities"
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": activity.title,
            "item": `https://colorcocktailfactory.com/activities/${activity.slug}`
          }
        ]
      }
    ]
  };

  const sources = activitySources(activity.slug, pricing);
  // Ask for the times while the page is still arriving, so that they are there when it wakes up. Not as a <link> in
  // the page: React moves that into the head, and then Next.js no longer finds the top of the page to scroll to.
  if (sources.length > 0) preload(`/api/times/${timesKey(sources)}`, { as: "fetch", crossOrigin: "anonymous" });
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main id="main-content" tabIndex={-1} className="min-h-screen">
        <MetaActivityView
          id={`activity:${activity.slug}`}
          name={activity.title}
          price={primaryLivePrice ?? undefined}
        />
        <ActivityDetailView
          activity={activity}
          minutes={minutes}
          photosByCity={{
            chicago: getActivityPhotoForCity(activity, "chicago"),
            eugene: getActivityPhotoForCity(activity, "eugene"),
          }}
          pricing={pricing}
          calendarSources={sources}
          firstTimes={sources.length && !pricing.variants?.length ? firstTimes(sources) : undefined}
          terrariumArticles={["terrarium", "date-night-terrarium"].includes(activity.slug) ? <TerrariumArticles /> : null}
          relatedActivities={relatedActivities}
          relatedGuides={getWorkshopGuidesForActivity(activity.slug).map(({ slug, title, description }) => ({ slug, title, description }))}
          relatedLocalGuides={[
            ...getLocalDiscoveryGuidesForActivity(activity.slug),
            ...getLocalFeaturesForActivity(activity.slug),
          ].map(({ slug, title, description, city }) => ({ slug, title, description, city }))}
          initialCity={(searchParams?.city || searchParams?.location) === "eugene" ? "eugene" : (searchParams?.city || searchParams?.location) === "chicago" ? "chicago" : undefined}
        />
      </main>
    </>
  );
}
