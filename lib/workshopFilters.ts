// Shared customer-facing classification and date rules for class cards and event sessions.
export const CLASS_FILTERS = ["All classes", "Pottery", "Date night", "Wheel throwing", "Handbuilding", "Glass & lamps", "Candles", "Painting", "Plants", "Soap & bath", "Kids & families", "Class series", "Other crafts"] as const;
export const DATE_FILTERS = [
  { value: "any", label: "Any date" }, { value: "today", label: "Today" },
  { value: "tomorrow", label: "Tomorrow" }, { value: "weekend", label: "This weekend" },
  { value: "48h", label: "Next 48 hours" }, { value: "7d", label: "Next 7 days" },
] as const;
export const AUDIENCE_FILTERS = [
  { value: "any", label: "All workshops" }, { value: "adults", label: "21+ adults only" },
  { value: "online", label: "Live online" },
] as const;

/**
 * One-off customer reservations must never appear as public classes. Keep
 * their Acuity records intact; this gate applies only to public discovery.
 * Explicit IDs also catch customer names and events with no private flag.
 */
export const PRIVATE_BOOKING_IDS: ReadonlySet<string> = new Set([
  "97799262", "96857633", "98918350", "100437609", "98097634",
  "98102179", "98407830", "98635104", "101141461",
]);

