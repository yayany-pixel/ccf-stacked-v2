import type { Metadata } from "next";
import HolidayOverlay from "@/components/HolidayOverlay";
import { getCityByParam } from "@/lib/links";
import { buildCityMetadata } from "@/lib/seo";
import { localBusinessJsonLd } from "@/lib/structuredData";

export async function generateMetadata({
  params
}: {
  params: { city: string };
}): Promise<Metadata> {
  const city = getCityByParam(params.city);
  return buildCityMetadata(city);
}

export default function CityLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: { city: string };
}) {
  const city = getCityByParam(params.city);

  return (
    <>
      <HolidayOverlay />
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd(city)) }}
      />
      {children}
    </>
  );
}
