import { studioCalendars } from "@/lib/booking";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { CLASS_FILTERS, isAdultOnly, matchesClassFilter } from "@/lib/workshopFilters";
import { workshopCategory } from "@/lib/homepage/artwork";
import { eugeneHomepageCards } from "@/lib/homepage/eugene";
import { workshopCover } from "@/lib/homepage/photos";
import { compareHomepagePopularity, homepageShelfCards } from "@/lib/homepage/popularity";
import type { HomepageActivity, HomepageData } from "@/lib/homepage/types";
import { BOARD_FILTERS } from "./board";
import { FLAG, local, packStarts, type LaterClass, type PackedClass, type StudioCity, type StudioSchedule } from "./schedule";
import tiles from "./tiles.json";

const LOW = 3;

/** One or two plain sentences. Acuity descriptions run to a page. */
function shorten(text: string, limit = 170): string {
  const clean = text.replace(/&(?:amp;)+/gi, "&").replace(/\s+/g, " ").trim();
  if (clean.length <= limit) return clean;
  const sentence = clean.slice(0, limit + 1).match(/^.*[.!?](?=\s)/)?.[0];
  return sentence && sentence.length > 60 ? sentence : clean.slice(0, clean.lastIndexOf(" ", limit - 1)).replace(/[,;:–—-]+$/, "") + "…";
}

const SMALL = new Set(["a", "an", "and", "for", "in", "of", "on", "the", "to", "with"]);

