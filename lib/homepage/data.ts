import { workshopPath } from "../visibility";
import type { CatalogClass, PublicClassSlot } from "@/lib/askccf/catalog";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { ACTIVITY_MANIFEST } from "./manifest";
import type { ActivityDefinition, ApprovedPhoto, HomepageActivity, HomepageCity, HomepageData } from "./types";
import { sessions as wheelCourses } from "../../app/wheel-throwing-series/[[...path]]/sessions";
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import { catalogAppointmentBookingUrl, appointmentGroupBookingUrl, STUDIO_BOOKING_CALENDARS } from "@/lib/booking";
import { getPromotionalOverride } from "@/lib/promotions";
import { WATERCOLOR_COVER, DATE_NIGHT_PROFILE_PHOTOS, WHEEL_VASE_PHOTOS } from "@/lib/workshopPhotos";
import { eugeneWorkshopDetailPath } from "@/lib/eugeneWorkshopRoutes";
import { isKidsFamily, isClassSeries, isStudioByob, isAdultOnly, matchesClassFilter, workshopCraft, unitFromCoverage, formatWorkshopPrice, WORKSHOP_FILTERS } from "@/lib/workshopFilters";

export const AVAILABILITY_WINDOW_DAYS = 60;
export const WHEEL_CLUB_KEY = "chicago-wheel-club";
const STUDIO_CALENDARS = STUDIO_BOOKING_CALENDARS;
const OVERRIDES = new Map(ACTIVITY_MANIFEST.map(item => [item.appointmentTypeId, item]));
const PLACEHOLDER: ApprovedPhoto = {
  filename: "workshop-placeholder.svg", driveFileId: "", path: "/images/workshop-placeholder.svg",
  width: 960, height: 720, alt: "Color Cocktail Factory workshop — photo coming soon", focalPosition: "50% 50%",
};

