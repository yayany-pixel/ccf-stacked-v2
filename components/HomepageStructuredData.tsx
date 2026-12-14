import { type HomepageData } from "@/lib/homepage/types";
import { generateLocalBusinessSchema } from "@/lib/enhancedStructuredData";
import { getCityByParam } from "@/lib/links";

export default function HomepageStructuredData({ data, eugenePage = false }: { data: HomepageData; eugenePage?: boolean }) {
  const events = data.activities.flatMap(activity => {
    if (!activity.upcomingSessions || activity.upcomingSessions.length === 0) return [];

    return activity.upcomingSessions.map((sessionTime, index) => {
      const cityData = activity.city === "chicago"
        ? { name: "Color Cocktail Factory - Chicago", address: { "@type": "PostalAddress", streetAddress: "1142 W. 18th Street", addressLocality: "Chicago", addressRegion: "IL", postalCode: "60608", addressCountry: "US" } }
        : { name: "Color Cocktail Factory - Eugene", address: { "@type": "PostalAddress", streetAddress: "3295 Cross Street", addressLocality: "Eugene", addressRegion: "OR", postalCode: "97402", addressCountry: "US" } };

      const url = activity.detailUrl ? new URL(activity.detailUrl, "https://colorcocktailfactory.com").href : activity.bookingUrl;
      const price = activity.currentPrice;

      return {
        "@context": "https://schema.org",
        "@type": "Event",
        name: activity.title,
        description: activity.description,
        startDate: sessionTime,
        url,
        image: activity.image?.path ? new URL(activity.image.path, "https://colorcocktailfactory.com").href : "https://colorcocktailfactory.com/og-image.jpg",
        location: activity.city === "online" ? { "@type": "VirtualLocation", url } : { "@type": "Place", ...cityData },
        eventAttendanceMode: activity.city === "online" ? "https://schema.org/OnlineEventAttendanceMode" : "https://schema.org/OfflineEventAttendanceMode",
        offers: price === null ? undefined : {
          "@type": "Offer",
          url,
          price: price,
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
          validFrom: new Date().toISOString(),
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: price,
            priceCurrency: "USD",
            referenceQuantity: {
              "@type": "QuantitativeValue",
              value: activity.priceUnit === "for two" ? 2 : 1,
              unitCode: "C62"
            }
          }
        }
      };
    });
  });

  const eugeneBusiness = generateLocalBusinessSchema(getCityByParam("eugene"));
  const businesses = eugenePage
    ? [{ ...eugeneBusiness, openingHoursSpecification: undefined }]
    : [generateLocalBusinessSchema(getCityByParam("chicago")), eugeneBusiness];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(businesses) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(events).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
