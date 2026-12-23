// Shared customer-facing classification and date rules for class cards and event sessions.
const WORKSHOP_CRAFTS = ["Wheel throwing", "Handbuilding", "Pottery painting", "Painting", "Glass & lamps", "Candles", "Plants", "Soap & bath", "Creative workshop"] as const;
type WorkshopCraft = (typeof WORKSHOP_CRAFTS)[number];
export const WORKSHOP_FILTERS = ["Date night", "Pottery", "Wheel throwing", "Handbuilding", "Pottery painting", "Painting", "Glass & lamps", "Candles", "Plants", "Soap & bath", "Kids & families", "Class series"] as const;
export const CLASS_FILTERS = ["All classes", ...WORKSHOP_FILTERS] as const;
// Keep bookmarked filters and older event category values working.
const CATEGORY_ALIASES = new Map<string, WorkshopCraft>([
  ["Glass Art", "Glass & lamps"], ["Mosaics", "Glass & lamps"], ["Turkish Lamps", "Glass & lamps"],
  ["Candle Making", "Candles"], ["Bonsai", "Plants"], ["Terrariums", "Plants"], ["Watercolor", "Painting"],
  ["Pottery Painting", "Pottery painting"], ["Wheel Throwing", "Wheel throwing"], ["Soap & Bath", "Soap & bath"],
  ["Other crafts", "Creative workshop"], ["Creative Workshops", "Creative workshop"],
]);
export const DATE_FILTERS = [
  { value: "any", label: "Any date" }, { value: "today", label: "Today" },
  { value: "tomorrow", label: "Tomorrow" }, { value: "weekend", label: "This weekend" },
  { value: "48h", label: "Next 48 hours" }, { value: "7d", label: "Next 7 days" },
] as const;
export const AUDIENCE_FILTERS = [
  { value: "any", label: "All workshops" }, { value: "adults", label: "21+ adults only" },
  { value: "online", label: "Live online" },
] as const;

type Workshop = { title: string; description?: string | null; category?: string | null; kind?: string | null; appointmentTypeId?: number | string; key?: string; adultThemed?: boolean; minimumAge?: number | null; mode?: string; city?: string; isSeries?: boolean; kidsFamily?: boolean; byob?: boolean | null };
export function isKidsFamily(w: Workshop): boolean {
  if (w.kidsFamily !== undefined) return w.kidsFamily;
  const id = Number(w.appointmentTypeId);
  if ([101143700, 97799262, 101379213].includes(id)) return true;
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
function craftFromDescription(description: string): WorkshopCraft {
  // Look for the activity guests do. A material mentioned in passing can belong to a different craft.
  if (/\bfused glass\b|\blayer\b[^.!?]{0,70}\bglass\b/i.test(description)) return "Glass & lamps";
  if (/\bplant\b[^.!?]{0,85}\b(?:garden|terrarium)\b/i.test(description)) return "Plants";
  if (/\b(?:blend|pour|make)\b[^.!?]{0,80}\b(?:wax|candles?(?!\s+holders?))\b/i.test(description)) return "Candles";
  if (/\bhand[ -]?build(?:ing)?\b|\bclay sculptures?\b|\b(?:sculpt|shape|build|press|design|create|join|make)\b[^.!?]{0,90}\b(?:clay|pinch pots|ceramic chess set)\b/i.test(description)) return "Handbuilding";
  if (/\bpaint\b[^.!?]{0,90}\bceramic (?:plate|mug|piece)\b|\bceramic (?:plate|mug|piece)\b[^.!?]{0,90}\bpaint\b/i.test(description)) return "Pottery painting";
  if (/\bpaint\b/i.test(description)) return "Painting";
  return "Creative workshop";
}

export function workshopCraft(w: Workshop): WorkshopCraft {
  const t = w.title.toLowerCase();
  const description = w.description ?? "";
  // More specific media take precedence over generic project nouns.
  if (/turkish.*lamp|mosaic|glass fusion|fused glass|glass art/.test(t)) return "Glass & lamps";
  if (/\bpaint (?:your own )?pottery\b|\bpottery painting\b/.test(t) && !/wheel|hand.?build/.test(t)) return "Pottery painting";
  if (/water\s*color|wine glass.*paint|sip\s*(?:&|and)\s*paint|van gogh|paint night|painting|draw/.test(t) && !/wheel|handbuild|make and paint|make & paint/.test(t)) return "Painting";
  if (/bonsai|terrarium/.test(t)) return "Plants";
  if (/candle making|make.*candle(?! holder)/.test(t)) return "Candles";
  if (/soap holder|candle holder|lantern|chess set|\bcharcuterie board\b/.test(t)) return "Handbuilding";
  if (/soap|bath bomb/.test(t)) return "Soap & bath";
  if (/wheel|throwing|spin a spell|\bdate night on fire\b/.test(t)) return "Wheel throwing";
  // An explicit wheel activity takes precedence over a generic pottery title.
  if (!/hand.?build/.test(t) && /\b(?:try|share|use|work on)\b[^.!?]{0,35}\bpottery wheel\b/i.test(description)) return "Wheel throwing";
  if (/hand.?build|clay|ceramic|pottery|porcelain|cauldron|mug|bowl|vase|dildo|ashtray|ghost pottey|\btea\s*cup\s+(?:and|&)\s+saucer\b/.test(t)) return "Handbuilding";
  if (/glass|lamp/.test(t)) return "Glass & lamps";
  return craftFromDescription(description);
}
export function matchesClassFilter(w: Workshop, filter: string): boolean {
  if (filter === "all" || filter === "All classes" || filter === "All workshops") return true;
  if (filter === "Kids & families") return isKidsFamily(w);
  if (filter === "Class series") return isClassSeries(w);
  if (filter === "Date night") return /date[\s-]*night/i.test(w.title);
  if (filter === "21+ Adults Only") return isAdultOnly(w);
  if (filter === "Online") return w.mode === "online" || /^(?:online|virtual)$/i.test(w.city || "");
  const savedCategory = w.category ? CATEGORY_ALIASES.get(w.category) ?? w.category : "";
  const craft = (WORKSHOP_CRAFTS as readonly string[]).includes(savedCategory) ? savedCategory : workshopCraft(w);
  const requested = CATEGORY_ALIASES.get(filter) ?? filter;
  if (requested === "Pottery") return craft === "Wheel throwing" || craft === "Handbuilding" || craft === "Pottery painting";
  if (requested === "Painting") return craft === "Painting" || craft === "Pottery painting";
  return craft === requested;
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
