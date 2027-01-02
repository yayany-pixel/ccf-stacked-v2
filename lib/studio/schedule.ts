import type { TicketUnit } from "@/lib/homepage/types";

/**
 * The homepage's schedule, small enough to travel inside the page.
 *
 * The old homepage sent every class description and three copies of every start
 * time: about one megabyte, parsed by every phone. This keeps the same classes,
 * prices and times in roughly a tenth of that. Packing happens on the server in
 * pack.ts. Everything here is plain arithmetic, safe on both sides.
 */

export type StudioCity = "chicago" | "eugene";

export const FLAG = { pair: 1, kids: 2, adult: 4, byob: 8, beginner: 16, series: 32, date: 64 } as const;

/** Extra filters beyond the class types in lib/workshopFilters. */
export const EXTRA_FILTERS = ["Under $40", "BYOB", "21+"] as const;

export type PackedClass = {
  key: string;
  id: number;
  title: string;
  craft: string;
  price: number | null;
  unit: TicketUnit;
  /** A confirmed higher former price. Never invented. */
  was?: number;
  /** The price is the lowest of several options. */
  from?: boolean;
  minutes: number | null;
  /** Who a children's class is for, in Acuity's own numbers: "ages 9 to 13". */
  ages?: string;
  photo: { src: string; w: number; h: number; alt: string; pos: string; /** Twelve colours of the picture, three hex digits each. */ tiles?: string };
  text: string;
  href: string | null;
  flags: number;
  /** One bit per entry of CLASS_FILTERS, then EXTRA_FILTERS. */
  filters: number;
  calendar: number;
  /** Open start times: first in five-minute units since 1970, then the gaps. */
  starts: number[];
  /** Places left, only where three or fewer remain: [position in starts, places]. */
  low?: [number, number][];
  /** Separate Acuity listings behind one row (for example each Wheel Club course). */
  options?: { id: number; label: string; calendar: number; at: number[] }[];
};

/** A class beyond the days Acuity was asked about. Its own description names its day, so a search for "Easter" finds it in January. */
export type LaterClass = Pick<PackedClass, "id" | "title" | "craft" | "price" | "unit" | "href" | "flags" | "filters"> & { day: number };

export type StudioSchedule = {
  city: StudioCity;
  checkedAt: string;
  verified: boolean;
  horizonDays: number;
  classes: PackedClass[];
  later?: LaterClass[];
};

export type Start = { ms: number; spots: number | null; id: number; calendar: number; label?: string };
export type StudioClass = Omit<PackedClass, "starts" | "low" | "options"> & { starts: Start[] };

const STEP = 300_000;

export function packStarts(ms: number[]): number[] {
  let last = 0;
  return ms.map(value => { const unit = Math.round(value / STEP), gap = unit - last; last = unit; return gap; });
}

export function unpackClass(packed: PackedClass): StudioClass {
  const { starts, low, options, ...rest } = packed;
  const spots = new Map(low ?? []);
  const owner = new Map<number, { id: number; calendar: number; label: string }>();
  options?.forEach(option => option.at.forEach(index => owner.set(index, option)));
  let unit = 0;
  return {
    ...rest,
    starts: starts.map((gap, index) => {
      unit += gap;
      const option = owner.get(index);
      return { ms: unit * STEP, spots: spots.get(index) ?? null, id: option?.id ?? packed.id, calendar: option?.calendar ?? packed.calendar, label: option?.label };
    }),
  };
}

export const has = (item: { flags: number }, flag: keyof typeof FLAG) => (item.flags & FLAG[flag]) !== 0;

/* ---------- the studio's own clock ---------- */

const DAY = 86_400_000;
const formats = new Map<string, Intl.DateTimeFormat>();
const offsets = new Map<string, number>();

/** Minutes east of UTC at a moment. Asked once per day and zone: formatting 5,000 start times would stall a phone. */
function offsetAt(ms: number, zone: string): number {
  const key = `${zone}:${Math.floor((ms - 9 * 3_600_000) / DAY)}`;
  let offset = offsets.get(key);
  if (offset === undefined) {
    let format = formats.get(zone);
    if (!format) formats.set(zone, format = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }));
    // Early afternoon in North America, well clear of the 2 AM clock change.
    const probe = Math.floor((ms - 9 * 3_600_000) / DAY) * DAY + 20 * 3_600_000;
    const part: Record<string, number> = {};
    for (const { type, value } of format.formatToParts(probe)) part[type] = Number(value);
    offset = Math.round((Date.UTC(part.year, part.month - 1, part.day, part.hour, part.minute) - probe) / 60_000);
    offsets.set(key, offset);
  }
  return offset;
}

