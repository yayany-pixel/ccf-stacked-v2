import { upcomingPotteryDates } from "./potteryDateSessions";
import { potteryDateKit } from "./potteryDateKit";
import { unstable_cache } from "next/cache";
import { eventGroups } from "./eventsAPI";
import { getCatalog } from "./askccf/catalog";
import { buildHomepageData } from "./homepage/data";
import sitePages from "./sitePages";
import { guides } from "./visibility";
import { studioMonths } from "./chicagoDates";
export const base="https://colorcocktailfactory.com";
export const grouped=unstable_cache(eventGroups,["public-studio-months-v1"],{revalidate:300});
export function xmlResponse(root:"sitemapindex"|"urlset",entries:string[]) {
  return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<'+root+' xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+entries.join("\n")+"</"+root+">",
    {headers:{"Content-Type":"application/xml; charset=utf-8","Cache-Control":"public, max-age=120, s-maxage=300, stale-if-error=86400"}});
}
export async function section(key:string) {
  const urls=new Map<string,string>();
  if(["general","workshops","blog"].includes(key)) {
    for(const entry of await sitePages()){
      const path=new URL(entry.url).pathname;
      const group=path.startsWith("/blog")?"blog":/^\/(activities|chicago|eugene)\//.test(path)?"workshops":"general";
      if(group===key) urls.set(entry.url,entry.lastModified?new Date(entry.lastModified).toISOString():"");
    }
    if(key==="workshops"){
      for(const path of [
  "/wheel-throwing-series",
  "/wheel-throwing-series/chicago/beginner",
  "/wheel-throwing-series/chicago/intermediate",
  "/wheel-throwing-series/chicago/beginner/january-2027",
  "/wheel-throwing-series/chicago/intermediate/january-2027",
  "/wheel-throwing-series/chicago/beginner/february-2027",
  "/wheel-throwing-series/chicago/intermediate/february-2027",
  "/wheel-throwing-series/chicago/beginner/march-2027",
  "/wheel-throwing-series/chicago/intermediate/march-2027",
  "/wheel-throwing-series/chicago/beginner/april-2027",
  "/wheel-throwing-series/chicago/intermediate/april-2027",
  "/wheel-throwing-series/chicago/beginner/may-2027",
  "/wheel-throwing-series/chicago/intermediate/may-2027",
  "/wheel-throwing-series/chicago/beginner/june-2027",
  "/wheel-throwing-series/chicago/intermediate/june-2027",
  "/wheel-throwing-series/chicago/beginner/july-2027",
  "/wheel-throwing-series/chicago/intermediate/july-2027",
  "/wheel-throwing-series/chicago/beginner/august-2027",
  "/wheel-throwing-series/chicago/intermediate/august-2027",
  "/wheel-throwing-series/chicago/beginner/september-2027",
  "/wheel-throwing-series/chicago/intermediate/september-2027",
  "/wheel-throwing-series/chicago/beginner/october-2027",
  "/wheel-throwing-series/chicago/intermediate/october-2027",
  "/wheel-throwing-series/chicago/beginner/november-2027",
  "/wheel-throwing-series/chicago/intermediate/november-2027",
  "/wheel-throwing-series/chicago/beginner/december-2027",
  "/wheel-throwing-series/chicago/intermediate/december-2027"
]) urls.set(base+path,"");
      const activities=buildHomepageData(await getCatalog(),null).activities;
      for(const a of activities) if(a.bookingUrl && a.detailUrl?.startsWith("/workshops/")) urls.set(base+a.detailUrl,"");
    }
    if(key==="general") for(const city of ["chicago","eugene"] as const){
      for(const view of [...Object.keys(guides), ...studioMonths(city).map(m=>m.month)])
        urls.set(base+"/events/"+city+"/"+view,"");
    }
  } else if (key === "online-pottery-date-night") {
    urls.set(base + potteryDateKit.path, "");
    for (const session of await upcomingPotteryDates()) urls.set(base + session.href, "");
  } else if(/^(chicago|eugene)-\d{4}-\d{2}$/.test(key)) {
    for(const slug of (await grouped())[key]??[]) urls.set(base+"/events/"+slug,"");
  }
  if(!urls.size) return new Response("Unknown section",{status:404});
  return xmlResponse("urlset",Array.from(urls,([url,modified])=>"<url><loc>"+url.replace(/&/g,"&amp;")+"</loc>"+(modified?"<lastmod>"+modified+"</lastmod>":"")+"</url>"));
}
