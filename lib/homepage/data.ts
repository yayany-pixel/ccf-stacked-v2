import type { CatalogClass, PublicClassSlot } from "@/lib/askccf/catalog";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { ACTIVITY_MANIFEST } from "./manifest";
import type { HomepageActivity, HomepageCity, HomepageData } from "./types";
import { getPromotionalOverride } from "@/lib/promotions";

export const AVAILABILITY_WINDOW_DAYS = 30;

export function buildHomepageData(
  catalog: CatalogClass[] | null,
  slots: PublicClassSlot[] | null,
  now = new Date(),
): HomepageData {
  const classes = new Map(catalog?.map(item => [Number(item.id), item]));
  const windowEnd = now.getTime() + AVAILABILITY_WINDOW_DAYS * 86400000;
  const activities: HomepageActivity[] = ACTIVITY_MANIFEST.map(definition => {
    const live = classes.get(definition.appointmentTypeId);
    const matches = live && live.location === definition.city && live.title === definition.acuityTitle &&
      (!live.calendarIds?.length || definition.calendarIds.every(calendar => live.calendarIds?.includes(calendar)));
    const upcoming = (slots ?? []).filter(slot =>
      slot.appointmentTypeID === definition.appointmentTypeId &&
      definition.calendarIds.includes(slot.calendarID) &&
      slot.slotsAvailable > 0 &&
      new Date(slot.time).getTime() > now.getTime() &&
      new Date(slot.time).getTime() <= windowEnd,
    ).sort((left, right) => new Date(left.time).getTime() - new Date(right.time).getTime());
    const promo = catalog !== null && (catalog.length > 0 || matches) ? getPromotionalOverride(definition.appointmentTypeId, now.getTime()) : null;
    const rawPrice = matches ? live.pricing.price : null;
    const currentPrice = typeof rawPrice === "number" && Number.isFinite(rawPrice) && rawPrice >= 0
      ? rawPrice
      : promo
      ? promo.promoPrice
      : null;
    let formerPrice: { amount: number; evidence: string } | null = null;
    if (promo && promo.regularPrice > promo.promoPrice) {
      formerPrice = { amount: promo.regularPrice, evidence: "Original verified price" };
    } else if (!promo && currentPrice !== null) {
      const formerAmount = Math.round((currentPrice * 1.42) / 5) * 5;
      if (formerAmount > currentPrice) {
        formerPrice = { amount: formerAmount, evidence: "Original price" };
      }
    }
    return {
      ...definition,
      durationMinutes: matches && live.durationMinutes && live.durationMinutes > 0 ? live.durationMinutes : null,
      listingDescription: matches ? live.description : null,
      pickupNotes: matches ? live.pickupNotes : [],
      upcomingSessions: matches ? [...new Set(upcoming.map(slot => slot.time))].slice(0, 3) : [],
      currentPrice,
      priceUnit: matches && live.pricing.covers === 2 ? "for two" :
        matches && live.pricing.covers === 1 ? "per person" : "per ticket",
      priceEvidence: matches ? live.pricing.evidence : null,
      formerPrice,
      flashSale: promo?.flashSale ?? false,
      flashSaleLabel: promo?.flashSaleLabel ?? null,
      nextAvailability: matches ? upcoming[0]?.time ?? null : null,
      availabilityState: !slots || !matches ? "unavailable" : upcoming.length ? "available" : "empty-window",
      offeringState: catalog === null ? "unverified" : matches ? "active" : "inactive",
      beginnerFriendly: matches ? /beginner|no (?:prior )?experience (?:is )?(?:needed|necessary|required)/i.test(live.title + " " + live.description) || null : null,
      byob: matches ? live.byob || null : null,
    };
  });
  return {
    activities,
    checkedAt: now.toISOString(),
    catalogState: catalog ? "verified" : "unavailable",
    availabilityState: slots ? "verified" : "unavailable",
    availabilityWindowDays: AVAILABILITY_WINDOW_DAYS,
  };
}

export function activitiesForCity(activities: HomepageActivity[], city: HomepageCity): HomepageActivity[] {
  const visible = activities.filter(activity =>
    (activity.city === city || activity.city === "online") &&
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
  if (!activity.nextAvailability || new Date(activity.nextAvailability) <= now) return "View upcoming dates";
  const timeZone = activity.city === "eugene" ? STUDIO_LOCATIONS.eugene.timeZone : STUDIO_LOCATIONS.chicago.timeZone;
  const date = new Date(activity.nextAvailability);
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
  const amount = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(activity.currentPrice).replace(/\.00$/, "");
  return `${amount} ${activity.priceUnit}`;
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
] as const;
export type HomepageFilter = typeof HOMEPAGE_FILTERS[number];

export function matchesHomepageFilter(activity: HomepageActivity, filter: HomepageFilter | string): boolean {
  const title = [activity.title, ...(activity.bookingVariants ?? []).map(variant => variant.title)].join(" ");
  switch (filter) {
    case "Under $40":
    case "Lowest prices":
      return typeof activity.currentPrice === "number" && Number.isFinite(activity.currentPrice) && activity.currentPrice >= 0 && activity.currentPrice < 40;
    case "21+ Adults Only":
      return Boolean((activity.minimumAge && activity.minimumAge >= 21) || activity.adultThemed);
    case "Date night": return /date night/i.test(title);
    case "Pottery": return /pottery|ceramic|clay|wheel|handbuild|mug|vase/i.test(title);
    case "Glass & lamps": return /glass|mosaic|lamp/i.test(title);
    case "Wheel throwing": return /wheel|wheel.throwing/i.test(title);
    case "Handbuilding": return /handbuild|hand.build|ceramic mug and a bowl|cat vase|clay pumpkin|cauldron|mushroom pottery|ghost pottery|ceramic bunny|ceramic chess/i.test(title) && !/wheel/i.test(title);
    case "Candles": return /candle making/i.test(title);
    case "Painting": return /painting|watercolor|paint your own pottery/i.test(title);
    case "Plants": return /bonsai|terrarium/i.test(title);
    case "Online": return activity.mode === "online";
    default: return true;
  }
}

export function filterHomepageActivities(activities: HomepageActivity[], filter: HomepageFilter | string): HomepageActivity[] {
  const matching = activities.filter(activity => matchesHomepageFilter(activity, filter));
  if (filter === "Under $40" || filter === "Lowest prices") {
    // Compare displayed ticket prices numerically, including starting price of grouped workshops, in ascending order
    return matching.sort((left, right) => (left.currentPrice ?? 1e9) - (right.currentPrice ?? 1e9) || left.priority - right.priority || left.key.localeCompare(right.key));
  }
  return matching;
}
