import type { Metadata } from "next";
import type { CityParam } from "./config";
import { STUDIO_LOCATIONS } from "./locations";

export const KIDS_PHOTO = "/images/reusable/ccf-pottery-wheel-clay-vase-hands.webp";
export function kidsPagePhoto(city?: CityParam, birthday = false) {
  if (city === "chicago" && !birthday) {
    return {
      url: "/images/classes/chicago-kids-wheel-throwing.webp",
      width: 1774, height: 887, wide: true,
      alt: "Four children shaping clay at individual pottery wheels in a wide view of the Pilsen studio",
      caption: "Class illustration inspired by our Pilsen studio.",
    };
  }
  return {
    url: KIDS_PHOTO, width: 1536, height: 1024, wide: false,
    alt: "Hands shaping a clay vase on a pottery wheel at Color Cocktail Factory",
    caption: birthday ? "From our pottery studio." : "From our pottery studio. Projects and wheel setup vary by session.",
  };
}
export const KIDS_SCHEDULE = {
  chicago: { day: "Tuesdays", time: "4:30–6:00 PM", zone: "Central", neighborhood: "Pilsen" },
  eugene: { day: "Wednesdays", time: "3:30–5:00 PM", zone: "Pacific", neighborhood: "Eugene" },
} as const;
export const KIDS_FORM_FIELDS = ["form-name", "bot-field", "name", "email", "city", "interest", "ageRange", "details", "consent", "source", "campaign"] as const;
export const KIDS_PARTY_EXTRA_FIELDS = ["phone", "alternateDate", "preferredTime", "ageRange", "adultCount", "referral", "source", "campaign"] as const;
export function isKidsPath(path: string) {
  return path === "/kids" || /^\/(chicago|eugene)\/kids-(birthday-parties|pottery-classes)(\/|$)/.test(path);
}
export function kidsMetadata(city: CityParam, birthday: boolean): Metadata {
  const label = STUDIO_LOCATIONS[city].label;
  const title = birthday ? `Kids Pottery Birthday Parties in ${label}` : `Kids Pottery Classes in ${label}`;
  const description = birthday
    ? `A little clay, a lot of birthday imagination. Kids pottery parties in ${city === "chicago" ? "Pilsen, Chicago" : "Eugene, Oregon"} from $350. Clay, tools and instruction included.`
    : `Explore kids wheel throwing and creative clay classes in ${label}. See our proposed after-school schedule and sign up for class announcements.`;
  const url = `https://colorcocktailfactory.com/${city}/kids-${birthday ? "birthday-parties" : "pottery-classes"}`;
  const photo = kidsPagePhoto(city, birthday);
  const image = { url: photo.url, width: photo.width, height: photo.height, alt: photo.alt };
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, type: "website", images: [image] }, twitter: { card: "summary_large_image", title, description, images: [photo.url] } };
}
