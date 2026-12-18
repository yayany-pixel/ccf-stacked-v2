import { getCatalog } from "@/lib/askccf/catalog";
import { buildHomepageData } from "@/lib/homepage/data";
import type { HomepageActivity } from "@/lib/homepage/types";

export function publicRows(items: HomepageActivity[]) {
  return items.flatMap(a => {
    if (a.offeringState !== "active" || !a.bookingUrl || a.appointmentTypeId === 97799262 ||
        (a.city !== "chicago" && a.city !== "eugene")) return [];
    return [{
      id: a.appointmentTypeId, studio: a.city, title: a.title,
      priceUSD: a.currentPrice, admission: a.priceUnit, minutes: a.durationMinutes,
      adultThemed: a.adultThemed, family: Boolean(a.kidsFamily), series: Boolean(a.isSeries),
      calendar: a.bookingUrl
    }];
  });
}

export async function publicWorkshops() {
  const catalog = await getCatalog();
  const rows = publicRows(buildHomepageData(catalog, null).activities);
  if (!rows.length) throw new Error("Public catalog unavailable");
  return rows;
}

export function forTwo(rows: ReturnType<typeof publicRows>) {
  return rows.flatMap(row => {
    if (row.studio !== "chicago" || row.adultThemed || row.family || row.series ||
        !row.priceUSD || row.priceUSD < 0 || !Number.isFinite(row.priceUSD) ||
        (row.admission !== "per person" && row.admission !== "for two")) return [];
    const tickets = row.admission === "for two" ? 1 : 2;
    return [{ ...row, tickets, total: Math.round(row.priceUSD * tickets * 100) / 100 }];
  }).sort((a,b) => a.total - b.total || a.title.localeCompare(b.title));
}
