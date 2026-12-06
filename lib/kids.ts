import type { Metadata } from "next";
import type { CityParam } from "./config";
import { STUDIO_LOCATIONS } from "./locations";

export const KIDS_PHOTO = "/images/classes/chicago-kids-wheel-hands.webp";
export function kidsPagePhoto(_city?: CityParam, birthday = false) {
  return {
    url: birthday ? "/images/classes/chicago-kids-bowl-on-bat.jpg" : KIDS_PHOTO,
    width: 1536, height: 1024, wide: false,
    alt: birthday
      ? "A child holding a freshly thrown clay bowl on a pottery bat, with their face outside the frame"
      : "A child’s clay-covered hands shaping a small bowl on a pottery wheel",
    caption: birthday ? "Class illustration of a freshly thrown bowl." : "Class illustration of children’s wheel throwing.",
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
