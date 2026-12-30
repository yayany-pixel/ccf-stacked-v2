import { grouped,base,xmlResponse } from "@/lib/sitemapSections";
export const dynamic="force-dynamic";
export async function GET(){
  const keys=["general","workshops","blog","online-pottery-date-night",...Object.keys(await grouped()).sort()];
  return xmlResponse("sitemapindex",keys.map(key=>"<sitemap><loc>"+base+"/sitemap-"+key+".xml</loc></sitemap>"));
}
