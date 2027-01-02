import type { Metadata } from "next";
import type { CityParam } from "./config";
import { STUDIO_LOCATIONS } from "./locations";
import { has, type StudioSchedule } from "./studio/schedule";
import { FIRST_POTTERY_PHOTOS } from "./workshopPhotos";

export const KIDS_PHOTO = "/images/classes/chicago-kids-wheel-hands.webp";
export function kidsPagePhoto(city?: CityParam, birthday = false) {
  if (city === "eugene" && !birthday) {
    const photo = FIRST_POTTERY_PHOTOS.eugene;
    return {
      url: photo.path, width: photo.width, height: photo.height, wide: false,
      alt: photo.alt,
      caption: "Wheel throwing at the Eugene studio.",
    };
  }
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
/** The children's classes on sale in one studio, or null when Acuity has none or did not answer. */
export const kidsSchedule = (schedule: StudioSchedule | null): StudioSchedule | null => {
  const classes = schedule?.verified ? schedule.classes.filter(item => has(item, "kids")) : [];
  return schedule && classes.length ? { ...schedule, classes } : null;
};
export function kidsMetadata(city: CityParam, birthday: boolean): Metadata {
  const label = STUDIO_LOCATIONS[city].label;
  const eugeneClasses = city === "eugene" && !birthday;
  const title = eugeneClasses ? "Kids Pottery Classes in Eugene, OR | Color Cocktail Factory"
    : birthday ? `Kids Pottery Birthday Parties in ${label}` : `Kids Pottery Classes in ${label}`;
  const description = birthday
    ? `A little clay, a lot of birthday imagination. Kids pottery parties in ${city === "chicago" ? "Pilsen, Chicago" : "Eugene, Oregon"} from $350. Clay, tools and instruction included.`
    : eugeneClasses
      ? "Explore planned kids wheel throwing and clay handbuilding at our Eugene studio. See suggested ages, Pacific Time schedules, and how to get class updates."
      : `Kids wheel throwing and parent-and-child clay classes in ${label}. See ages, prices and open dates, or sign up for class announcements.`;
  const url = `https://colorcocktailfactory.com/${city}/kids-${birthday ? "birthday-parties" : "pottery-classes"}`;
  const photo = kidsPagePhoto(city, birthday);
  const image = { url: photo.url, width: photo.width, height: photo.height, alt: photo.alt };
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, type: "website", images: [image] }, twitter: { card: "summary_large_image", title, description, images: [photo.url] } };
}
