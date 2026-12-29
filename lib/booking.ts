import { formatInTimeZone } from "date-fns-tz";
import type { CatalogClass } from "@/lib/askccf/catalog";
import { STUDIO_LOCATIONS } from "@/lib/locations";

export const ACUITY_BOOKING_URL = "https://colorcocktailfactory.as.me/";
export const ACUITY_SCHEDULER_PATH = "schedule/a8dfb300/";
export const STUDIO_BOOKING_CALENDARS = { chicago: 12216179, eugene: 14868019 } as const;
export const STUDIO_KIT_CALENDARS = { chicago: 14910232, eugene: 14910233 } as const;
type Studio = keyof typeof STUDIO_BOOKING_CALENDARS;

export function studioCalendars(city: Studio): number[] {
  return [STUDIO_BOOKING_CALENDARS[city], STUDIO_KIT_CALENDARS[city]];
}

export function isKitCalendar(id: number) {
  return id === STUDIO_KIT_CALENDARS.chicago || id === STUDIO_KIT_CALENDARS.eugene;
}

// Acuity measures the minimum notice in elapsed hours, including across DST.
export function meetsBookingNotice(calendarId: number, start: number, now: number) {
  return isKitCalendar(calendarId) ? start - now >= 336 * 3_600_000 : start > now;
}

export type BookingCity = "chicago" | "eugene" | "online" | "unknown";

/** The account's current exact registration route, derived from a live ID. */
export function appointmentBookingUrl(id: string | number, calendarId?: number): string {
  if (!/^\d+$/.test(String(id)) || Number(id) <= 0) throw new Error("Invalid Acuity appointment ID");
  if (calendarId !== undefined && (!Number.isSafeInteger(calendarId) || calendarId <= 0)) throw new Error("Invalid Acuity calendar ID");
  return new URL(`${ACUITY_SCHEDULER_PATH}appointment/${id}${calendarId === undefined ? "" : `/calendar/${calendarId}`}`, ACUITY_BOOKING_URL).toString();
}

export function appointmentGroupBookingUrl(ids: readonly (number | string)[], calendarId?: number): string {
  const unique = [...new Set(ids.map(String))].filter(id => /^\d+$/.test(id) && Number(id) > 0);
  if (!unique.length) throw new Error("No valid Acuity appointments");
  if (unique.length === 1) return appointmentBookingUrl(unique[0], calendarId);
  const url = new URL(ACUITY_SCHEDULER_PATH, ACUITY_BOOKING_URL);
  for (const id of unique) url.searchParams.append("appointmentTypeIds[]", id);
  if (calendarId !== undefined) url.searchParams.set("calendarIds", String(calendarId));
  return url.toString();
}
export const ONLINE_CAULDRON_URL = appointmentBookingUrl(98770334);

/**
 * Direct public registration checks on 2026-12-06 found these exact IDs
 * redirect to the generic scheduler or the wrong studio.
 * Keep their catalog cards discoverable, but don't advertise a broken booking.
 * Clear a hold only after its exact public registration is re-verified.
 * A newly published replacement ID is evaluated normally.
 */
export const REGISTRATION_REVIEW_IDS = new Set(["96478474","97799262","97804677","89288998","91154739","92719840","92719951","92720069","96857633","97904203"]);
type BookingProduct = Pick<CatalogClass, "id" | "location" | "calendarIds">;
/** Never manufacture a studio assignment that contradicts Acuity. */
export function catalogAppointmentBookingUrl(item: BookingProduct, city: BookingCity = item.location): string | null {
  if (REGISTRATION_REVIEW_IDS.has(item.id) || city === "unknown" || item.location !== city || !/^\d+$/.test(item.id) || Number(item.id) <= 0) return null;
  if (city === "online") return appointmentBookingUrl(item.id);
  const assigned = (item.calendarIds ?? []).map(Number);
  const calendar = studioCalendars(city).find(id => assigned.includes(id));
  if (!calendar) return null;
  return appointmentBookingUrl(item.id, calendar);
}

