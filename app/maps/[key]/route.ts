import { section } from "@/lib/sitemapSections";
export const dynamic="force-dynamic";
export async function GET(_:Request,{params}:{params:{key:string}}){
  return section(params.key);
}
