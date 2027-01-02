import { CLASS_FILTERS } from "@/lib/workshopFilters";
import { EXTRA_FILTERS, clock, has, local, weekdayOf, type Start, type StudioCity, type StudioClass } from "./schedule";

/** Everything the list can be narrowed by, in one place. */
export const BOARD_FILTERS = [...CLASS_FILTERS, ...EXTRA_FILTERS] as const;
export type BoardFilter = (typeof BOARD_FILTERS)[number];

/** Old bookmarks and ads use these addresses. */
export function filterFromUrl(params: URLSearchParams): BoardFilter | null {
  if (params.get("occasion") === "date-night") return "Date night";
  const category = params.get("category") ?? "";
  const known: Record<string, BoardFilter> = {
    pottery: "Pottery", glass: "Glass & lamps", kids: "Kids & families", families: "Kids & families", series: "Class series",
    "under-40": "Under $40", "lowest-prices": "Under $40", "21-plus": "21+", "adults-only": "21+", "21-adults-only": "21+",
  };
  return known[category] ?? null;
}

export const matches = (item: { filters: number }, filter: BoardFilter) =>
  filter === "All classes" || (item.filters & (1 << BOARD_FILTERS.indexOf(filter))) !== 0;

export function matchesWords(item: { title: string; craft: string; text?: string }, words: string[]): boolean {
  if (!words.length) return true;
  const text = `${item.title} ${item.craft} ${item.text ?? ""}`.toLowerCase();
  return words.every(word => text.includes(word));
}

/** A class you can still get to: nobody crosses the city in less than half an hour. */
const HEAD_START = 30 * 60_000;
export const openStarts = (item: StudioClass, now: number): Start[] => item.starts.filter(start => start.ms > now);

export type Row = { item: StudioClass; starts: Start[] };

/** One row per class with every open time that day. 103 listings on a Saturday become 44 rows. */
export function rowsOn(day: number | null, classes: StudioClass[], now: number, zone: string): Row[] {
  return classes.flatMap(item => {
    const starts = openStarts(item, now).filter(start => day === null || local(start.ms, zone).day === day);
    return starts.length ? [{ item, starts }] : [];
  });
}

/**
 * Which day to open on. The visitor never has to answer this first.
 * Today, while it still offers a real choice: six classes you can still get to.
 * After that Saturday, or Sunday once it is late on Saturday.
 */
export function suggestedDay(classes: StudioClass[], now: number, zone: string): { day: number; moved: boolean } {
  const today = local(now, zone).day;
  const everyone = classes.filter(item => !has(item, "adult"));
  const reachable = everyone.filter(item => item.starts.some(start => start.ms >= now + HEAD_START && local(start.ms, zone).day === today)).length;
  if (reachable >= 6) return { day: today, moved: false };
  const weekday = weekdayOf(today);
  const target = weekday === 6 ? today + 1 : today + ((6 - weekday + 7) % 7 || 7);
  const open = (day: number) => rowsOn(day, everyone, now, zone).length > 0;
  if (open(target)) return { day: target, moved: true };
  for (let day = today; day < today + 60; day++) if (open(day)) return { day, moved: day !== today };
  return { day: today, moved: false };
}

/** First day from `from` on which a filtered list is not empty. */
export function nextDayWith(classes: StudioClass[], from: number, now: number, zone: string): number | null {
  let best: number | null = null;
  for (const item of classes) for (const start of openStarts(item, now)) {
    const { day } = local(start.ms, zone);
    if (day >= from && (best === null || day < best)) best = day;
  }
  return best;
}

/**
 * The studio's three best sellers, always on the first
 * screen, with names short enough for a phone. If Acuity reuses one of these IDs
 * for something else, the live title wins. Eugene has its own leaders.
 */
export const LEADERS: Record<StudioCity, { id: number; short: string; still: RegExp }[]> = {
  chicago: [
    { id: 79006071, short: "Date Night on the Wheel", still: /date night.*wheel/i },
    { id: 79006616, short: "Wheel Throwing for Beginners", still: /wheel throwing for beginners/i },
    { id: 79186725, short: "Mug and Bowl", still: /mug.*bowl/i },
  ],
  eugene: [
    { id: 91935746, short: "Date Night on the Wheel", still: /date night.*wheel/i },
    { id: 93539343, short: "Beginner Wheel: Cups", still: /wheel.*cup/i },
    { id: 90210750, short: "Mug and Bowl", still: /mug.*bowl/i },
  ],
};

export type Answer = { item: StudioClass; name: string; start: Start; also: Start | null };

const EVENING = 19 * 60 + 30;
/** Of several times on one day, the one nearest to half past seven. */
export const towardsEvening = <T extends { ms: number }>(starts: T[], zone: string): T | undefined =>
  [...starts].sort((a, b) => Math.abs(local(a.ms, zone).minutes - EVENING) - Math.abs(local(b.ms, zone).minutes - EVENING))[0];

/**
 * One finished suggestion per leading class. Earlier in the week most people are
 * planning the weekend, so Friday evening leads and tonight is offered beside
 * it. From Friday to Sunday it is the next class you can reach, except that a
 * date belongs to the evening, and so does any day that is not today.
 */
export function suggestStart<T extends { ms: number }>(starts: T[], now: number, zone: string, date: boolean): { start: T; also: T | null } | null {
  const ahead = starts.filter(start => start.ms > now), open = ahead.filter(start => start.ms >= now + HEAD_START);
  const first = open[0] ?? ahead[0];
  if (!first) return null;
  const today = local(now, zone).day, weekday = weekdayOf(today), on = (day: number) => open.filter(start => local(start.ms, zone).day === day);
  if (weekday >= 1 && weekday <= 4) {
    const friday = today + (5 - weekday);
    for (const day of [friday, friday + 1, friday + 2]) {
      const evening = towardsEvening(on(day), zone);
      if (evening) return { start: evening, also: first.ms < evening.ms ? first : null };
    }
  }
  const day = local(first.ms, zone).day;
  return { start: (day !== today || date) && towardsEvening(on(day), zone) || first, also: open.find(start => local(start.ms, zone).day > day) ?? null };
}
export const suggestFor = (item: StudioClass, now: number, zone: string) => suggestStart(item.starts, now, zone, has(item, "date"));

export function answers(classes: StudioClass[], city: StudioCity, now: number, zone: string): Answer[] {
  const found: Answer[] = [];
  const leaders = LEADERS[city].flatMap(({ id }) => classes.find(item => item.id === id) ?? []);
  // If a leader has no open dates, the next class in the studio's ranking steps in.
  for (const item of [...leaders, ...classes.filter(item => !has(item, "adult") && !has(item, "kids") && !has(item, "series"))]) {
    if (found.length === 3) break;
    if (found.some(answer => answer.item.key === item.key)) continue;
    const pick = suggestFor(item, now, zone);
    const leader = LEADERS[city].find(({ id }) => id === item.id);
    if (pick) found.push({ item, name: leader?.still.test(item.title) ? leader.short : item.title, ...pick });
  }
  return found;
}

/** "7:30 to 9 PM" */
export function spanLabel(start: Start, minutes: number | null, zone: string): string {
  const from = local(start.ms, zone).minutes;
  if (!minutes) return clock(from);
  const to = from + minutes, same = Math.floor(from / 720) === Math.floor(to / 720);
  return `${same ? clock(from).replace(/ [AP]M$/, "") : clock(from)} to ${clock(to)}`;
}
