/** Public events use the same Acuity catalog and availability as checkout. */
import { studioMonths, type Studio, exclusiveEnd, eventDays, eventDateRange } from "./chicagoDates";
import { getCatalog, getPublicClassSchedule, stripConflictingOpenStudioDuration } from "@/lib/askccf/catalog";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { eventBookingUrl, STUDIO_BOOKING_CALENDARS } from "@/lib/booking";
import { buildHomepageData, workshopSlotTime, AVAILABILITY_WINDOW_DAYS } from "@/lib/homepage/data";
import type { HomepageData } from "@/lib/homepage/types";
import type { CatalogClass, PublicClassSlot } from "@/lib/askccf/catalog";
import { workshopCover } from "@/lib/homepage/photos";
import { formatWorkshopPrice } from "@/lib/workshopFilters";
import { readUpcomingEventRefs, readVerifiedEvent, removeUnpublishedEvents, removeVerifiedEvent, saveVerifiedEvents } from "@/lib/eventArchive.server";

export type EventAvailability = "bookable" | "sold-out" | "closed" | "unconfirmed";

export type NormalizedEvent = {
  id: string;
  source: "acuity";
  detailUrl?: string | null;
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
  appointmentTypeId: number;
  calendarId: number;
  availability: EventAvailability;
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

// Acuity returns Pacific offsets when a calendar is selected, but the existing
// dated URLs use the account's Central clock and the UTC calendar date.
const accountClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "America/Chicago", hourCycle: "h23", hour: "2-digit", minute: "2-digit",
});
function eugeneSlug(typeId: number, start: Date) {
  return `acuity-${typeId}-${start.toISOString().slice(0, 10)}-${accountClock.format(start).replace(":", "")}`;
}

