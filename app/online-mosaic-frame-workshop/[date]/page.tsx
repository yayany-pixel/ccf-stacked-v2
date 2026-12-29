import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {frameSessions,frameDate,frameOrigin,frameDeadline,frameCutoff,frameKits,framePrice,frameBooking} from "@/lib/mosaicFrameSessions";
import Workshop from "../Workshop";
export const revalidate=300;
export const dynamicParams=false;
export const generateStaticParams=()=>frameSessions.map(s=>({date:s.slug}));
type Props={params:{date:string}};
function getSession(slug:string){const s=frameSessions.find(s=>s.slug===slug);if(!s)notFound();return s;}
export function generateMetadata({params}:Props):Metadata{const s=getSession(params.date);return {title:"Online Mosaic Frame Class | "+frameDate(s,true),description:"Live online picture-frame workshop on "+frameDate(s,true)+", 3–5 p.m. Central. From $83.66 with delivery to 60608. Other ZIP codes quoted separately. Book by "+frameDeadline(s)+".",alternates:{canonical:frameOrigin+"/"+s.slug},robots:{index:Date.parse(s.start)+120*60000>Date.now(),follow:true}};}
export default function Page({params}:Props){const s=getSession(params.date);const course={"@context":"https://schema.org","@type":"Course",name:"Online Mosaic Picture Frame Workshop — "+frameDate(s,true),description:"Two-hour online mosaic frame class. Kit delivered to Chicago ZIP 60608 at listed prices. Other destinations require a quote. Design and glue live, then grout after drying at home.",url:frameOrigin+"/"+s.slug,provider:{"@type":"Organization",name:"Color Cocktail Factory",url:"https://colorcocktailfactory.com"},hasCourseInstance:{"@type":"CourseInstance",courseMode:"online",startDate:s.start,endDate:s.start.replace("T15:00:","T17:00:"),duration:"PT2H",offers:frameKits.map(k=>({"@type":"Offer",name:k.name,price:framePrice(k.cost),priceCurrency:"USD",url:frameBooking(k.appointment,s.start),validThrough:new Date(frameCutoff(s)).toISOString(),eligibleRegion:{"@type":"PostalAddress",postalCode:"60608",addressCountry:"US"}}))}};return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(course).replace(/</g,"\\u003c")}}/><Workshop session={s}/></>;}