/** Optional presentation overrides, never a public catalog allowlist. */
export const SECONDARY_PHOTOS: Readonly<Record<number, ApprovedPhoto & { contain?: boolean }>> = {
  79006071: { ...DATE_NIGHT_PROFILE_PHOTOS.secondary, contain: true },
  91935746: { ...DATE_NIGHT_PROFILE_PHOTOS.secondary, contain: true },
  94782880: { ...WHEEL_VASE_PHOTOS.secondary, contain: true },
  101410694: { ...WHEEL_VASE_PHOTOS.secondary, contain: true },
  79181599: { filename: "cat-vase-studio-couple.webp", driveFileId: "", path: "/images/classes/cat-vase-studio-couple.webp", alt: "Two studio guests holding their handbuilt clay cat vases", width: 1536, height: 1404, focalPosition: "50% 50%", contain: true },
  79186725: { filename: "mug-bowl-creative-inspiration.webp", driveFileId: "", path: "/images/classes/mug-bowl-creative-inspiration.webp", alt: "An unfinished handbuilt clay mug and bowl.", width: 1536, height: 1024, focalPosition: "50% 50%", contain: true },
  90210750: { filename: "mug-bowl-creative-inspiration.webp", driveFileId: "", path: "/images/classes/mug-bowl-creative-inspiration.webp", alt: "An unfinished handbuilt clay mug and bowl.", width: 1536, height: 1024, focalPosition: "50% 50%", contain: true },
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
  if (/\bwater[\s-]*colou?rs?\b/i.test(live.title)) return WATERCOLOR_COVER;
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
  const assignedCalendars = [...new Set([...(live.calendarIds ?? []), ...(slots ?? [])
    .filter(slot => Number(slot.appointmentTypeID) === id)
    .map(slot => Number(slot.calendarID))])];
  let city = live.location;
  if (city === "unknown") {
    const locations = (Object.keys(STUDIO_CALENDARS) as HomepageCity[]).filter(location => assignedCalendars.includes(STUDIO_CALENDARS[location]));
    if (locations.length === 1) city = locations[0];
    else if (!locations.length && old?.city !== "unknown" && old?.city) city = old.city;
  }
  const override = old?.city === city ? old : undefined;
  const normalizedTitle = (value: string) => value.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
  const sameListing = Boolean(override && normalizedTitle(override.acuityTitle) === normalizedTitle(live.title));
  // A renamed/re-purposed Acuity listing retains its ID; stale marketing wording
  // and static detail routes must not override a changed product.
  const title = (sameListing && override ? override.title : live.title).replace(/&(?:amp;)+/gi, "&");
  const marketing = sameListing && override?.eligibility === "ready" ? override.description : "";
  const safeMarketing = marketing && !/\$\s*\d|\b(?:one|1|two|2|single)\s+(?:ticket|registration)|\bper (?:person|ticket|couple)\b/i.test(marketing);
  const calendarIds = city === "chicago" || city === "eugene"
    ? [STUDIO_CALENDARS[city]]
    : [...new Set((live.calendarIds ?? []).map(Number))];
  const bookingUrl = catalogAppointmentBookingUrl({ ...live, location: city, calendarIds: assignedCalendars }, city);
  const localDetail = city === "eugene" ? eugeneWorkshopDetailPath(id, live.title) : null;
  const existingDetail = localDetail ?? (id === 101260659 || id === 97861588 ? "/activities/ceramic-chess"
    : id === 101260263 ? "/activities/cat-vase"
    : sameListing && override?.eligibility === "ready" ? override.detailUrl : null);
  const linkedDetail = (city === "chicago" || city === "eugene") && (!existingDetail || id === 101143700)
    ? workshopPath(city,id,live.title) : existingDetail;
  return {
    key: override?.key ?? `${city}-acuity-${id}`,
    title, acuityTitle: live.title,
    description: safeMarketing ? marketing : live.shortDescription || live.description.slice(0, 320) || "Explore this creative workshop at Color Cocktail Factory.",
    appointmentTypeId: id, calendarIds, city, mode: city === "online" ? "online" : "in-person",
    image: cardPhoto(live, sameListing ? override : undefined), detailUrl: bookingUrl ? linkedDetail : null,
    bookingUrl, priority: override?.priority ?? 150,
    adultThemed: isAdultOnly({ title: live.title, category: live.category, adultThemed: sameListing ? override?.adultThemed : undefined }),
    minimumAge: sameListing ? override?.minimumAge : null,
    ageRestriction: sameListing ? override?.ageRestriction ?? null : null,
    beginnerFriendly: sameListing ? override?.beginnerFriendly ?? null : null, byob: null, eligibility: "ready", reviewNote: null,
    verifiedAt: override?.verifiedAt ?? "",
  };
}

/** Accept only a slot belonging to the exact offering and its correct studio. */
export function workshopSlotTime(activity: Pick<ActivityDefinition, "appointmentTypeId" | "city" | "calendarIds">, slot: PublicClassSlot, now: Date, daysAhead: number, includeSoldOut = false): string | null {
  if (Number(slot.appointmentTypeID) !== activity.appointmentTypeId || !(Number.isFinite(slot.slotsAvailable) && (includeSoldOut ? slot.slotsAvailable >= 0 : slot.slotsAvailable > 0))) return null;
  if (activity.calendarIds.length && !activity.calendarIds.includes(Number(slot.calendarID))) return null;
  if (activity.city === "unknown") return null;
  const tz = activity.city === "eugene" ? STUDIO_LOCATIONS.eugene.timeZone : STUDIO_LOCATIONS.chicago.timeZone;
  const hasOffset = /(?:[+-]\d{2}:?\d{2}|Z)$/i.test(slot.time);
  const date = hasOffset ? new Date(slot.time) : fromZonedTime(slot.time, tz);
  const ms = date.getTime();
  if (!Number.isFinite(ms) || ms <= now.getTime() || ms > now.getTime() + daysAhead * 86400000) return null;
  return hasOffset ? slot.time : date.toISOString();
}

