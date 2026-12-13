/**
 * Builds realistic homepage data for calendar checks without Acuity access:
 * the real class manifest plus a generated weekly schedule (times follow the
 * pattern of the old RezClick calendar; spot counts are made up).
 *
 *   node --import tsx tests/fixtures/calendar-fixture.ts > /tmp/homepage.json
 */
import { normalize, type PublicClassSlot } from "../../lib/askccf/catalog";
import { ACTIVITY_MANIFEST } from "../../lib/homepage/manifest";
import { buildHomepageData } from "../../lib/homepage/data";
import { STUDIO_BOOKING_CALENDARS } from "../../lib/booking";
import { addDays, mondayOf, studioClock, weekday } from "../../lib/homepage/calendar";

const PRICES: Record<string, number> = {
  "beginner-wheel": 35, "cup-creations": 25, "matcha-bowl": 22, "wheel-vase": 25, "make-and-paint-wheel": 60,
  "date-night-on-fire": 200, "mug-and-bowl": 35, "date-night-wheel": 55, "cat-vase": 25, mushroom: 20, "paint-pottery": 39,
  "wine-glass-painting": 37, watercolor: 50, "date-night-watercolor": 75, "vip-paint-night": 100, "turkish-lamp": 45,
  "hanging-turkish-lamp": 55, "date-night-turkish-lamp": 90, "glass-fusion": 55, mosaic: 30, bonsai: 80, terrarium: 35,
  candle: 35, "date-night-candle": 50, soap: 45, "charcuterie-board": 55, "open-studio": 25, "kids-wheel-throwing": 45,
  "handbuilt-vase": 35, "ceramic-chess": 85, "date-night-terrarium": 70, "date-night-bonsai": 150, "acuity-79186489": 20,
};
const FOR_TWO = /date-night|ceramic-chess/;

/* weekday (1 = Mon) → "key HH:MM HH:MM; …" (keys without the city prefix) */
const WEEK: Record<"chicago" | "eugene", Record<number, string>> = {
  chicago: {
    1: "beginner-wheel 18:30; date-night-wheel 19:30; cup-creations 17:30; mug-and-bowl 18:00; mushroom 18:20; watercolor 19:05; mosaic 19:00; terrarium 17:45; wine-glass-painting 19:05; candle 18:30",
    2: "beginner-wheel 17:30 19:30; date-night-wheel 18:30; cat-vase 18:10; turkish-lamp 18:00; bonsai 19:00; terrarium 17:45; paint-pottery 18:00; date-night-candle 19:30; glass-fusion 18:30; soap 19:00",
    3: "beginner-wheel 18:30; date-night-wheel 17:30 19:30; cup-creations 18:30; matcha-bowl 19:30; acuity-79186489 17:45; mushroom 18:20; handbuilt-vase 18:00; watercolor 19:05; mosaic 19:00; wine-glass-painting 18:00; candle 19:00",
    4: "beginner-wheel 17:30 19:30; date-night-wheel 18:30 19:30; date-night-on-fire 19:00; mug-and-bowl 18:00; cat-vase 18:10; hanging-turkish-lamp 18:00; bonsai 19:00; terrarium 17:45; date-night-watercolor 19:00; glass-fusion 18:30; soap 19:00",
    5: "open-studio 16:00; beginner-wheel 16:30 18:30 20:00; date-night-wheel 17:30 19:30 20:30; date-night-on-fire 19:00; cup-creations 16:00 19:30; acuity-79186489 16:00; mushroom 18:20; mug-and-bowl 18:00; turkish-lamp 17:00 19:30; mosaic 18:00; wine-glass-painting 19:05; vip-paint-night 19:00; date-night-candle 20:00; terrarium 18:10",
    6: "watercolor 9:30 13:45; mosaic 10:00 14:00; kids-wheel-throwing 10:00; beginner-wheel 10:30 12:30 14:30 17:30 19:30; date-night-wheel 10:30 12:30 14:30 15:30 17:30 19:30; turkish-lamp 11:00; date-night-turkish-lamp 18:00; mushroom 11:05 19:15; bonsai 12:25 16:30; cup-creations 12:30 15:30; acuity-79186489 13:00; date-night-on-fire 14:30 17:30; wine-glass-painting 16:00 19:05; date-night-candle 18:30",
    7: "watercolor 9:30; mosaic 10:00; kids-wheel-throwing 10:30; beginner-wheel 11:00 13:00 15:00; date-night-wheel 11:00 13:00 15:30 17:30; bonsai 12:30 16:00; acuity-79186489 13:00; turkish-lamp 13:00 15:30; mushroom 13:20; paint-pottery 13:30; terrarium 14:00; cat-vase 14:10; glass-fusion 15:00; date-night-on-fire 17:00; wine-glass-painting 17:00; candle 17:30",
  },
  eugene: {
    1: "mug-and-bowl 18:00", 2: "cup-creations 18:00; wine-glass-painting 18:30", 3: "date-night-wheel 19:00; mushroom 18:00",
    4: "date-night-terrarium 19:00; matcha-bowl 18:00", 5: "date-night-wheel 18:00 19:30; cup-creations 17:00; vip-paint-night 19:00",
    6: "mug-and-bowl 11:00; cup-creations 12:00 15:00; date-night-wheel 17:00 19:00; ceramic-chess 14:00; mushroom 13:00; date-night-watercolor 18:30",
    7: "cup-creations 12:00; date-night-wheel 14:00 17:00; matcha-bowl 13:00; date-night-bonsai 15:00",
  },
};

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 1000) / 1000;
}

