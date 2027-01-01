import { getActivityPhotoForCity } from "@/lib/classPhotos";
import MetaActivityView from "@/components/MetaActivityView";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TerrariumArticles from "@/components/TerrariumArticles";
import { activitySources } from "@/lib/activityCalendarSources";
import ActivityDetailView from "@/components/ActivityDetailView";
import EugeneLandingPage from "@/components/EugeneLandingPage";
import { EUGENE_LANDINGS, eugeneLandingMetadata } from "@/lib/eugeneLandings";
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

  const fullTitle = `${activity.heroTitle} | Color Cocktail Factory`;
  const city = searchParams?.city || searchParams?.location;
  if (activity.slug === "watercolor" && city === "eugene") {
    return eugeneLandingMetadata("paper-pigment", EUGENE_LANDINGS["paper-pigment"]);
  }
  const photo = getActivityPhotoForCity(activity, city === "chicago" || city === "eugene" ? city : undefined);
  const photos = [photo, ...(activity.secondaryImage ? [activity.secondaryImage] : [])];
  const description = activity.slug === "date-night-wheel" && (city === "chicago" || city === "eugene")
    ? `Make something one of a kind at a BYOB pottery date night in ${city === "chicago" ? "Pilsen, Chicago. $55" : "Eugene, Oregon. $50"} for two. Beginners welcome; clay, tools and instruction included.`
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

  // The standalone beginner ticket is Chicago-only. Keep visitors who requested
  // Eugene on the two local watercolor offerings, including before hydration.
  if (activity.slug === "watercolor" && (searchParams?.city || searchParams?.location) === "eugene") {
    return <EugeneLandingPage slug="paper-pigment" page={EUGENE_LANDINGS["paper-pigment"]} />;
  }

  // Fetch live Acuity catalog
  let catalog = null;
  try {
    catalog = await getCatalog();
  } catch {
    catalog = null;
  }

  const pricing = await getActivityPricing(activity, catalog);
  const openStudioMinutes = activity.slug === "open-studio"
    ? catalog?.find(item => item.location === "chicago" && item.id === String(activity.destinations.chicago?.appointmentTypeId))?.durationMinutes
    : null;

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
          activity={openStudioMinutes && openStudioMinutes > 0 ? { ...activity, duration: `${openStudioMinutes} minutes` } : activity}
          photosByCity={{
            chicago: getActivityPhotoForCity(activity, "chicago"),
            eugene: getActivityPhotoForCity(activity, "eugene"),
          }}
          pricing={pricing}
          calendarSources={activitySources(activity.slug, pricing, undefined, catalog)}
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
