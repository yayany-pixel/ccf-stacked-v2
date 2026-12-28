import type { Metadata } from "next";
import { terrariumOrigin, terrariumSessions } from "@/lib/terrariumSessions";
import { photoPath } from "./kits";
import Workshop from "./Workshop";

const title = "Online Terrarium Workshop with a Delivered Kit";
const description = "Choose from nine terrarium kits and join Color Cocktail Factory for a live 90-minute workshop. Plants, glassware and standard shipping to the contiguous U.S. included.";
const hero = photoPath + "Glasshouse-Open-Door.jpg";
export const metadata: Metadata = {
  title, description, alternates: { canonical: terrariumOrigin },
  openGraph: { title, description, url: terrariumOrigin, type: "website", images: [{url: hero, alt: "Opening a glasshouse terrarium at a sunlit table"}] },
  twitter: { card: "summary_large_image", title, description, images: [hero] },
};

export default function OnlineTerrarium({searchParams}: {searchParams: {date?: string}}) {
  const selected = terrariumSessions.find(item => !item.slug && item.start.slice(0, 10) === searchParams.date);
  return <Workshop session={selected} />;
}
