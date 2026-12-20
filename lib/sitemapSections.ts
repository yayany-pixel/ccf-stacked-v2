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
      const activities=buildHomepageData(await getCatalog(),null).activities;
      for(const a of activities) if(a.bookingUrl && a.detailUrl?.startsWith("/workshops/")) urls.set(base+a.detailUrl,"");
    }
    if(key==="general") for(const city of ["chicago","eugene"] as const){
      for(const view of [...Object.keys(guides), ...studioMonths(city).map(m=>m.month)])
        urls.set(base+"/events/"+city+"/"+view,"");
    }
  } else if(/^(chicago|eugene)-\d{4}-\d{2}$/.test(key)) {
    for(const slug of (await grouped())[key]??[]) urls.set(base+"/events/"+slug,"");
  }
  if(!urls.size) return new Response("Unknown section",{status:404});
  return xmlResponse("urlset",Array.from(urls,([url,modified])=>"<url><loc>"+url.replace(/&/g,"&amp;")+"</loc>"+(modified?"<lastmod>"+modified+"</lastmod>":"")+"</url>"));
}