// Acuity can list each lesson as a slot. Only the cohort start accepts enrollment.
const wheelStartDates = new Map(wheelCourses.filter(course => course.enabled && !course.closed).map(course => {
  const [, month, day] = course.dates.match(/, ([A-Za-z]+) (\d+)/) ?? [];
  return [Number(course.id), month + " " + day + " " + course.slug.slice(-4)] as const;
}));
function courseStart(activity: ActivityDefinition) {
  const known = wheelStartDates.get(activity.appointmentTypeId);
  if (known) return known;
  const club = activity.acuityTitle.match(/^Wheel Club\b.*?\|\s*([A-Za-z]+) (\d+).*?, (\d{4})/i);
  return club ? club[1].slice(0, 3) + " " + club[2] + " " + club[3] : null;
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
    const verifiedBooking = Boolean(live && definition.bookingUrl);
    const start = courseStart(definition);
    const isStart = (time: string) => !start || formatInTimeZone(new Date(time), STUDIO_LOCATIONS.chicago.timeZone, "MMM d yyyy") === start;
    const times = [...new Set((slots ?? []).flatMap(slot => {
      const time = verifiedBooking ? workshopSlotTime(definition, slot, now, daysAhead) : null;
      return time && isStart(time) ? [time] : [];
    }))].sort((a,b) => Date.parse(a) - Date.parse(b));
    const calendarSlots = [...new Map((slots ?? []).flatMap(slot => {
      const time = verifiedBooking ? workshopSlotTime(definition, slot, now, daysAhead, true) : null;
      return time && isStart(time) ? [[`${time}:${slot.calendarID}`, { time, calendarId: Number(slot.calendarID), spots: slot.slotsAvailable }] as const] : [];
    })).values()].sort((a, b) => Date.parse(a.time) - Date.parse(b.time));
    const rawPrice = live?.pricing.price;
    const currentPrice = typeof rawPrice === "number" && Number.isFinite(rawPrice) && rawPrice >= 0 ? rawPrice : null;
    const promo = live ? getPromotionalOverride(definition.appointmentTypeId, now.getTime()) : null;
    // Tiny Jungle admission covers a child and participating adult; keep the live price.
    const priceUnit = definition.appointmentTypeId === 101379213 && definition.city === "chicago"
      ? "for two — one child and one adult" as const
      : unitFromCoverage(live?.pricing.covers);
    const appliedPromo = promo && currentPrice === promo.promoPrice && promo.priceUnit === priceUnit ? promo : null;
    const formerPrice = appliedPromo && appliedPromo.regularPrice > appliedPromo.promoPrice
      ? { amount: appliedPromo.regularPrice, evidence: "Original verified price" } : null;
    const classification = { ...definition, title: (live?.title ?? definition.acuityTitle).replace(/&(?:amp;)+/gi, "&"), description: live?.description ?? definition.description, category: live?.category, kind: live?.kind };
    return {
      ...definition, bookingUrl: verifiedBooking ? definition.bookingUrl : null, detailUrl: verifiedBooking ? definition.detailUrl : null, category: workshopCraft(classification),
      secondaryImage: SECONDARY_PHOTOS[definition.appointmentTypeId],
      durationMinutes: live?.durationMinutes && live.durationMinutes > 0 ? live.durationMinutes : null,
      listingDescription: live?.description ?? null, pickupNotes: live?.pickupNotes ?? [],
      upcomingSessions: times.slice(0, 3), filterSessions: times, filterSpots: times.map(time => calendarSlots.find(slot => slot.time === time)?.spots ?? 0), calendarSlots,
      isSeries: isClassSeries(classification), kidsFamily: isKidsFamily(classification),
      currentPrice, priceUnit, priceEvidence: live?.pricing.evidence ?? null,
      formerPrice, flashSale: appliedPromo?.flashSale ?? false, flashSaleLabel: appliedPromo?.flashSaleLabel ?? null,
      nextAvailability: times[0] ?? null,
      availabilityState: !slots || !verifiedBooking ? "unavailable" : times.length ? "available" : "empty-window",
      offeringState: live ? "active" : "unverified",
      beginnerFriendly: live ? /beginner|no (?:prior )?experience (?:is )?(?:needed|necessary|required)/i.test(live.title + " " + live.description) || definition.beginnerFriendly : null,
      byob: definition.city !== "unknown" && isStudioByob(classification),
    };
  });
  return { activities, checkedAt: now.toISOString(), catalogState: catalog ? "verified" : "unavailable", availabilityState: slots ? "verified" : "unavailable", availabilityWindowDays: daysAhead };
}

