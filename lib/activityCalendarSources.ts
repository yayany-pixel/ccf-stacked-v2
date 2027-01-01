import { getActivityDetailBySlug } from "@/lib/activityRegistry";
import { directCalendarUrl, matchingActivities, type ActivitySource, type ScheduleCity } from "@/lib/activitySchedule";
import { type ActivityPricing, TURKISH_LAMP_OPTIONS } from "@/lib/pricing";
import { appointmentGroupBookingUrl, STUDIO_BOOKING_CALENDARS } from "@/lib/booking";
import { buildHomepageData } from "@/lib/homepage/data";
import type { CatalogClass } from "@/lib/askccf/catalog";
import { EUGENE_WORKSHOPS } from "@/lib/eugeneWorkshopRoutes";
import { ACTIVITY_MANIFEST } from "@/lib/homepage/manifest";

// Resolve on the server so the entire activity registry isn't shipped with the calendar.
export function activitySources(slug: string, pricing?: ActivityPricing, onlyCity?: ScheduleCity, catalog?: CatalogClass[] | null): ActivitySource[] {
  if (["private-parties", "gift-cards", "glass-blowing"].includes(slug)) return [];
  const cities: ScheduleCity[] = onlyCity ? [onlyCity] : ["chicago", "eugene", "online"];
  const detail = getActivityDetailBySlug(slug);
  // Category entries in the registry have placeholder IDs. Only use the
  // same live catalog and eligibility rules as the on-page calendar.
  if (slug === "handbuilding" || slug === "painting" || slug === "paper-pigment" || slug === "parent-and-me") {
    const verified = catalog ? buildHomepageData(catalog, null).activities : [];
    return cities.flatMap((city): ActivitySource[] => {
      if (city === "online") return [];
      const source: ActivitySource = { city, group: slug };
      const url = directCalendarUrl(matchingActivities(verified, source));
      if (url) source.fallback = url;
      return [source];
    });
  }
  return cities.flatMap((city): ActivitySource[] => {
    if (slug === "turkish-lamp") {
      if (city !== "chicago") return [];
      const options = pricing?.variants?.length ? pricing.variants : TURKISH_LAMP_OPTIONS;
      const fallback = pricing?.variants?.length && pricing.variants.every(v => v.city === city && v.calendarIds?.includes(STUDIO_BOOKING_CALENDARS.chicago))
        ? appointmentGroupBookingUrl(pricing.variants.map(v => v.id), STUDIO_BOOKING_CALENDARS.chicago) : undefined;
      return [{ city, fallback, offerings: options.map(o => ({ id: o.id,
        title: ACTIVITY_MANIFEST.find(item => item.appointmentTypeId === o.id)?.acuityTitle })) }];
    }
    const destination = pricing?.destinations[city] ?? detail?.destinations[city];
    if (!destination) return [];
    return [{ city, offerings: [{ id: destination.appointmentTypeId, title: destination.verifiedTitle }],
      fallback: pricing?.destinations[city]?.bookingUrl }];
  });
}

export function eugeneSources(slug: string, appointment?: number, cards?: {slug: string}[]): ActivitySource[] {
  if (appointment) return [{ city: "eugene", offerings: [{ id: appointment }],
    fallback: appointmentGroupBookingUrl([appointment], STUDIO_BOOKING_CALENDARS.eugene) }];
  if (!["beginner-wheel", "handbuilding", "paper-pigment", "painting", "date-night"].includes(slug)) return [];
  const ids = (cards ?? []).flatMap(card => {
    if (card.slug === "paper-pigment") return [EUGENE_WORKSHOPS["saturday-watercolor-club"].id, EUGENE_WORKSHOPS["date-night-watercolor"].id];
    const entry = EUGENE_WORKSHOPS[card.slug as keyof typeof EUGENE_WORKSHOPS];
    return entry ? [entry.id] : [];
  });
  return ids.length ? [{ city: "eugene", offerings: ids.map(id => ({ id })),
    fallback: appointmentGroupBookingUrl(ids, STUDIO_BOOKING_CALENDARS.eugene) }] : [];
}
