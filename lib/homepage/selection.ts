import { WHEEL_CLUB_KEY, type HomepageFilter } from "./data";
import type { HomepageActivity } from "./types";
import { matchesClassFilter, matchesWorkshopDate } from "@/lib/workshopFilters";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { appointmentGroupBookingUrl, STUDIO_BOOKING_CALENDARS } from "@/lib/booking";

function searchableText(activity: HomepageActivity) {
  return `${activity.title} ${activity.description}`.toLowerCase();
}

function sessionsFor(activity: HomepageActivity, now: number) {
  return [...new Set([
    ...(activity.filterSessions ?? activity.upcomingSessions ?? []),
    ...(activity.nextAvailability ? [activity.nextAvailability] : []),
  ])].filter(session => Number.isFinite(Date.parse(session)) && Date.parse(session) > now)
    .sort((left, right) => Date.parse(left) - Date.parse(right));
}

function groupedBookingUrl(activity: HomepageActivity, variants: HomepageActivity[]) {
  const bookable = variants.filter(variant => variant.bookingUrl);
  if (!bookable.length) return null;
  if (bookable.length === 1) return bookable[0].bookingUrl;
  const { city } = activity;
  const calendar = city === "chicago" || city === "eugene" ? STUDIO_BOOKING_CALENDARS[city] : undefined;
  return appointmentGroupBookingUrl(bookable.map(variant => variant.appointmentTypeId), calendar);
}

/**
 * A grouped class must show the dates and price of the experience being sought.
 * Run before the ordinary search, price, and date-window filters. The optional
 * clock keeps this helper pure; pass the same timestamp as the date filter.
 * Words found only in the parent description are left to the ordinary search.
 */
export function narrowHomepageVariants(
  activity: HomepageActivity,
  filter: HomepageFilter,
  queryWords: string[],
  now = Number.NEGATIVE_INFINITY,
  dateWindow = "any",
  budget = false,
): HomepageActivity | null {
  const variants = activity.bookingVariants;
  if (!variants?.length || variants.length < 2) return activity;

  const words = [...new Set(queryWords.map(word => word.trim().toLowerCase()).filter(Boolean))];
  // Only words present in an actual variant can establish variant-specific
  // intent. Generic parent copy must not accidentally remove every option.
  const variantWords = words.filter(word => variants.some(variant => searchableText(variant).includes(word)));
  const selected = variants.filter(variant =>
    matchesClassFilter(variant, filter) &&
    (!budget || (variant.currentPrice !== null && variant.currentPrice < 40)) &&
    (dateWindow === "any" || sessionsFor(variant, now).some(start => matchesWorkshopDate(start, dateWindow, now, STUDIO_LOCATIONS[variant.city === "eugene" ? "eugene" : "chicago"].timeZone))) &&
    variantWords.every(word => searchableText(variant).includes(word)),
  );
  if (!selected.length) return null;
  if (selected.length === variants.length) return activity;

  if (selected.length === 1) {
    const variant = selected[0];
    const upcomingSessions = sessionsFor(variant, now).slice(0, 3);
    return {
      ...variant,
      // An exact variant gets its own React and analytics identity. The shared
      // detail page still explains the complete lamp family before booking.
      key: variant.key,
      detailUrl: activity.detailUrl || variant.detailUrl,
      priority: activity.priority,
      bookingVariantIds: undefined,
      bookingVariants: undefined,
      analyticsContentId: String(variant.appointmentTypeId),
      upcomingSessions,
      filterSessions: sessionsFor(variant, now),
      nextAvailability: upcomingSessions[0] ?? null,
      availabilityState: upcomingSessions.length ? "available" : variant.availabilityState === "empty-window" ? "empty-window" : "unavailable",
    };
  }

  const primary = selected[0];
  const prices = selected.map(variant => variant.currentPrice)
    .filter((price): price is number => typeof price === "number" && Number.isFinite(price) && price >= 0);
  const upcomingSessions = [...new Set(selected.flatMap(variant => sessionsFor(variant, now)))].sort((left, right) => Date.parse(left) - Date.parse(right)).slice(0, 3);
  return {
    ...activity,
    appointmentTypeId: primary.appointmentTypeId,
    calendarIds: [...new Set(selected.flatMap(variant => variant.calendarIds))],
    description: activity.key === WHEEL_CLUB_KEY
      ? activity.description
      : `Choose from ${selected.map(variant => variant.title).join(" or ")}.`,
    bookingUrl: groupedBookingUrl(activity, selected),
    bookingVariantIds: selected.map(variant => variant.appointmentTypeId),
    bookingVariants: selected,
    analyticsContentId: activity.analyticsContentId || `activity:${activity.key}`,
    currentPrice: prices.length ? Math.min(...prices) : null,
    priceEvidence: null,
    formerPrice: null,
    flashSale: false,
    flashSaleLabel: null,
    durationMinutes: selected.every(variant => variant.durationMinutes === primary.durationMinutes) ? primary.durationMinutes : null,
    listingDescription: null,
    pickupNotes: [],
    beginnerFriendly: selected.every(variant => variant.beginnerFriendly) || null,
    byob: selected.every(variant => variant.byob) || null,
    upcomingSessions,
    filterSessions: [...new Set(selected.flatMap(variant => sessionsFor(variant, now)))],
    nextAvailability: upcomingSessions[0] ?? null,
    availabilityState: upcomingSessions.length ? "available" : selected.every(variant => variant.availabilityState === "empty-window") ? "empty-window" : "unavailable",
  };
}
