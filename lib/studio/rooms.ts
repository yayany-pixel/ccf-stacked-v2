import type { CatalogClass } from "@/lib/askccf/catalog";
import { getAllActivityDetails, type ActivityDetail } from "@/lib/activityRegistry";
import { getActivityPhotoForCity } from "@/lib/classPhotos";
import photos from "@/lib/homepage/process-photos.json";
import { getActivityPricing } from "@/lib/pricing";
import { workshopCraft } from "@/lib/workshopFilters";
import type { IconName } from "./pixels";

export type Work = { slug: string; href: string; title: string; text: string; price: string | null; where: string; photo: { src: string; w: number; h: number; alt: string; pos: string } };
export type Room = { id: string; title: string; icon: IconName; works: Work[] };

/** The ids are the addresses this page has always had, so old links still land in the right place. */
const ROOMS: { id: string; title: string; icon: IconName }[] = [
  { id: "romance-room", title: "For two", icon: "date" },
  { id: "mud-room", title: "On the wheel", icon: "wheel" },
  { id: "by-hand", title: "By hand", icon: "hand" },
  { id: "glass-room", title: "Glass and lamps", icon: "lamp" },
  { id: "paper-pigment", title: "With a brush", icon: "paint" },
  { id: "crush-create", title: "Candles and soap", icon: "candle" },
  { id: "roots-room", title: "Plants", icon: "plant" },
  { id: "family", title: "With children", icon: "kids" },
  { id: "october", title: "For October", icon: "pumpkin" },
  { id: "after-dark", title: "21 and over", icon: "more" },
];
const OCTOBER = ["clay-pumpkin", "wheel-pumpkin", "ghost", "monster-lantern", "oogie-boogie"];
/** They have doors of their own: a party is not a thing to take home, and nobody can book glass blowing yet. */
const ELSEWHERE = ["private-parties", "gift-cards", "glass-blowing"];
const FIRST = ["date-night-wheel", "beginner-wheel", "mug-and-bowl", "turkish-lamp", "paint-pottery", "candle-making", "terrarium", "parent-and-me"];
/** Two classes may share a picture on their own pages, but not on one wall. */
const OTHER_PICTURE: Record<string, { path: string; width: number; height: number; alt: string; focalPosition: string }> = {
  "cauldron-pottery": { path: "/images/classes/ccf-original-cauldron-2025-cover.jpg", width: 1365, height: 853, alt: "Black handmade clay cauldron with two handles on a pottery wheel", focalPosition: "50% 50%" },
  watercolor: photos.watercolor, painting: photos["paint-night"], "vip-date-night-bonsai": photos.bonsai,
  "date-night-watercolor": { path: "/images/classes/eugene-watercolor-club-74a3306e083a.webp", width: 960, height: 720, alt: "Loose watercolor flowers beside an open box of paints", focalPosition: "30% 50%" },
};

function roomOf(activity: ActivityDetail): string | null {
  if (ELSEWHERE.includes(activity.slug)) return null;
  if (activity.adultThemed) return "after-dark";
  if (OCTOBER.includes(activity.slug)) return "october";
  if (activity.slug === "parent-and-me") return "family";
  if (activity.category === "romance-room" || /date night/i.test(activity.title)) return "romance-room";
  if (activity.slug === "painting" || activity.slug === "paper-pigment") return "paper-pigment";
  const craft = workshopCraft({ title: activity.title });
  return ({ "Wheel throwing": "mud-room", "Glass & lamps": "glass-room", Painting: "paper-pigment", "Pottery painting": "paper-pigment", Candles: "crush-create", "Soap & bath": "crush-create", Plants: "roots-room" } as Record<string, string>)[craft] ?? "by-hand";
}

/** The children's page is a page of its own, outside the class list. */
const KIDS: Work = {
  slug: "kids", href: "/kids", title: "Kids classes and birthdays", text: "Classes and parties for small hands.", price: null, where: "Chicago",
  photo: { src: "/images/classes/chicago-kids-wheel-throwing.webp", w: 1774, h: 887, alt: "Four children practicing at pottery wheels in a spacious studio", pos: "50% 50%" },
};

const WHERE = { "Chicago & Eugene": "Chicago and Eugene", "Chicago only": "Chicago", "Eugene only": "Eugene", "Live online": "Live online" } as const;

/** Every class with a page of its own, sorted into rooms, with the price Acuity charges today or none at all. */
export async function hangWorks(catalog: CatalogClass[] | null): Promise<Room[]> {
  const hung = new Map<string, Work[]>();
  for (const activity of getAllActivityDetails()) {
    const room = roomOf(activity);
    if (!room) continue;
    const { displayPrice } = await getActivityPricing(activity, catalog);
    const photo = OTHER_PICTURE[activity.slug] ?? getActivityPhotoForCity(activity, "chicago");
    hung.set(room, [...(hung.get(room) ?? []), {
      slug: activity.slug, href: `/activities/${activity.slug}`, title: activity.title, text: activity.shortDescription,
      price: /\$\d/.test(displayPrice) ? displayPrice : null, where: WHERE[activity.locationsOffered],
      photo: { src: photo.path, w: photo.width ?? 1200, h: photo.height ?? 900, alt: photo.alt, pos: photo.focalPosition || "50% 50%" },
    }]);
  }
  hung.set("family", [KIDS, ...(hung.get("family") ?? [])]);
  const rank = (work: Work) => { const place = FIRST.indexOf(work.slug); return place < 0 ? FIRST.length : place; };
  return ROOMS.flatMap(room => { const works = hung.get(room.id); return works ? [{ ...room, works: works.sort((a, b) => rank(a) - rank(b)) }] : []; });
}
