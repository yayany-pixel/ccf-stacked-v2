import type { CatalogClass, PublicClassSlot } from "@/lib/askccf/catalog";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { ACTIVITY_MANIFEST } from "./manifest";
import { dateNightChixPhoto } from "@/lib/workshopPhotos";
import type { ActivityDefinition, ApprovedPhoto, HomepageActivity, HomepageCity, HomepageData } from "./types";
import { fromZonedTime } from "date-fns-tz";
import { getPromotionalOverride } from "@/lib/promotions";
import { isKidsFamily, isClassSeries, isStudioByob, isAdultOnly, matchesClassFilter, workshopCraft, unitFromCoverage, formatWorkshopPrice } from "@/lib/workshopFilters";

export const AVAILABILITY_WINDOW_DAYS = 60;
const STUDIO_CALENDARS = { chicago: 12216179, eugene: 13582962 } as const;
const OVERRIDES = new Map(ACTIVITY_MANIFEST.map(item => [item.appointmentTypeId, item]));
const PLACEHOLDER: ApprovedPhoto = {
  filename: "workshop-placeholder.svg", driveFileId: "", path: "/images/workshop-placeholder.svg",
  width: 960, height: 720, alt: "Color Cocktail Factory workshop — photo coming soon", focalPosition: "50% 50%",
};

/** Optional presentation overrides, never a public catalog allowlist. */
export const SECONDARY_PHOTOS: Readonly<Record<number, ApprovedPhoto & { contain?: boolean }>> = {
  79181599: { filename: "cat-vase-studio-couple.webp", driveFileId: "", path: "/images/classes/cat-vase-studio-couple.webp", alt: "Two studio guests holding their handbuilt clay cat vases", width: 1536, height: 1404, focalPosition: "50% 50%", contain: true },
  79186725: { filename: "mug-bowl-creative-inspiration.webp", driveFileId: "", path: "/images/classes/mug-bowl-creative-inspiration.webp", alt: "Creative inspiration: an unfinished handbuilt clay mug and bowl. AI-created image.", width: 1536, height: 1024, focalPosition: "50% 50%", contain: true },
  90210750: { filename: "mug-bowl-creative-inspiration.webp", driveFileId: "", path: "/images/classes/mug-bowl-creative-inspiration.webp", alt: "Creative inspiration: an unfinished handbuilt clay mug and bowl. AI-created image.", width: 1536, height: 1024, focalPosition: "50% 50%", contain: true },
};

function privateOrNonWorkshop(title: string, category = "") {
  return /\bprivate\s+(?:appointments?|sessions?|events?|part(?:y|ies)|date night)\b|\b(?:annual|outing|team[ -]?building)\b|^UIC Water Colou?r Event$/i.test(title)
    || /\bprivate\b|\bgift\s*(?:cards?|certificates?)\b|\bpackages?\b/i.test(category)
    || /^(?:gift\s*(?:card|certificate)|build your own course package)/i.test(title);
}
export function isPublicWorkshop(item: CatalogClass, now = Date.now()): boolean {
  if (item.isPrivateSession || privateOrNonWorkshop(item.title, item.category)) return false;
  const id = Number(item.id);
  if (!Number.isSafeInteger(id) || id <= 0) return false;
  if (OVERRIDES.get(id)?.eligibility === "promotion-unconfirmed" || /\bflash\s*sale\b/i.test(item.title)) {
    const promo = getPromotionalOverride(id, now);
    return Boolean(promo && promo.promoPrice === item.pricing.price && promo.priceUnit === unitFromCoverage(item.pricing.covers));
  }
  return true;
}

function cardPhoto(live: CatalogClass, override?: ActivityDefinition): ApprovedPhoto {
  if (live.id === "97904101") return dateNightChixPhoto(live.imageUrl);
  if (override?.image) return override.image;
  const path = live.imageUrl;
  if (path && (/^\/(?!\/)/.test(path) || /^https:\/\/cdn-s\.acuityscheduling\.com\/appointmentType-/i.test(path))) {
    return { filename: "acuity-" + live.id, driveFileId: "", path, alt: live.title, width: 960, height: 720, focalPosition: "50% 50%" };
  }
  return PLACEHOLDER;
}