/** Both the class gallery and session calendar derive from one snapshot. */
export function buildEventsFromCatalog(catalog: CatalogClass[], slots: PublicClassSlot[] | null, now = new Date(), daysAhead = AVAILABILITY_WINDOW_DAYS, includeUnavailable = false): { data: HomepageData; events: NormalizedEvent[] } {
  const data = buildHomepageData(catalog, slots, now, daysAhead);
  const classes = new Map(data.activities.map(item => [item.appointmentTypeId, item]));
  const events = new Map<string, NormalizedEvent>();
  for (const slot of slots ?? []) {
    const item = classes.get(Number(slot.appointmentTypeID));
    if (!item || !item.bookingUrl || item.city === "unknown") continue;
    const time = workshopSlotTime(item, slot, now, daysAhead, includeUnavailable);
    if (!time) continue;
    const start = new Date(time);
    const tz = item.city === "eugene" ? STUDIO_LOCATIONS.eugene.timeZone : STUDIO_LOCATIONS.chicago.timeZone;
    const studio = item.city === "online" ? null : STUDIO_LOCATIONS[item.city];
    const city = studio?.label ?? "Virtual";
    const slug = item.city === "eugene" ? eugeneSlug(item.appointmentTypeId, start) : `acuity-${item.appointmentTypeId}-${start.toISOString().slice(0, 10)}-${slot.time.replace(/\D/g, "").slice(8, 12)}`;
    const calendarId = Number(slot.calendarID);
    if (!Number.isSafeInteger(calendarId) || calendarId <= 0) continue;
    const id = `${slug}-${calendarId}`;
    events.set(slug, {
      id, slug, source: "acuity", detailUrl: item.detailUrl, title: item.title, description: item.listingDescription || item.description,
      startDate: start.toISOString(),
      endDate: new Date(start.getTime() + (Number(slot.duration) || item.durationMinutes || 90) * 60000).toISOString(),
      city, timeZone: tz, venueName: studio ? `Color Cocktail Factory — ${city}` : "Live online workshop",
      streetAddress: studio?.streetAddress ?? "", addressLocality: studio?.addressLocality ?? "",
      addressRegion: studio?.addressRegion ?? "", postalCode: studio?.postalCode ?? "", addressCountry: studio?.addressCountry ?? "",
      imageUrl: workshopCover(item).path, price: item.currentPrice,
      secondaryImage: item.detailUrl === "/activities/date-night-wheel" || item.detailUrl === "/eugene/date-night-wheel" || item.detailUrl === "/activities/wheel-vase" || item.appointmentTypeId === 101410694
        ? item.secondaryImage : undefined,
      ticketUnit: item.priceUnit, formattedPrice: item.currentPrice === null ? null : formatWorkshopPrice(item.currentPrice, item.priceUnit),
      currency: "USD", bookingUrl: eventBookingUrl(item.appointmentTypeId, time, calendarId),
      category: item.category ?? eventCategory(item.title), appointmentTypeId: item.appointmentTypeId, calendarId,
      availability: slot.slotsAvailable === 0 ? "sold-out" : includeUnavailable ? "unconfirmed" : "bookable",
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

// Available-only queries do extra work per occurrence. Split busy months
// into short intervals without putting annual schedule reads on detail pages.
async function getStudioBookableSlots(calendarId: number, range: { minDate: string; maxDate: string }) {
  const day = 86_400_000;
  const requests = [];
  const end = Date.parse(range.maxDate);
  for (let start = Date.parse(range.minDate); start <= end; start += 8 * day) {
    const minDate = new Date(start).toISOString().slice(0, 10);
    const maxDate = new Date(Math.min(end, start + 7 * day)).toISOString().slice(0, 10);
    requests.push(getPublicClassSchedule(8, false, {
      range: { minDate, maxDate }, calendarId, timeoutMs: 12_000, revalidate: 60,
    }));
  }
  return (await Promise.all(requests)).flat();
}

export async function getPublicEventInventory(appointmentTypeId?: string, range?: { minDate: string; maxDate: string }, calendarId?: number) {
  const checkedAt = new Date();
  const timeoutMs = appointmentTypeId ? 6_000 : 12_000;
  const days = range ? eventDays(checkedAt) : AVAILABILITY_WINDOW_DAYS;
  const bookingQuery = { appointmentTypeId, timeoutMs, range, calendarId, revalidate: appointmentTypeId ? 0 : 30 };
  const scheduleQuery = { appointmentTypeId, timeoutMs, range, calendarId, revalidate: appointmentTypeId ? 0 : 120 };
  const [catalogResult, bookable, schedule] = await Promise.allSettled([
    getCatalog({ fresh: Boolean(appointmentTypeId), timeoutMs }),
    calendarId && range
      ? getStudioBookableSlots(calendarId, range)
      : getPublicClassSchedule(AVAILABILITY_WINDOW_DAYS, false, bookingQuery),
    getPublicClassSchedule(AVAILABILITY_WINDOW_DAYS, true, scheduleQuery),
  ]);
  const catalog = catalogResult.status === "fulfilled" ? catalogResult.value : null;
  const bookableSlots = bookable.status === "fulfilled" ? bookable.value : null;
  const scheduledSlots = schedule.status === "fulfilled" ? schedule.value : null;
  const { data, events: openEvents } = buildEventsFromCatalog(catalog ?? [], bookableSlots, checkedAt, days);
  const scheduledEvents = buildEventsFromCatalog(catalog ?? [], scheduledSlots, checkedAt, days, true).events;
  const events = mergeEventAvailability(scheduledEvents, openEvents, bookableSlots !== null);
  const publicCalendars = catalog === null ? null : new Map(data.activities
    .filter(item => item.bookingUrl && item.city !== "unknown")
    .map(item => [item.appointmentTypeId, item.calendarIds]));

  return { checkedAt, events, publicCalendars, catalog, hasSchedule: bookableSlots !== null || scheduledSlots !== null };
}

export function mergeEventAvailability(scheduled: NormalizedEvent[], bookable: NormalizedEvent[], bookingFeedAvailable: boolean) {
  const events = new Map(scheduled.map(event => [event.slug, {
    ...event,
    availability: event.availability === "unconfirmed" && bookingFeedAvailable ? "closed" as const : event.availability,
  }]));
  for (const event of bookable) {
    const current = events.get(event.slug);
    // The public schedulable feed gates booking. A confirmed zero-seat
    // response for that same occurrence also takes precedence over an older open result.
    if (!current || current.id !== event.id || current.availability !== "sold-out") {
      events.set(event.slug, event);
    }
  }
  return [...events.values()];
}

function stillPublic(publicCalendars: Map<number, number[]> | null, typeId: number, calendarId: number) {
  if (!publicCalendars) return true;
  const calendars = publicCalendars.get(typeId);
  return calendars !== undefined && (!calendars.length || calendars.includes(calendarId));
}

// The Acuity account uses Central dates. Include the next account day for
// late Pacific sessions and trim to the exact local month before publishing.
function accountRange(studio: Studio, range: { minDate: string; maxDate: string }) {
  return studio === "eugene" ? { minDate: range.minDate, maxDate: exclusiveEnd(range.maxDate) } : range;
}

const monthFormatters = {
  chicago: new Intl.DateTimeFormat("sv-SE", { timeZone: STUDIO_LOCATIONS.chicago.timeZone, year: "numeric", month: "2-digit" }),
  eugene: new Intl.DateTimeFormat("sv-SE", { timeZone: STUDIO_LOCATIONS.eugene.timeZone, year: "numeric", month: "2-digit" }),
};
export function inStudioMonth(event: NormalizedEvent, studio: Studio, month: string) {
  if (event.city !== STUDIO_LOCATIONS[studio].label) return false;
  return monthFormatters[studio]
    .format(new Date(event.startDate)) === month;
}

export async function studioMonthEvents(studio: Studio, range: { minDate: string; maxDate: string }) {
  const inventory = await getPublicEventInventory(undefined, accountRange(studio, range), STUDIO_BOOKING_CALENDARS[studio]);
  if (!inventory.catalog || !inventory.hasSchedule) return null;
  const events = inventory.events.filter(event => inStudioMonth(event, studio, range.minDate.slice(0, 7)))
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  await saveVerifiedEvents(events).catch(error => console.error("Studio archive write failed", error));
  return events;
}

// Bound concurrency and isolate errors so a failed month never drops the rest.
// Only the full schedule is needed for discovery. Detail pages check live sales.
async function discoverStudios(catalog: CatalogClass[], now: Date) {
  const months = studioMonths("eugene", now);
  const central = studioMonths("chicago", now);
  const finalMonth = central[central.length - 1];
  if (finalMonth.month > months[months.length - 1].month) months.push(finalMonth);
  const slugs: {slug:string; city:string; startDate:string}[] = [];
  async function worker() {
    for (let range; (range = months.shift());) {
      try {
        const slots = await getPublicClassSchedule(31, true, { range: accountRange("eugene", range), timeoutMs: 12000, revalidate: 900 });
        const events = buildEventsFromCatalog(catalog, slots, now, eventDays(now), true).events
          .filter(event => event.city !== "Virtual" && inStudioMonth(event, event.city === "Chicago" ? "chicago" : "eugene", range.month));
        slugs.push(...events.map(({slug,city,startDate}) => ({slug,city,startDate})));
        await saveVerifiedEvents(events);
      } catch (error) {
        console.error("Studio schedule refresh failed", range.month, error);
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  return slugs;
}

export async function refreshPublicEventArchive() {
  const inventory = await getPublicEventInventory();
  if (!inventory.catalog || !inventory.hasSchedule) throw new Error("Acuity schedule unavailable");
  const studioSlugs = await discoverStudios(inventory.catalog, inventory.checkedAt);
  await saveVerifiedEvents(inventory.events);
  await removeUnpublishedEvents([...(inventory.publicCalendars?.keys() ?? [])], inventory.checkedAt);
  return new Set([...studioSlugs.map(e=>e.slug), ...inventory.events.map(event => event.slug)]).size;
}

export async function eventGroups() {
  const inventory = await getPublicEventInventory();
  const studioSlugs = inventory.catalog ? await discoverStudios(inventory.catalog, inventory.checkedAt) : [];
  // Keep a cold archive from depending on the first scheduled refresh.
  await saveVerifiedEvents(inventory.events).catch(error => console.error("Public events archive update failed", error));
  const known = await readUpcomingEventRefs(inventory.checkedAt).catch(error => {
    console.error("Public events archive read failed", error);
    return [];
  });
  const fromArchive = known.filter(event => event.city !== "Virtual" &&
    (event.city !== "Eugene" || event.slug === eugeneSlug(Number(event.appointmentTypeId), new Date(event.startDate))) &&
    stillPublic(inventory.publicCalendars, Number(event.appointmentTypeId), Number(event.calendarId)));
  const fromAcuity = inventory.events.filter(event => event.city !== "Virtual");
  const buckets = new Map<string, Set<string>>();
  for (const event of [...studioSlugs, ...fromArchive, ...fromAcuity]) {
    const studio = event.city === "Chicago" ? "chicago" : "eugene";
    const key = studio+"-"+monthFormatters[studio].format(new Date(event.startDate));
    if (!buckets.has(key)) buckets.set(key,new Set());
    buckets.get(key)!.add(event.slug);
  }
  if(!buckets.size) throw new Error("Public event inventory unavailable");
  return Object.fromEntries([...buckets].map(([key,items])=>[key,[...items].sort()]));
}

export async function getEventPage(slug: string) {
  const match = /^acuity-(\d+)-(\d{4}-\d{2}-\d{2})-\d{4}$/.exec(slug);
  if (!match) return { event: null, classBookingUrl: null };
  const inventory = await getPublicEventInventory(match[1], eventDateRange(match[2]));
  const event = inventory.events.find(item => item.slug === slug);
  if (event) {
    await saveVerifiedEvents([event]).catch(error => console.error("Public event archive update failed", error));
    return { event, classBookingUrl: null };
  }

  const stored = await readVerifiedEvent(slug, new Date()).catch(error => {
    console.error("Public event archive read failed", error);
    return null;
  });
  if (stored) {
    if (stillPublic(inventory.publicCalendars, stored.appointmentTypeId, stored.calendarId)) {
      if (stored.city === "Eugene") {
        const canonical = eugeneSlug(stored.appointmentTypeId, new Date(stored.startDate));
        if (canonical !== slug) return { event: null, classBookingUrl: "/events/" + canonical };
      }
      const availability = Date.parse(stored.startDate) <= Date.now() ? "closed" : "unconfirmed";
      const durationMinutes = (Date.parse(stored.endDate) - Date.parse(stored.startDate)) / 60000;
      // Dated chess listings can outlive their Acuity inventory. When the
      // appointment is still public, use its current copy and keep the
      // session's original ticket, price, and schedule from the archive.
      const currentChessDescription = stored.city === "Chicago" && /\bceramic chess set\b/i.test(stored.title)
        ? inventory.catalog?.find(item =>
          item.id === String(stored.appointmentTypeId) && item.location === "chicago" &&
          item.calendarIds?.includes(stored.calendarId)
        )?.description
        : undefined;
      const description = stored.appointmentTypeId === 95911163
        ? stripConflictingOpenStudioDuration(stored.description, durationMinutes)
        : currentChessDescription || stored.description;
      return { event: { ...stored, description, availability } satisfies NormalizedEvent, classBookingUrl: null };
    }
    await removeVerifiedEvent(slug, inventory.checkedAt).catch(error => console.error("Unpublished event cleanup failed", error));
  }
  if (inventory.publicCalendars && !inventory.publicCalendars.has(Number(match[1]))) {
    return { event: null, classBookingUrl: null };
  }
  if (!inventory.catalog || !inventory.hasSchedule) throw new Error("Acuity schedule unavailable");

  // Preserve the existing route for expired sessions and legacy dated links.
  const typeId = Number(match[1]);
  const classBookingUrl = inventory.publicCalendars?.has(typeId)
    ? inventory.catalog.find(item => Number(item.id) === typeId)?.bookingUrl ?? null
    : null;
  return { event: null, classBookingUrl };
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
