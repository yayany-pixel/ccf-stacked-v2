import { getActivityDetailBySlug } from "@/lib/activityRegistry";
import type { ActivitySource, ScheduleCity } from "@/lib/activitySchedule";
import { type ActivityPricing, TURKISH_LAMP_OPTIONS } from "@/lib/pricing";
import { EUGENE_WORKSHOPS } from "@/lib/eugeneWorkshopRoutes";
import { ACTIVITY_MANIFEST } from "@/lib/homepage/manifest";

// Resolve on the server so the entire activity registry isn't shipped with the calendar.
export function activitySources(slug: string, pricing?: ActivityPricing, onlyCity?: ScheduleCity): ActivitySource[] {
  if (["private-parties", "gift-cards", "glass-blowing"].includes(slug)) return [];
  const cities: ScheduleCity[] = onlyCity ? [onlyCity] : ["chicago", "eugene", "online"];
  const detail = getActivityDetailBySlug(slug);
  return cities.flatMap((city): ActivitySource[] => {
    // Category pages have placeholder registry IDs. Never treat them as class IDs.
    if (slug === "handbuilding" || slug === "painting" || slug === "paper-pigment" || slug === "parent-and-me") {
      return city === "online" ? [] : [{ city, group: slug }];
    }
    if (slug === "turkish-lamp") {
      if (city !== "chicago") return [];
      const options = pricing?.variants?.length ? pricing.variants : TURKISH_LAMP_OPTIONS;
      return [{ city, offerings: options.map(o => ({ id: o.id,
        title: ACTIVITY_MANIFEST.find(item => item.appointmentTypeId === o.id)?.acuityTitle })) }];
    }
    const destination = pricing?.destinations[city] ?? detail?.destinations[city];
    if (!destination) return [];
    return [{ city, offerings: [{ id: destination.appointmentTypeId, title: destination.verifiedTitle }],
      fallback: pricing?.destinations[city]?.bookingUrl }];
  });
}

export function eugeneSources(slug: string, appointment?: number, cards?: {slug: string}[]): ActivitySource[] {
  if (appointment) return [{ city: "eugene", offerings: [{ id: appointment }] }];
  if (!["beginner-wheel", "handbuilding", "paper-pigment", "painting", "date-night"].includes(slug)) return [];
  const ids = (cards ?? []).flatMap(card => {
    if (card.slug === "paper-pigment") return [EUGENE_WORKSHOPS["saturday-watercolor-club"].id, EUGENE_WORKSHOPS["date-night-watercolor"].id];
    const entry = EUGENE_WORKSHOPS[card.slug as keyof typeof EUGENE_WORKSHOPS];
    return entry ? [entry.id] : [];
  });
  return ids.length ? [{ city: "eugene", offerings: ids.map(id => ({ id })) }] : [];
}