export type AppointmentReference = { appointmentTypeId: number; city: BookingCity; verifiedTitle?: string };
export function normalizedBookingTitle(title: string): string {
  return title.toLowerCase().replace(/&(?:amp;)+/g, " and ").replace(/&/g, " and ")
    .replace(/\b(?:chicago|eugene|pilsen)\b/g, " ").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

/** An old ID can recover only via a unique, exact same-city title match. */
export function resolveCatalogAppointment(catalog: CatalogClass[], reference: AppointmentReference): CatalogClass | null {
  const title = reference.verifiedTitle ? normalizedBookingTitle(reference.verifiedTitle) : "";
  const candidates = catalog.filter(item => !item.isPrivateSession &&
    !/\bprivate\b/i.test(item.category) && item.location === reference.city &&
    Boolean(catalogAppointmentBookingUrl(item, reference.city)) &&
    (!title || normalizedBookingTitle(item.title) === title));
  const exact = candidates.find(item => item.id === String(reference.appointmentTypeId));
  if (exact) return exact;
  return title && candidates.length === 1 ? candidates[0] : null;
}

export function bookingAppointmentIds(href: string): string[] {
  try {
    const url = new URL(href, ACUITY_BOOKING_URL);
    if (url.protocol !== "https:" || url.hostname !== "colorcocktailfactory.as.me") return [];
    const pathId = url.pathname.match(/\/appointment\/(\d+)(?:\/|$)/)?.[1];
    const ids = [pathId, ...url.searchParams.getAll("appointmentType"), ...url.searchParams.getAll("appointmentType[]"), ...url.searchParams.getAll("appointmentTypeIds[]")];
    return [...new Set(ids.filter((id): id is string => Boolean(id && /^\d+$/.test(id))))];
  } catch { return []; }
}

export function cityBookingUrl(city: string): string {
  if (city === "online") return `${ACUITY_BOOKING_URL}?appointmentType=${encodeURIComponent("category:Online Class Series")}`;
  const studio = city === "eugene" ? "eugene" : "chicago";
  const url = new URL(ACUITY_SCHEDULER_PATH, ACUITY_BOOKING_URL);
  url.searchParams.append("categories[]", studio === "eugene" ? "Eugene Classes" : "Chicago Classes");
  url.searchParams.set("calendarIds", String(STUDIO_BOOKING_CALENDARS[studio]));
  return url.toString();
}

export function activityBookingUrl(city: string, activity: string): string {
  return `/book/${city}/${encodeURIComponent(activity)}`;
}

// Match activity pages to the current public catalog, retaining the selected city.
const ACTIVITY_PATTERNS: Record<string, RegExp> = {
  "date-night-wheel": /date night.*(?:pottery|wheel)/i,
  "beginner-wheel": /wheel throwing for beginners|beginners wheel throwing/i,
  "cup-creations": /cup creation/i,
  "matcha-bowl": /matcha/i,
  handbuilding: /handbuilding|ceramic mug|bunny cup|cat vase|mushroom pottery|pipe.*ashtray|pussy pottery|boobs coffee|dildos/i,
  mosaic: /mosaic(?! lamp)|mosaic creations/i,
  "turkish-lamp": /turkish.*lamp/i,
  "glass-fusion": /glass fusion/i,
  "glass-blowing": /glass blowing/i,
  bonsai: /bonsai/i,
  terrarium: /terrarium/i,
  "candle-making": /candle making/i,
  "wine-glass-painting": /wine glass painting/i,
  "paper-pigment": /water ?color|paint night|painting/i,
  painting: /water ?color|paint night|painting/i,
  "paint-pottery": /paint pottery/i,
  "parent-and-me": /kids|parent|family/i,
  "online-cauldron": /cauldron/i,
  "online-pottery": /(?:6.week|six.week|online).*pottery|online.*wheel/i,
};

export function catalogBookingUrl(catalog: CatalogClass[], city: string, activity: string): string {
  const normalized = activity.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const key = ACTIVITY_PATTERNS[normalized] ? normalized :
    normalized.includes("date-night") ? "date-night-wheel" :
    normalized.includes("cauldron") ? "online-cauldron" :
    normalized.includes("wheel") ? "beginner-wheel" :
    Object.keys(ACTIVITY_PATTERNS).find((name) => normalized.includes(name));
  const pattern = key ? ACTIVITY_PATTERNS[key] : null;
  const matches = pattern ? catalog.filter((item) => item.location === city && pattern.test(item.title)) : [];
  if (!matches.length) return cityBookingUrl(city);
  const eligible = matches.filter(item => Boolean(catalogAppointmentBookingUrl(item)));
  if (!eligible.length) return cityBookingUrl(city);
  const calendar = city === "chicago" || city === "eugene"
    ? studioCalendars(city).find(id => eligible.every(item => item.calendarIds?.includes(id)))
    : undefined;
  return appointmentGroupBookingUrl(eligible.map(item => item.id), calendar);
}

export function eventBookingUrl(typeId: string | number, startISO: string, calendarID: number): string {
  // The current Acuity scheduler drops legacy `datetime` query parameters on
  // redirect. Use its verified session URL so checkout retains the chosen time.
  const time = startISO.replace(/([+-]\d{2})(\d{2})$/, "$1:$2");
  // Acuity can return Eugene slots with the Chicago account offset, but checkout reads the local clock time.
  const timeZone = studioCalendars("eugene").includes(calendarID) ? STUDIO_LOCATIONS.eugene.timeZone : undefined;
  const checkoutTime = timeZone ? formatInTimeZone(time, timeZone, "yyyy-MM-dd'T'HH:mm:ssXXX") : time;
  const url = new URL(`${ACUITY_SCHEDULER_PATH}appointment/${typeId}/calendar/${calendarID}/datetime/${encodeURIComponent(checkoutTime)}`, ACUITY_BOOKING_URL);
  url.searchParams.set("appointmentTypeIds[]", String(typeId));
  url.searchParams.set("calendarIds", String(calendarID));
  if (timeZone) url.searchParams.set("timezone", timeZone);
  return url.toString();
}