export function groupChicagoWheelClub(activities: HomepageActivity[]): (HomepageActivity & { bookingUrl: string }) | undefined {
  const cohorts = activities.filter((activity): activity is HomepageActivity & { bookingUrl: string } =>
    activity.city === "chicago" && activity.offeringState === "active" && Boolean(activity.bookingUrl) &&
    activity.isSeries === true && /^Wheel Club\b/i.test(activity.acuityTitle),
  );
  const first = cohorts[0];
  if (!first) return;
  const ids = cohorts.map(cohort => cohort.appointmentTypeId);
  const filterSessions = [...new Set(cohorts.flatMap(cohort =>
    cohort.filterSessions ?? cohort.upcomingSessions ?? (cohort.nextAvailability ? [cohort.nextAvailability] : []),
  ))]
    .sort((left, right) => Date.parse(left) - Date.parse(right));
  const prices = cohorts.flatMap(cohort => cohort.currentPrice === null ? [] : [cohort.currentPrice]);
  return {
    ...first,
    key: WHEEL_CLUB_KEY,
    title: "Wheel Club | Kids’ Wheel Throwing Series",
    description: "A four-week pottery wheel course for ages 9–13. Choose a date range for all four classes.",
    analyticsContentId: ids.length === 1 ? String(first.appointmentTypeId) : "activity:wheel-club",
    bookingUrl: ids.length === 1 ? first.bookingUrl : appointmentGroupBookingUrl(ids, STUDIO_CALENDARS.chicago),
    bookingVariantIds: ids,
    bookingVariants: cohorts,
    currentPrice: prices.length ? Math.min(...prices) : null,
    formerPrice: null,
    flashSale: false,
    flashSaleLabel: null,
    durationMinutes: cohorts.every(cohort => cohort.durationMinutes === first.durationMinutes) ? first.durationMinutes : null,
    detailUrl: first.detailUrl,
    listingDescription: null,
    pickupNotes: [],
    filterSessions,
    upcomingSessions: filterSessions.slice(0, 3),
    nextAvailability: filterSessions[0] ?? null,
    availabilityState: filterSessions.length ? "available"
      : cohorts.every(cohort => cohort.availabilityState === "empty-window") ? "empty-window" : "unavailable",
  };
}

export function activitiesForCity(activities: HomepageActivity[], city: HomepageCity): HomepageActivity[] {
  let visible = activities.filter(activity =>
    (activity.city === city || activity.city === "online" || activity.city === "unknown") &&
    activity.eligibility === "ready" && activity.image &&
    activity.offeringState !== "inactive",
  );
  const wheelClub = city === "chicago" ? groupChicagoWheelClub(visible) : undefined;
  if (wheelClub) {
    visible = [...visible.filter(activity => !wheelClub.bookingVariantIds?.includes(activity.appointmentTypeId)), wheelClub];
  }
  const lampKeys = new Set(["chicago-turkish-lamp", "chicago-hanging-turkish-lamp", "chicago-date-night-turkish-lamp"]);
  const lamps = visible.filter(activity => lampKeys.has(activity.key) && activity.bookingUrl);
  if (lamps.length) {
    const primary = lamps.find(activity => activity.key === "chicago-turkish-lamp") ?? lamps[0];
    const bookingUrl = lamps.length === 1 ? primary.bookingUrl : appointmentGroupBookingUrl(lamps.map(lamp => lamp.appointmentTypeId), STUDIO_CALENDARS[city]);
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
      bookingUrl,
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
    return [...visible.filter(activity => !lamps.includes(activity)), combined]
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
  if (activity.key === WHEEL_CLUB_KEY && activity.currentPrice !== null &&
    activity.bookingVariants?.every(variant => variant.currentPrice === activity.currentPrice && variant.priceUnit === activity.priceUnit)) {
    return formatWorkshopPrice(activity.currentPrice, activity.priceUnit);
  }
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
  ...WORKSHOP_FILTERS,
  "Online",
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