/** Display form of an Acuity title: no repeated city, no shouting, no emoji. The name itself never changes. */
export function tidyTitle(title: string, city: StudioCity): string {
  const label = STUDIO_LOCATIONS[city].label;
  let name = title.replace(/&(?:amp;)+/gi, "&")
    .replace(/[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D]/gu, "")
    .replace(new RegExp(`\\s*\\(${label}\\)`, "i"), "")
    .replace(new RegExp(`\\s*(?:[-–—|:]|\\bin\\b)\\s*${label}\\s*$`, "i"), "")
    .replace(new RegExp(`^${label}\\s*(?:[-–—|:]\\s*|(?=Beginner|Intermediate|Date Night))`, "i"), "")
    .replace(/\s*\|\s*|\s+—\s+/g, ": ").replace(/\s+:/g, ":").replace(/\s+-(?=\w)|(?<=\w)-\s+/g, ": ")
    .replace(/\s+/g, " ").replace(/\.$/, "").trim();
  if (name.length > 6 && name === name.toUpperCase()) {
    name = name.toLowerCase().split(" ").map((word, index) => index && SMALL.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
  }
  return name;
}

/** A parent's first question. Only what the class description in Acuity says. */
export function agesOf(text: string | null | undefined): string | undefined {
  const range = /\bages?\s+(\d{1,2})\s*(?:[-–—]|to)\s*(\d{1,2})\b/i.exec(text ?? "");
  if (range) return `ages ${range[1]} to ${range[2]}`;
  const from = /\b(?:ages?|child(?:ren)? ages?)\s+(\d{1,2})\s*(?:\+|(?:and|or) (?:older|up))/i.exec(text ?? "");
  return from ? `age ${from[1]} and up` : undefined;
}

function detailHref(activity: HomepageActivity): string | null {
  const path = activity.detailUrl;
  if (!path) return null;
  // Many classes are taught in both studios. Without the city, a phone that once looked at Eugene would open Eugene's price and dates.
  return path.startsWith("/activities/") ? `${path}?city=${activity.city}` : path;
}

type Slot = { ms: number; spots: number };

/** Open times only, from the studio's own calendars. A series is bookable at its first lesson. */
function openSlots(activity: HomepageActivity, city: StudioCity, now: number): Slot[] {
  const calendars = studioCalendars(city);
  const slots = (activity.calendarSlots ?? [])
    .filter(slot => slot.spots > 0 && calendars.includes(slot.calendarId) && activity.calendarIds.includes(slot.calendarId))
    .map(slot => ({ ms: Date.parse(slot.time), spots: slot.spots }))
    .filter(slot => Number.isFinite(slot.ms) && slot.ms > now)
    .sort((a, b) => a.ms - b.ms)
    .filter((slot, index, all) => !index || slot.ms !== all[index - 1].ms);
  return activity.isSeries ? slots.slice(0, 1) : slots;
}

const calendarOf = (activity: HomepageActivity, city: StudioCity) =>
  studioCalendars(city).find(id => activity.calendarIds.includes(id)) ?? studioCalendars(city)[0];

function filtersOf(card: HomepageActivity): { bits: number; date: boolean } {
  const price = card.currentPrice;
  const named = { title: card.acuityTitle || card.title, category: card.category, kidsFamily: card.kidsFamily, isSeries: card.isSeries, adultThemed: card.adultThemed, minimumAge: card.minimumAge, appointmentTypeId: card.appointmentTypeId };
  const bits = BOARD_FILTERS.reduce((sum, filter, index) => {
    const on = filter === "Under $40" ? price !== null && price < 40
      : filter === "BYOB" ? Boolean(card.byob)
      : filter === "21+" ? isAdultOnly(card)
      : index < CLASS_FILTERS.length && matchesClassFilter(named, filter);
    return on ? sum | (1 << index) : sum;
  }, 0);
  return { bits, date: matchesClassFilter(named, "Date night") };
}

function packClass(card: HomepageActivity, city: StudioCity, now: number): PackedClass | null {
  const variants = card.bookingVariants && card.bookingVariants.length > 1 ? card.bookingVariants : null;
  const sources = variants ?? [card];
  const slots = sources
    .flatMap((source, owner) => openSlots(source, city, now).map(slot => ({ ...slot, owner })))
    .sort((a, b) => a.ms - b.ms);
  if (!slots.length) return null;

  const photo = workshopCover(card);
  const adult = isAdultOnly(card);
  const price = card.currentPrice, ages = agesOf(card.listingDescription ?? card.description);
  const pair = card.priceUnit === "for two" || card.priceUnit === "for two — one child and one adult";
  const { bits, date } = filtersOf(card);

  return {
    key: card.key,
    id: card.appointmentTypeId,
    title: tidyTitle(card.title, city),
    craft: workshopCategory(card),
    price,
    unit: card.priceUnit,
    ...(card.formerPrice && price !== null && card.formerPrice.amount > price ? { was: card.formerPrice.amount } : {}),
    ...(variants && new Set(variants.map(item => item.currentPrice)).size > 1 ? { from: true } : {}),
    minutes: card.durationMinutes ?? null,
    ...(card.kidsFamily && ages ? { ages } : {}),
    photo: { src: photo.path, w: photo.width, h: photo.height, alt: photo.alt, pos: photo.focalPosition ?? "50% 50%", tiles: (tiles as Record<string, string>)[photo.path] },
    text: shorten(card.description),
    href: detailHref(card),
    flags: (pair ? FLAG.pair : 0) | (card.kidsFamily ? FLAG.kids : 0) | (adult ? FLAG.adult : 0) | (card.byob ? FLAG.byob : 0) |
      (card.beginnerFriendly ? FLAG.beginner : 0) | (card.isSeries ? FLAG.series : 0) | (date ? FLAG.date : 0),
    filters: bits,
    calendar: calendarOf(card, city),
    starts: packStarts(slots.map(slot => slot.ms)),
    ...(slots.some(slot => slot.spots <= LOW) ? { low: slots.flatMap((slot, index): [number, number][] => slot.spots <= LOW ? [[index, slot.spots]] : []) } : {}),
    ...(variants ? {
      options: variants.map((variant, owner) => ({
        id: variant.appointmentTypeId, label: variant.title.split("|").slice(-1)[0].trim(), calendar: calendarOf(variant, city),
        at: slots.flatMap((slot, index) => slot.owner === owner ? [index] : []),
      })).filter(option => option.at.length),
    } : {}),
  };
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** The first day a class description names: "Saturday, March 27, 2027", or "April 6, 13, 20, 27" under a title that says "April 2027". */
export function statedDay(text: string): number | null {
  const found = new RegExp(`\\b(${MONTHS.join("|")})\\s+(\\d{1,2})(?!\\d)`).exec(text), year = /\b(20\d\d)\b/.exec(text);
  return found && year ? Date.UTC(Number(year[1]), MONTHS.indexOf(found[1]), Number(found[2])) / 86_400_000 : null;
}

function packLater(card: HomepageActivity, city: StudioCity, end: number): LaterClass | null {
  const day = statedDay(`${card.acuityTitle} ${card.listingDescription ?? card.description}`);
  if (day === null || day < end || isAdultOnly(card)) return null;
  const { bits, date } = filtersOf(card);
  return {
    id: card.appointmentTypeId, title: tidyTitle(card.acuityTitle || card.title, city), craft: workshopCategory(card), price: card.currentPrice, unit: card.priceUnit,
    href: detailHref(card) ?? card.bookingUrl ?? null, day, filters: bits, flags: (card.kidsFamily ? FLAG.kids : 0) | (card.isSeries ? FLAG.series : 0) | (date ? FLAG.date : 0),
  };
}

/**
 * A clay pumpkin lantern in January looks like a shop nobody has tidied. Out of
 * its months a themed class moves to the end of the list. It stays bookable.
 */
const SEASONS: [RegExp, number[]][] = [
  [/pumpkin|halloween|witch|spooky/i, [9, 10]],
  [/snowman|christmas|santa|gingerbread|ornament|hanukkah/i, [11, 12, 1, 2]],
];
export function outOfSeason(title: string, now: number, city: StudioCity): boolean {
  const month = Number(new Intl.DateTimeFormat("en-US", { timeZone: STUDIO_LOCATIONS[city].timeZone, month: "numeric" }).format(now));
  return SEASONS.some(([name, months]) => name.test(title) && !months.includes(month));
}

/** Every bookable class of one studio, in the studio's own sales order, then the ones out of season, then adults-only. */
export function packSchedule(data: HomepageData, city: StudioCity): StudioSchedule {
  const now = Date.parse(data.checkedAt);
  const verified = data.catalogState === "verified" && data.availabilityState === "verified";
  const source = city === "eugene" ? eugeneHomepageCards(data, now) : data.activities;
  const classes = homepageShelfCards(source, city)
    .filter(card => card.city === city && card.offeringState === "active" && Boolean(card.bookingUrl))
    .sort(compareHomepagePopularity)
    .flatMap(card => packClass(card, city, now) ?? []);
  // Seasonal classes and courses further away than Acuity was asked about: nothing to press yet, but a search must find them.
  const listed = new Set(classes.flatMap(item => [item.id, ...(item.options ?? []).map(option => option.id)]));
  const end = local(now + data.availabilityWindowDays * 86_400_000, STUDIO_LOCATIONS[city].timeZone).day;
  const later = data.activities.filter(card => card.city === city && card.offeringState === "active" && card.eligibility === "ready" && card.bookingUrl && !listed.has(card.appointmentTypeId))
    .flatMap(card => packLater(card, city, end) ?? []).sort((a, b) => a.day - b.day);
  const place = (item: PackedClass) => item.flags & FLAG.adult ? 2 : outOfSeason(item.title, now, city) ? 1 : 0;
  return {
    city, checkedAt: data.checkedAt, verified, horizonDays: data.availabilityWindowDays,
    classes: verified ? [0, 1, 2].flatMap(group => classes.filter(item => place(item) === group)) : [],
    ...(verified && later.length ? { later } : {}),
  };
}
