import { indexNowKey } from "./indexNowKey";
import { buildHomepageData } from "./homepage/data";
import type { CatalogClass } from "./askccf/catalog";
import { createHash } from "node:crypto";

const host = "colorcocktailfactory.com";
const origin = "https://" + host;
export const keyLocation = origin + "/" + indexNowKey + ".txt";
export function publicPages(catalog: CatalogClass[]) {
  const classes = buildHomepageData(catalog, null).activities.filter(a =>
    (a.city === "chicago" || a.city === "eugene") && a.bookingUrl && a.detailUrl);
  const pages = new Map<string, string[]>();
  for (const a of classes) {
    const path = a.detailUrl!;
    if (!/^\/(workshops|activities|chicago|eugene)\/[a-z0-9/-]+$/.test(path)) continue;
    const values = pages.get(path) ?? [];
    values.push(JSON.stringify([a.appointmentTypeId,a.title,a.listingDescription,a.currentPrice,a.durationMinutes,a.bookingUrl]));
    pages.set(path,values);
  }
  return {
    ids: classes.map(a=>a.appointmentTypeId),
    pages: Array.from(pages,([path,values])=>({path,revision:createHash("sha256").update(JSON.stringify(values.sort())).digest("hex")}))
  };
}
export async function notifyBing(paths:string[], send:typeof fetch=fetch) {
  const unique = [...new Set(paths)];
  if (!unique.length || unique.length>10000 || unique.some(path=>!/^\/(?:events|workshops|activities|chicago|eugene)\/[a-z0-9/-]+$/.test(path))) throw new Error("Invalid public workshop paths");
  const result=await send("https://www.bing.com/indexnow",{
    method:"POST",headers:{"Content-Type":"application/json; charset=utf-8"},
    body:JSON.stringify({host,key:indexNowKey,keyLocation,urlList:unique.map(path=>origin+path)}),
    signal:AbortSignal.timeout(10000),redirect:"error"
  });
  if(result.status!==200 && result.status!==202) throw new Error("IndexNow HTTP "+result.status);
  return result.status;
}
