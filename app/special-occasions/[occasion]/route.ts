import { editions } from "@/lib/occasions/editions";
import { occasionPage } from "@/lib/occasions/poster";
export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return editions.map(item=>({occasion:item.slug}));
}
export function GET(_request:Request, {params}:{params:{occasion:string}}) {
  return occasionPage(params.occasion);
}