export function calendarFixture(now = new Date()) {
  const catalog = ACTIVITY_MANIFEST.filter(a => a.city === "chicago" || a.city === "eugene").map(activity => {
    const key = activity.key.replace(/^(chicago|eugene)-/, "");
    const price = PRICES[key] ?? (activity.city === "eugene" ? 50 : 40);
    return normalize({
      id: activity.appointmentTypeId, name: activity.acuityTitle, calendarIDs: activity.calendarIds,
      category: activity.city === "eugene" ? "Eugene Classes" : "Chicago Classes", active: true, price: String(price),
      duration: /bonsai|lamp|paint-pottery|chess/.test(key) ? 120 : 90,
      description: FOR_TWO.test(key) ? "One ticket covers two people." : "",
    } as Parameters<typeof normalize>[0]);
  });
  const slots: PublicClassSlot[] = [];
  for (const city of ["chicago", "eugene"] as const) {
    const offset = city === "chicago" ? "-0600" : "-0800";
    const start = mondayOf(studioClock(now.getTime(), city === "chicago" ? "America/Chicago" : "America/Los_Angeles").date);
    const byKey = new Map(ACTIVITY_MANIFEST.filter(a => a.city === city).map(a => [a.key.replace(/^(chicago|eugene)-/, ""), a]));
    for (let d = 0; d < 63; d++) {
      const date = addDays(start, d);
      if (date.endsWith("-12-25")) continue;
      for (const entry of WEEK[city][weekday(date)].split(";").map(x => x.trim()).filter(Boolean)) {
        const [key, ...times] = entry.split(/\s+/);
        const activity = byKey.get(key);
        if (!activity) continue;
        for (const time of times) {
          const hhmm = time.padStart(5, "0");
          const r = hash(city + key + date + hhmm);
          if (r < 0.04) continue;
          const spots = r < 0.12 ? 0 : r < 0.3 ? 1 + Math.floor(hash(date + key) * 3) : 4 + Math.floor(hash(key + date) * 6);
          slots.push({ appointmentTypeID: activity.appointmentTypeId, calendarID: STUDIO_BOOKING_CALENDARS[city], time: `${date}T${hhmm}:00${offset}`, duration: 90, slotsAvailable: spots });
        }
      }
    }
  }
  return buildHomepageData(catalog, slots, now);
}

if (process.argv[1]?.endsWith("calendar-fixture.ts")) process.stdout.write(JSON.stringify(calendarFixture()));