function definitionFor(live: CatalogClass, slots: PublicClassSlot[] | null): ActivityDefinition {
  const id = Number(live.id);
  const old = OVERRIDES.get(id);
  let city = live.location;
  if (city === "unknown") {
    const knownCalendars = [...new Set([...(live.calendarIds ?? []), ...(slots ?? []).filter(slot => Number(slot.appointmentTypeID) === id).map(slot => Number(slot.calendarID))])];
    const locations = (Object.keys(STUDIO_CALENDARS) as HomepageCity[]).filter(location => knownCalendars.includes(STUDIO_CALENDARS[location]));
    if (locations.length === 1) city = locations[0];
    else if (!locations.length && old?.city !== "unknown" && old?.city) city = old.city;
  }
  const override = old?.city === city ? old : undefined;
  const normalizedTitle = (value: string) => value.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
  const sameListing = Boolean(override && normalizedTitle(override.acuityTitle) === normalizedTitle(live.title));
  // A renamed/re-purposed Acuity listing retains its ID; stale marketing wording
  // and static detail routes must not override a changed product.
  const title = sameListing && override ? override.title : live.title;
  const marketing = sameListing && override?.eligibility === "ready" ? override.description : "";
  const safeMarketing = marketing && !/\$\s*\d|\b(?:one|1|two|2|single)\s+(?:ticket|registration)|\bper (?:person|ticket|couple)\b/i.test(marketing);
  const calendarIds = city === "chicago" || city === "eugene"
    ? [STUDIO_CALENDARS[city]]
    : [...new Set((live.calendarIds ?? []).map(Number))];
  const booking = new URL("https://colorcocktailfactory.as.me/");
  booking.searchParams.set("appointmentType", live.id);
  if ((city === "chicago" || city === "eugene") &&
      (override?.bookingUrl?.includes("calendarID=") || (live.calendarIds?.length ?? 0) > 1)) {
    booking.searchParams.set("calendarID", String(STUDIO_CALENDARS[city]));
  }
  return {
    key: override?.key ?? `${city}-acuity-${id}`,
    title, acuityTitle: live.title,
    description: safeMarketing ? marketing : live.shortDescription || live.description.slice(0, 320) || "Explore this creative workshop at Color Cocktail Factory.",
    appointmentTypeId: id, calendarIds, city, mode: city === "online" ? "online" : "in-person",
    image: cardPhoto(live, override), detailUrl: sameListing && override?.eligibility === "ready" ? override.detailUrl : null,
    bookingUrl: booking.toString(), priority: override?.priority ?? 150,
    adultThemed: isAdultOnly({ title: live.title, category: live.category, adultThemed: sameListing ? override?.adultThemed : undefined }),
    minimumAge: sameListing ? override?.minimumAge : null,
    ageRestriction: sameListing ? override?.ageRestriction ?? null : null,
    beginnerFriendly: sameListing ? override?.beginnerFriendly ?? null : null, byob: null, eligibility: "ready", reviewNote: null,
    verifiedAt: override?.verifiedAt ?? "",
  };
}

/** Accept only a slot belonging to the exact offering and its correct studio. */
export function workshopSlotTime(activity: Pick<ActivityDefinition, "appointmentTypeId" | "city" | "calendarIds">, slot: PublicClassSlot, now: Date, daysAhead: number): string | null {
  if (Number(slot.appointmentTypeID) !== activity.appointmentTypeId || !(slot.slotsAvailable > 0)) return null;
  if (activity.calendarIds.length && !activity.calendarIds.includes(Number(slot.calendarID))) return null;
  if (activity.city === "unknown") return null;
  const tz = activity.city === "eugene" ? STUDIO_LOCATIONS.eugene.timeZone : STUDIO_LOCATIONS.chicago.timeZone;
  const hasOffset = /(?:[+-]\d{2}:?\d{2}|Z)$/i.test(slot.time);
  const date = hasOffset ? new Date(slot.time) : fromZonedTime(slot.time, tz);
  const ms = date.getTime();
  if (!Number.isFinite(ms) || ms <= now.getTime() || ms > now.getTime() + daysAhead * 86400000) return null;
  return hasOffset ? slot.time : date.toISOString();
}

