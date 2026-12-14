/** Public events use the same Acuity catalog and availability as checkout. */
import { getCatalog, getPublicClassSchedule } from "@/lib/askccf/catalog";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { eventBookingUrl } from "@/lib/booking";
import { buildHomepageData, workshopSlotTime, AVAILABILITY_WINDOW_DAYS } from "@/lib/homepage/data";
import type { HomepageData } from "@/lib/homepage/types";
import type { CatalogClass, PublicClassSlot } from "@/lib/askccf/catalog";
import { workshopCover } from "@/lib/homepage/photos";
import { isKidsFamily, isClassSeries, isStudioByob, isAdultOnly, unitFromCoverage, formatWorkshopPrice } from "@/lib/workshopFilters";

export type NormalizedEvent = {
  id: string;
  source: "acuity";
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  city: "Chicago" | "Eugene" | "Virtual";
  timeZone: string;
  venueName: string;
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
  postalCode: string;
  addressCountry: string;
  imageUrl: string | null;
  secondaryImage?: { path: string; alt: string };
  price: number | null;
  ticketUnit: string;
  formattedPrice: string | null;
  currency: string;
  bookingUrl: string;
  category: string;
  appointmentTypeId?: number;
  kidsFamily?: boolean;
  isSeries?: boolean;
  adultThemed?: boolean;
  byob?: boolean;
  status: "scheduled" | "cancelled";
  lastUpdated: string;
  slug: string;
};

export function eventCategory(title: string): string {
  const text = title.toLowerCase();
  if (/soap holder|candle holder|lantern|chess set/.test(text)) return "Handbuilding";
  if (/paint pottery/.test(text)) return "Pottery Painting";
  if (/water ?color/.test(text)) return "Watercolor";
  if (/turkish.*lamp/.test(text)) return "Turkish Lamps";
  if (/mosaic/.test(text)) return "Mosaics";
  if (/wine glass.*paint/.test(text)) return "Painting";
  if (/glass/.test(text)) return "Glass Art";
  if (/bonsai/.test(text)) return "Bonsai";
  if (/terrarium/.test(text)) return "Terrariums";
  if (/candle making/.test(text)) return "Candle Making";
  if (/soap|bath bomb/.test(text)) return "Soap & Bath";
  if (/paint|pigment|draw/.test(text) && !/wheel|ceramic|pottery/.test(text)) return "Painting";
  if (/wheel|throwing|spin a spell/.test(text)) return "Wheel Throwing";
  if (/handbuild|clay|ceramic|pottery|porcelain|cauldron|mug|bowl|vase|dildo/.test(text)) return "Handbuilding";
  return "Creative Workshops";
}

/** Both the class gallery and session calendar derive from one snapshot. */
export function buildEventsFromCatalog(catalog: CatalogClass[], slots: PublicClassSlot[] | null, now = new Date(), daysAhead = AVAILABILITY_WINDOW_DAYS): { data: HomepageData; events: NormalizedEvent[] } {
  const data = buildHomepageData(catalog, slots, now, daysAhead);
  const classes = new Map(data.activities.map(item => [item.appointmentTypeId, item]));
  const events = new Map<string, NormalizedEvent>();
  for (const slot of slots ?? []) {
    const item = classes.get(Number(slot.appointmentTypeID));
    if (!item || !item.bookingUrl || item.city === "unknown") continue;
    const time = workshopSlotTime(item, slot, now, daysAhead);
    if (!time) continue;
    const start = new Date(time);
    const tz = item.city === "eugene" ? STUDIO_LOCATIONS.eugene.timeZone : STUDIO_LOCATIONS.chicago.timeZone;
    const studio = item.city === "online" ? null : STUDIO_LOCATIONS[item.city];
    const city = studio?.label ?? "Virtual";
    const slug = `acuity-${item.appointmentTypeId}-${start.toISOString().slice(0, 10)}-${slot.time.replace(/\D/g, "").slice(8, 12)}`;
    const id = `${slug}-${slot.calendarID}`;
    const key = `${item.appointmentTypeId}:${city}:${start.toISOString()}`;
    events.set(key, {
      id, slug, source: "acuity", title: item.title, description: item.listingDescription || item.description,
      startDate: start.toISOString(),
      endDate: new Date(start.getTime() + (Number(slot.duration) || item.durationMinutes || 90) * 60000).toISOString(),
      city, timeZone: tz, venueName: studio ? `Color Cocktail Factory — ${city}` : "Live online workshop",
      streetAddress: studio?.streetAddress ?? "", addressLocality: studio?.addressLocality ?? "",
      addressRegion: studio?.addressRegion ?? "", postalCode: studio?.postalCode ?? "", addressCountry: studio?.addressCountry ?? "",
      imageUrl: workshopCover(item).path, price: item.currentPrice,
      secondaryImage: item.detailUrl === "/activities/date-night-wheel" || item.detailUrl === "/eugene/date-night-wheel" || item.detailUrl === "/activities/wheel-vase" || item.appointmentTypeId === 101410694
        ? item.secondaryImage : undefined,
      ticketUnit: item.priceUnit, formattedPrice: item.currentPrice === null ? null : formatWorkshopPrice(item.currentPrice, item.priceUnit),
      currency: "USD", bookingUrl: eventBookingUrl(item.appointmentTypeId, time, Number(slot.calendarID)),
      category: item.category ?? eventCategory(item.title), appointmentTypeId: item.appointmentTypeId,
      kidsFamily: item.kidsFamily, isSeries: item.isSeries, adultThemed: item.adultThemed, byob: Boolean(item.byob),
      status: "scheduled", lastUpdated: now.toISOString(),
    });
  }
  return { data, events: [...events.values()].sort((a,b) => Date.parse(a.startDate) - Date.parse(b.startDate) || a.id.localeCompare(b.id, "en")) };
}

export async function getEventsSnapshot(daysAhead = AVAILABILITY_WINDOW_DAYS) {
  const [catalog, schedule] = await Promise.allSettled([getCatalog(), getPublicClassSchedule(daysAhead)]);
  if (catalog.status === "rejected") throw catalog.reason;
  return buildEventsFromCatalog(catalog.value, schedule.status === "fulfilled" ? schedule.value : null, new Date(), daysAhead);
}

export async function getAllEvents(daysAhead = AVAILABILITY_WINDOW_DAYS): Promise<NormalizedEvent[]> {
  const snapshot = await getEventsSnapshot(daysAhead);
  if (snapshot.data.availabilityState === "unavailable") throw new Error("Acuity schedule unavailable");
  return snapshot.events;
}

export async function getEventBySlug(slug: string): Promise<NormalizedEvent | null> {
  return (await getAllEvents()).find(event => event.slug === slug) ?? null;
}

export function eventImageSchema(event: Pick<NormalizedEvent, "imageUrl" | "secondaryImage">) {
  if (!event.imageUrl) return undefined;
  const origin = "https://colorcocktailfactory.com";
  const cover = new URL(event.imageUrl, origin).href;
  return event.secondaryImage ? [cover, new URL(event.secondaryImage.path, origin).href] : cover;
}

export function eventLocationSchema(event: NormalizedEvent) {
  return event.city === "Virtual" ? {
    "@type": "VirtualLocation", url: event.bookingUrl,
  } : {
    "@type": "Place", name: event.venueName,
    address: { "@type": "PostalAddress", streetAddress: event.streetAddress,
      addressLocality: event.addressLocality, addressRegion: event.addressRegion,
      postalCode: event.postalCode, addressCountry: event.addressCountry },
  };
}
