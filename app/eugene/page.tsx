import type { Metadata } from "next";
import HomePageClient from "@/components/HomePageClient";
import HomepageStructuredData from "@/components/HomepageStructuredData";
import { getHomepageData } from "@/lib/homepage/server";
import { FIRST_POTTERY_PHOTOS } from "@/lib/workshopPhotos";

export const revalidate = 120;

const title = "Pottery Classes in Eugene, OR | Color Cocktail Factory";
const description = "Book beginner wheel throwing, handbuilding and pottery date nights at our Eugene studio, 3295 Cross Street. Browse class times in Pacific Time.";
const url = "https://colorcocktailfactory.com/eugene";
const photo = FIRST_POTTERY_PHOTOS.eugene;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: url },
  openGraph: {
    title,
    description,
    url,
    type: "website",
    siteName: "Color Cocktail Factory",
    images: [{ url: photo.path, width: photo.width, height: photo.height, alt: photo.alt }],
  },
  twitter: { card: "summary_large_image", title, description, images: [photo.path] },
};

export default async function EugenePage() {
  const data = await getHomepageData();
  const localData = { ...data, activities: data.activities.filter(activity => activity.city === "eugene") };

  return (
    <>
      <HomepageStructuredData data={localData} eugenePage />
      <HomePageClient initialData={localData} initialCity="eugene" eugenePage />
    </>
  );
}