export function buildHomepageData(catalog: CatalogClass[] | null, slots: PublicClassSlot[] | null, now = new Date(), daysAhead = AVAILABILITY_WINDOW_DAYS): HomepageData {
  const classes = new Map((catalog ?? []).filter(item => isPublicWorkshop(item, now.getTime())).map(item => [Number(item.id), item]));
  // Preserve the studio's curated order, but append every newly published
  // public appointment. On an outage, keep only known ready fallback cards;
  // never represent their cached prices or times as live.
  const orderedIds = [...new Set([...ACTIVITY_MANIFEST.map(item => item.appointmentTypeId), ...classes.keys()])];
  const definitions: ActivityDefinition[] = catalog === null
    ? ACTIVITY_MANIFEST.filter(item => item.eligibility === "ready" && !privateOrNonWorkshop(item.acuityTitle))
    : orderedIds.flatMap(id => {
        const live = classes.get(id);
        return live ? [definitionFor(live, slots)] : [];
      });
  const activities: HomepageActivity[] = definitions.map(definition => {
    const live = classes.get(definition.appointmentTypeId);
    const times = [...new Set((slots ?? []).flatMap(slot => {
      const time = live ? workshopSlotTime(definition, slot, now, daysAhead) : null;
      return time ? [time] : [];
    }))].sort((a,b) => Date.parse(a) - Date.parse(b));
    const rawPrice = live?.pricing.price;
    const currentPrice = typeof rawPrice === "number" && Number.isFinite(rawPrice) && rawPrice >= 0 ? rawPrice : null;
    const promo = live ? getPromotionalOverride(definition.appointmentTypeId, now.getTime()) : null;
    const priceUnit = unitFromCoverage(live?.pricing.covers);
    const appliedPromo = promo && currentPrice === promo.promoPrice && promo.priceUnit === priceUnit ? promo : null;
    const formerPrice = appliedPromo && appliedPromo.regularPrice > appliedPromo.promoPrice
      ? { amount: appliedPromo.regularPrice, evidence: "Original verified price" } : null;
    const classification = { ...definition, title: live?.title ?? definition.acuityTitle, category: live?.category, kind: live?.kind };
    return {
      ...definition, category: workshopCraft(classification),
      secondaryImage: SECONDARY_PHOTOS[definition.appointmentTypeId],
      durationMinutes: live?.durationMinutes && live.durationMinutes > 0 ? live.durationMinutes : null,
      listingDescription: live?.description ?? null, pickupNotes: live?.pickupNotes ?? [],
      upcomingSessions: times.slice(0, 3), filterSessions: times,
      isSeries: isClassSeries(classification), kidsFamily: isKidsFamily(classification),
      currentPrice, priceUnit, priceEvidence: live?.pricing.evidence ?? null,
      formerPrice, flashSale: appliedPromo?.flashSale ?? false, flashSaleLabel: appliedPromo?.flashSaleLabel ?? null,
      nextAvailability: times[0] ?? null,
      availabilityState: !slots || !live ? "unavailable" : times.length ? "available" : "empty-window",
      offeringState: live ? "active" : "unverified",
      beginnerFriendly: live ? /beginner|no (?:prior )?experience (?:is )?(?:needed|necessary|required)/i.test(live.title + " " + live.description) || definition.beginnerFriendly : null,
      byob: definition.city !== "unknown" && isStudioByob(classification),
    };
  });
  return { activities, checkedAt: now.toISOString(), catalogState: catalog ? "verified" : "unavailable", availabilityState: slots ? "verified" : "unavailable", availabilityWindowDays: daysAhead };
}

