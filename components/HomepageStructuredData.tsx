import { generateLocalBusinessSchema } from "@/lib/enhancedStructuredData";
import { getCityByParam } from "@/lib/links";
import type { StudioCity, StudioSchedule } from "@/lib/studio/schedule";

const SITE = "https://colorcocktailfactory.com";

/**
 * What search engines read about the studio on its homepage: who, where, and
 * which classes have pages of their own. Each dated class is described on its
 * own page, the only place Google reads event markup. Listing 328 of them here
 * added 358 KB to every visit. Opening hours are left out because the ones on
 * file are not when classes run.
 */
export default function HomepageStructuredData({ city, schedule }: { city: StudioCity; schedule: StudioSchedule }) {
  const studios = (city === "eugene" ? ["eugene"] : ["chicago", "eugene"])
    .map(param => ({ ...generateLocalBusinessSchema(getCityByParam(param)), openingHoursSpecification: undefined }));
  const pages = schedule.classes.filter(item => item.href).slice(0, 24);
  const list = {
    "@context": "https://schema.org", "@type": "ItemList", name: `Pottery and craft classes in ${city === "eugene" ? "Eugene" : "Chicago"}`,
    itemListElement: pages.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.title, url: new URL(item.href!, SITE).href })),
  };
  return [studios, ...(pages.length ? [list] : [])].map((data, index) =>
    <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />);
}