export function isPrivateBooking(w: {
  title: string; appointmentTypeId?: number | string; category?: string | null;
  description?: string | null; private?: boolean;
}): boolean {
  if (w.private || PRIVATE_BOOKING_IDS.has(String(w.appointmentTypeId))) return true;
  const category = w.category ?? "";
  const title = w.title.trim();
  const description = (w.description ?? "").replace(/<br\s*\/?>|<\/(?:p|div|li)>/gi, "\n").replace(/<[^>]+>/g, " ");
  return /\bprivate\b/i.test(category)
    || /\bprivate\s+(?:appointments?|sessions?|events?|part(?:y|ies)|bookings?|date night)\b/i.test(title)
    || /['’]s\s+(?:birthday|bachelorette|bachlorette|party|celebration|playtime|outing|\d)/i.test(title)
    || /\b(?:annual|team[ -]?building|outing)\b|^UIC Water Colou?r Event$/i.test(title)
    || /(?:^|\n)\s*private\s+(?:event|party|booking)\b/i.test(description)
    || /\b(?:private\s+(?:event|party|booking)\s+only|(?:reserved for|booked as|this is)\s+(?:a\s+)?private\s+(?:event|party|booking)|private\s+(?:handbuilding\s+|wheel throwing\s+|pottery\s+|ceramic\s+){1,3}part(?:y|ies))\b/i.test(description);
}

type Workshop = { title: string; category?: string | null; kind?: string | null; appointmentTypeId?: number | string; key?: string; adultThemed?: boolean; minimumAge?: number | null; mode?: string; city?: string; isSeries?: boolean; kidsFamily?: boolean; byob?: boolean | null };
export function isKidsFamily(w: Workshop): boolean {
  if (w.kidsFamily !== undefined) return w.kidsFamily;
  const id = Number(w.appointmentTypeId);
  if (id === 101143700) return true;
  return /\b(?:kids?|children(?:'s)?|family|families|parent\s*(?:&|and|\+)\s*me|parent.child|toddler|little makers|first spin|touch.n.clay|playday|youth|teens?)\b/i.test(w.title + " " + (w.category || "")) && !isAdultOnly(w);
}
export function isAdultOnly(w: Workshop): boolean {
  return Boolean(w.adultThemed || (w.minimumAge ?? 0) >= 21 || /\b(?:dildos?|pussy pottery|boobs?|pipe\s*(?:and|&)\s*ashtray|naughty night|nude painting|21\+)\b/i.test(w.title + " " + (w.category || "")));
}
export function isClassSeries(w: Workshop): boolean {
  return w.isSeries ?? (w.kind === "series" || /\b(?:\d+[\s-]*(?:week|session|class)s?|multi.session|class series|course)\b/i.test(w.title));
}
export function isStudioByob(w: Workshop): boolean {
  return !isKidsFamily(w) && w.mode !== "online" && !/^(?:virtual|online)$/i.test(w.city || "");
}
export function workshopCraft(w: Workshop): string {
  const t = w.title.toLowerCase();
  // More specific media take precedence over generic project nouns.
  if (/turkish.*lamp|mosaic|glass fusion|fused glass|glass art/.test(t)) return "Glass & lamps";
  if (/water\s*color|wine glass.*paint|sip\s*(?:&|and)\s*paint|van gogh|paint (?:night|your own pottery|pottery)|painting|draw/.test(t) && !/wheel|handbuild|make and paint|make & paint/.test(t)) return "Painting";
  if (/bonsai|terrarium/.test(t)) return "Plants";
  if (/candle making|make.*candle(?! holder)/.test(t)) return "Candles";
  if (/soap holder|candle holder|lantern|chess set/.test(t)) return "Handbuilding";
  if (/soap|bath bomb/.test(t)) return "Soap & bath";
  if (/wheel|throwing|spin a spell/.test(t)) return "Wheel throwing";
  if (/hand.?build|clay|ceramic|pottery|porcelain|cauldron|mug|bowl|vase|dildo|ashtray|ghost pottey/.test(t)) return "Handbuilding";
  if (/glass|lamp/.test(t)) return "Glass & lamps";
  return "Other crafts";
}
export function matchesClassFilter(w: Workshop, filter: string): boolean {
  if (filter === "all" || filter === "All classes" || filter === "All workshops") return true;
  if (filter === "Kids & families") return isKidsFamily(w);
  if (filter === "Class series") return isClassSeries(w);
  if (filter === "Date night") return /date[\s-]*night/i.test(w.title);
  if (filter === "21+ Adults Only") return isAdultOnly(w);
  if (filter === "Online") return w.mode === "online" || /^(?:online|virtual)$/i.test(w.city || "");
  const c = w.category && ["Glass & lamps", "Painting", "Plants", "Candles", "Handbuilding", "Soap & bath", "Wheel throwing", "Other crafts"].includes(w.category) ? w.category : workshopCraft(w);
  if (filter === "Pottery") return c === "Wheel throwing" || c === "Handbuilding" || /paint (?:your own )?pottery/i.test(w.title);
  // Old event URLs remain usable while the UI uses the shared labels.
  const aliases: Record<string, string> = { "Glass Art":"Glass & lamps", "Mosaics":"Glass & lamps", "Turkish Lamps":"Glass & lamps", "Candle Making":"Candles", "Bonsai":"Plants", "Terrariums":"Plants", "Watercolor":"Painting", "Pottery Painting":"Painting", "Wheel Throwing":"Wheel throwing", "Soap & Bath":"Soap & bath", "Creative Workshops":"Other crafts" };
  return c === (aliases[filter] || filter);
}
function localDay(ms: number, zone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: zone, year:"numeric", month:"numeric", day:"numeric" }).formatToParts(ms);
  const get = (type: string) => Number(parts.find(p => p.type === type)?.value);
  return Date.UTC(get("year"), get("month") - 1, get("day")) / 86400000;
}
export function matchesWorkshopDate(start: string, window: string, now: number, zone: string): boolean {
  const ms = Date.parse(start);
  if (!Number.isFinite(ms) || ms <= now) return false;
  if (window === "48h") return ms <= now + 48 * 3600000;
  if (window === "7d") return ms <= now + 7 * 86400000;
  if (!["today","tomorrow","weekend"].includes(window)) return true;
  const today = localDay(now, zone), day = localDay(ms, zone);
  if (window === "today") return day === today;
  if (window === "tomorrow") return day === today + 1;
  // Saturday/Sunday in the studio's calendar, including the rest of a current weekend.
  const weekday = new Date(today * 86400000).getUTCDay();
  const saturday = weekday === 0 ? today - 1 : today + (6 - weekday);
  return day >= saturday && day <= saturday + 1;
}
export function unitFromCoverage(covers: number | null | undefined): "for two" | "per person" | "per ticket" {
  return covers === 2 ? "for two" : covers === 1 ? "per person" : "per ticket";
}
export function formatWorkshopPrice(amount: number | null, unit: string): string {
  return amount === null ? "See price at checkout" : "$" + amount.toFixed(2).replace(/\.00$/, "") + " " + unit;
}
