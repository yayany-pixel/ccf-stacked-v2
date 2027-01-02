import type { Metadata } from "next";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { LEADERS } from "./board";
import { priceOf, type StudioSchedule } from "./schedule";

/** Search titles and descriptions. Prices come from Acuity; if it is silent they are left out. */
export function homeMetadata(schedule: StudioSchedule): Metadata {
  const { city } = schedule, { label } = STUDIO_LOCATIONS[city];
  const price = (index: number) => {
    const leader = LEADERS[city][index], item = schedule.classes.find(entry => entry.id === leader.id && leader.still.test(entry.title));
    if (!item || item.price === null) return "";
    const { amount, covers } = priceOf(item);
    return covers === "for two" ? ` ${amount} for two` : ` ${amount}`;
  };
  const title = city === "chicago" ? "Pottery Classes in Chicago, BYOB | Color Cocktail Factory" : "Pottery Classes in Eugene, OR | Color Cocktail Factory";
  const description = city === "chicago"
    ? `Beginner pottery classes in Pilsen, Chicago. Wheel throwing${price(1)}, date night${price(0)}. Clay, tools and teaching included. BYOB. See this week's times.`
    : `Pottery classes in Eugene: beginner wheel${price(1)}, date night${price(0)}, handbuilding. Clay and tools included, BYOB. ${STUDIO_LOCATIONS.eugene.streetAddress}. See times and book.`;
  const url = city === "chicago" ? "https://colorcocktailfactory.com/" : "https://colorcocktailfactory.com/eugene";
  const images = [{ url: "/images/brand/short-arms-share.png", width: 1200, height: 630, alt: "Two dinosaurs sharing one pottery wheel" }];
  return {
    title: { absolute: title }, description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", siteName: "Color Cocktail Factory", images },
    twitter: { card: "summary_large_image", title, description, images: images.map(image => image.url) },
  };
}