/** Studio-local day number (days since 1970) and minutes after midnight. */
export function local(ms: number, zone: string): { day: number; minutes: number } {
  const shifted = ms + offsetAt(ms, zone) * 60_000;
  const day = Math.floor(shifted / DAY);
  return { day, minutes: Math.round((shifted - day * DAY) / 60_000) };
}

/** 0 = Sunday … 6 = Saturday */
export const weekdayOf = (day: number) => new Date(day * DAY).getUTCDay();
export const isoDay = (day: number) => new Date(day * DAY).toISOString().slice(0, 10);
export const dayFromIso = (iso: string) => Math.round(Date.parse(iso + "T00:00:00Z") / DAY);

const SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export const shortWeekday = (day: number) => SHORT[weekdayOf(day)];
export const longWeekday = (day: number) => LONG[weekdayOf(day)];
export const dayOfMonth = (day: number) => new Date(day * DAY).getUTCDate();
export const monthName = (day: number) => MONTHS[new Date(day * DAY).getUTCMonth()];
/** "Saturday, January 2" */
export const fullDay = (day: number) => `${longWeekday(day)}, ${monthName(day)} ${dayOfMonth(day)}`;

export function clock(minutes: number): string {
  const hour = Math.floor(minutes / 60) % 24, rest = minutes % 60;
  return `${hour % 12 || 12}${rest ? ":" + String(rest).padStart(2, "0") : ""} ${hour < 12 ? "AM" : "PM"}`;
}

/** "Tonight", "Today", "Tomorrow", "Friday", then "Fri, Jan 15". */
export function dayName(day: number, today: number, minutes = 0): string {
  if (day === today) return minutes >= 17 * 60 ? "Tonight" : "Today";
  if (day === today + 1) return "Tomorrow";
  if (day < today + 7) return longWeekday(day);
  return `${shortWeekday(day)}, ${monthName(day).slice(0, 3)} ${dayOfMonth(day)}`;
}

/** Two lines for a small button: "Sat 2" over "12:30 PM". */
export function shortDay(day: number, today: number, minutes = 0): string {
  if (day === today) return minutes >= 17 * 60 ? "Tonight" : "Today";
  return day < today + 21 ? `${shortWeekday(day)} ${dayOfMonth(day)}` : `${monthName(day).slice(0, 3)} ${dayOfMonth(day)}`;
}

export function lengthLabel(minutes: number | null): string | null {
  if (!minutes) return null;
  if (minutes <= 100) return `${minutes} min`;
  return minutes % 60 === 0 ? `${minutes / 60} hours` : `${Math.floor(minutes / 60)} hr ${minutes % 60} min`;
}

/** What a row says about length. Acuity adds the lessons of a course together, and nobody means "8 hours" by four Tuesdays. */
export const lengthOf = (item: Pick<PackedClass, "minutes" | "flags">): string | null => has(item, "series") ? "over several weeks" : lengthLabel(item.minutes);

/** "90 minutes", "2 hours", "3 hours 10 minutes" */
export function spokenLength(minutes: number): string {
  const hours = Math.floor(minutes / 60), rest = minutes % 60;
  return minutes <= 100 ? `${minutes} minutes` : [`${hours} ${hours === 1 ? "hour" : "hours"}`, rest ? `${rest} minutes` : ""].filter(Boolean).join(" ");
}

/* ---------- prices ---------- */

const money = (amount: number) => "$" + amount.toFixed(2).replace(/\.00$/, "");

/** The live Acuity price, and what it covers. "For two" always travels with the number. */
export function priceOf(item: Pick<PackedClass, "price" | "unit" | "from" | "flags">): { amount: string; covers: string } {
  if (item.price === null) return { amount: "See price", covers: "in Acuity" };
  const covers = item.unit === "per person" ? "each"
    : item.unit === "for two — one child and one adult" ? "for one child and one adult"
    // A couple's class that does not say whom a ticket covers keeps Acuity's own word.
    : item.unit === "per ticket" ? (has(item, "date") ? "per ticket" : "each")
    : item.unit;
  return { amount: (item.from ? "From " : "") + money(item.price), covers };
}