export function activitiesForCity(activities: HomepageActivity[], city: HomepageCity): HomepageActivity[] {
  const visible = activities.filter(activity =>
    (activity.city === city || activity.city === "online" || activity.city === "unknown") &&
    activity.eligibility === "ready" && activity.image && activity.bookingUrl &&
    activity.offeringState !== "inactive",
  );
  const lampKeys = new Set(["chicago-turkish-lamp", "chicago-hanging-turkish-lamp", "chicago-date-night-turkish-lamp"]);
  const lamps = visible.filter(activity => lampKeys.has(activity.key));
  if (lamps.length) {
    const primary = lamps.find(activity => activity.key === "chicago-turkish-lamp") ?? lamps[0];
    const booking = new URL("https://colorcocktailfactory.as.me/");
    for (const lamp of lamps) booking.searchParams.append(lamps.length === 1 ? "appointmentType" : "appointmentType[]", String(lamp.appointmentTypeId));
    const nextAvailability = lamps.map(lamp => lamp.nextAvailability).filter((time): time is string => Boolean(time))
      .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())[0] ?? null;
    const validPrices = lamps.map(l => l.currentPrice).filter((p): p is number => typeof p === "number" && Number.isFinite(p) && p >= 0);
    const minPrice = validPrices.length ? Math.min(...validPrices) : null;
    const combined: HomepageActivity = {
      ...primary,
      key: "chicago-turkish-lamp",
      title: "Turkish Mosaic Lamp",
      description: "Create a colorful glass mosaic lamp. Explore available standard, hanging, and date-night workshops at booking.",
      priority: ACTIVITY_MANIFEST.find(activity => activity.key === "chicago-turkish-lamp")!.priority,
      detailUrl: "/activities/turkish-lamp",
      bookingUrl: booking.toString(),
      bookingVariantIds: lamps.map(lamp => lamp.appointmentTypeId),
      bookingVariants: lamps,
      durationMinutes: lamps.every(lamp => lamp.durationMinutes === primary.durationMinutes) ? primary.durationMinutes : null,
      listingDescription: null,
      pickupNotes: [],
      beginnerFriendly: lamps.every(lamp => lamp.beginnerFriendly) || null,
      byob: lamps.every(lamp => lamp.byob) || null,
      upcomingSessions: [...new Set(lamps.flatMap(lamp => lamp.upcomingSessions ?? []))].sort((a, b) => new Date(a).getTime() - new Date(b).getTime()).slice(0, 3),
      filterSessions: [...new Set(lamps.flatMap(lamp => lamp.filterSessions ?? lamp.upcomingSessions ?? []))],
      analyticsContentId: lamps.length > 1 ? "activity:turkish-lamp" : String(primary.appointmentTypeId),
      currentPrice: minPrice,
      formerPrice: null,
      nextAvailability,
      availabilityState: nextAvailability ? "available" : lamps.every(lamp => lamp.availabilityState === "empty-window") ? "empty-window" : "unavailable",
    };
    return [...visible.filter(activity => !lampKeys.has(activity.key)), combined]
      .sort((left, right) => left.priority - right.priority || left.key.localeCompare(right.key));
  }
  return visible.sort((left, right) => left.priority - right.priority || left.key.localeCompare(right.key));
}

export function formatNextSession(activity: HomepageActivity, now = new Date()): string {
  if (!activity.nextAvailability) return "View upcoming dates";
  const date = new Date(activity.nextAvailability);
  if (!Number.isFinite(date.getTime()) || date <= now) return "View upcoming dates";
  const timeZone = activity.city === "eugene" ? STUDIO_LOCATIONS.eugene.timeZone : STUDIO_LOCATIONS.chicago.timeZone;
  const day = new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short", month: "short", day: "numeric" }).format(date);
  const time = new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit", timeZoneName: "short" }).format(date);
  return `Next: ${day} · ${time}`;
}

export function priceLabel(activity: HomepageActivity): string {
  if (activity.bookingVariants && activity.bookingVariants.length > 1) {
    const valid = activity.bookingVariants
      .map(v => v.currentPrice)
      .filter((p): p is number => typeof p === "number" && Number.isFinite(p) && p >= 0);
    if (valid.length > 0) {
      return `From $${Math.min(...valid)}`;
    }
    return "See price at checkout";
  }
  if (activity.currentPrice === null) return "See price at checkout";
  return formatWorkshopPrice(activity.currentPrice, activity.priceUnit);
}

export const HOMEPAGE_FILTERS = [
  "All workshops",
  "Under $40",
  "21+ Adults Only",
  "Date night",
  "Pottery",
  "Glass & lamps",
  "Wheel throwing",
  "Handbuilding",
  "Candles",
  "Painting",
  "Plants",
  "Online",
  "Kids & families",
  "Class series",
  "Soap & bath",
  "Other crafts",
] as const;
export type HomepageFilter = typeof HOMEPAGE_FILTERS[number];

export function matchesHomepageFilter(activity: HomepageActivity, filter: HomepageFilter | string): boolean {
  if (filter === "Under $40" || filter === "Lowest prices") return typeof activity.currentPrice === "number" && Number.isFinite(activity.currentPrice) && activity.currentPrice >= 0 && activity.currentPrice < 40;
  return matchesClassFilter(activity, filter) || Boolean(activity.bookingVariants?.some(v => matchesClassFilter(v, filter)));
}

export function filterHomepageActivities(activities: HomepageActivity[], filter: HomepageFilter | string): HomepageActivity[] {
  const matching = activities.filter(activity => matchesHomepageFilter(activity, filter));
  if (filter === "Under $40" || filter === "Lowest prices") {
    // Compare displayed ticket prices numerically, including starting price of grouped workshops, in ascending order
    return matching.sort((left, right) => (left.currentPrice ?? 1e9) - (right.currentPrice ?? 1e9) || left.priority - right.priority || left.key.localeCompare(right.key));
  }
  return matching;
}
