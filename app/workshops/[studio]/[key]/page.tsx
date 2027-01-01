import { studioKitDescription } from "@/lib/studioKitDescriptions";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getCatalog, getPublicClassSchedule, type PublicClassSlot } from "@/lib/askccf/catalog";
import { buildHomepageData } from "@/lib/homepage/data";
import { buildEventsFromCatalog } from "@/lib/eventsAPI";
import { futureSessions } from "@/lib/eventArchive.server";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { eventDays, studioMonths } from "@/lib/chicagoDates";
import { formatWorkshopPrice } from "@/lib/workshopFilters";
import { sessionLabel } from "@/lib/visibility";
import { workshopCover } from "@/lib/homepage/photos";

import ActivityCalendar from "@/components/ActivityCalendar";
import TerrariumArticles, { isTerrariumWorkshop } from "@/components/TerrariumArticles";
import VanGoghWorkshop, { workshopMetadata } from "@/components/van-gogh/Workshop";
import { vanGoghId, vanGoghSessions } from "@/components/van-gogh/schedule";

// Most workshops use one ID. Wheel Club has a separate registration for
// each cohort, so limit concurrent lookups and return only confirmed times.
async function laterOpenings(ids:number[],range:{minDate:string;maxDate:string}) {
  const result: PublicClassSlot[]=[];
  const queue=[...ids];
  async function worker(){
    while(queue.length){
      const id=queue.shift()!;
      const rows=await getPublicClassSchedule(60,false,{appointmentTypeId:String(id),range,timeoutMs:4000}).catch(()=>[]);
      result.push(...rows.filter(slot=>Number(slot.appointmentTypeID)===id));
    }
  }
  await Promise.all(Array.from({length:Math.min(3,ids.length)},worker));
  return result;
}

export const dynamic="force-dynamic";
type Props={params:{studio:string;key:string}};
const publicCatalog=unstable_cache(()=>getCatalog(),["workshop-catalog-v1"],{revalidate:300});
const load=cache(async(studio:string,key:string)=>{
  if(studio!=="chicago" && studio!=="eugene") notFound();
  const path="/workshops/"+studio+"/"+key;
  const catalog=await publicCatalog();
  const items=buildHomepageData(catalog,null).activities.filter(a=>a.city===studio && a.bookingUrl && a.detailUrl===path);
  if(!items.length) notFound();
  const title=key==="wheel-club"?"Wheel Club · Four-week kids’ pottery course":items[0].title;
  const isVanGogh = studio === "chicago" && key === "van-gogh" && items.length === 1 &&
    items[0].appointmentTypeId === vanGoghId && /van gogh visits chicago/i.test(items[0].acuityTitle);
  return {studio,items,catalog,title,isVanGogh,location:STUDIO_LOCATIONS[studio],url:"https://colorcocktailfactory.com"+path} as const;
});
export async function generateMetadata({params}:Props){
  const {title,items,location,url,isVanGogh}=await load(params.studio,params.key);
  if (isVanGogh) return workshopMetadata(url);
  return {title:title+" | "+location.label,description:studioKitDescription(items[0].appointmentTypeId, items[0].description.slice(0,170)),alternates:{canonical:url}};
}
export default async function Workshop({params}:Props){
  const {studio,items,catalog,title,location,url,isVanGogh}=await load(params.studio,params.key);
  const first=items[0], ids=items.map(a=>a.appointmentTypeId);
  if (isVanGogh && first.bookingUrl) {
    const sessions = await vanGoghSessions(catalog, new Date());
    return <VanGoghWorkshop activity={first} calendar={first.bookingUrl} sessions={sessions} url={url} />;
  }
  const now=new Date(), months=studioMonths(studio,now);
  const range={minDate:months[0].minDate,maxDate:months[months.length-1].maxDate};
  // Only the open feed can authorize checkout. The public schedule also lists
  // closed sessions, which stay available as event details below the calendar.
  const [archived,slots,open]=await Promise.all([
    futureSessions(location.label,ids).catch(()=>[]),
    getPublicClassSchedule(60,true,{timeoutMs:8000,
      ...(ids.length===1?{appointmentTypeId:String(ids[0]),range}:{})}).catch(()=>null),
    laterOpenings(ids,range),
  ]);
  const sold=(slots??[]).filter(slot=>slot.slotsAvailable===0);
  const later=buildHomepageData(catalog.filter(row=>ids.includes(Number(row.id))),[...open,...sold],now,eventDays(now))
    .activities.map(a=>({id:a.appointmentTypeId,slots:(a.calendarSlots??[]).filter(slot=>Date.parse(slot.time)>now.getTime()+60*86400000)}));
  const live=buildEventsFromCatalog(catalog,slots,now,eventDays(now),true).events.filter(e=>ids.includes(e.appointmentTypeId) && e.city===location.label);
  const dates=Array.from(new Map([...archived,...live].map(e=>[e.slug,e])).values()).sort((a,b)=>a.startDate.localeCompare(b.startDate));
  const photo=first.image && !first.image.path.includes("placeholder") ? first.image : workshopCover(first);
  const schema={"@context":"https://schema.org","@type":"WebPage",name:title,url,description:studioKitDescription(first.appointmentTypeId, first.description),
    mainEntity:{"@type":"ItemList",itemListElement:dates.map((e,i)=>({"@type":"ListItem",position:i+1,url:"https://colorcocktailfactory.com/events/"+e.slug}))}};
  return <main id="main-content" tabIndex={-1} className="mx-auto max-w-5xl px-5 py-12">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
    <Link href="/events" className="underline">All workshops</Link>
    <div className="my-8 grid gap-8 md:grid-cols-2">
      <Image src={photo.path} alt={photo.alt || title} width={900} height={800} className="aspect-square w-full rounded-3xl object-cover" priority/>
      <div><p className="font-semibold">{studio==="chicago"?"Pilsen · Chicago":location.label}</p>
        <h1 className="my-4 font-serif text-4xl text-accent">{title}</h1>
        <p>{location.address}</p><p className="my-3 font-semibold">{[first.durationMinutes && first.durationMinutes+" minutes",items.length===1 && first.currentPrice!==null && formatWorkshopPrice(first.currentPrice,first.priceUnit)].filter(Boolean).join(" · ")}</p>
        <a className="my-3 inline-block rounded-full bg-accent px-6 py-3 text-white" href="#class-calendar">{items.length===1?"View dates and book":"Choose a course"}</a>
        <p className="mt-3">{items.length===1?first.description:"Choose a four-week series below. Each reservation is for the course shown in Acuity."}</p>
      </div>
    </div>
    <ActivityCalendar sources={[{
      city: studio, later,
      offerings: items.map(item => ({ id: item.appointmentTypeId, title: item.acuityTitle })),
      fallback: items.length === 1 ? first.bookingUrl ?? undefined : undefined,
    }]} />
    <details id="dates" className="my-8 scroll-mt-24 border-y border-border py-4">
      <summary className="cursor-pointer text-accent">
        <h2 className="inline font-serif text-2xl">All listed dates in {location.label}</h2>
      </summary>
      <p className="my-3">All times are in {location.timeZoneLabel}. Select a date for session details and availability.</p>
      {!dates.length && <p>{slots?"No dates are currently listed.":"The schedule is temporarily unavailable."} Check Acuity for updates.</p>}
      {items.map(a=><section key={a.appointmentTypeId}>
        {items.length>1 && <><h3 className="mt-6 text-xl font-semibold">{a.acuityTitle}</h3><a className="underline" href={a.bookingUrl!}>View course details and book {a.currentPrice!==null && " · "+formatWorkshopPrice(a.currentPrice,a.priceUnit)}</a></>}
        <ul className="grid gap-x-6 sm:grid-cols-2">{dates.filter(e=>e.appointmentTypeId===a.appointmentTypeId).map(e=><li className="border-b border-border py-3" key={e.slug}><Link className="underline" prefetch={false} href={"/events/"+e.slug}>{sessionLabel(e)}</Link></li>)}</ul>
      </section>)}
    </details>
    {items.length===1 && first.listingDescription && first.listingDescription!==first.description && <section><h2 className="mb-3 font-serif text-3xl">About this workshop</h2><p className="whitespace-pre-line">{first.listingDescription}</p></section>}
    {items.some(item => isTerrariumWorkshop(item.acuityTitle)) && <TerrariumArticles />}
    <h2 className="mb-3 mt-10 font-serif text-3xl">Before you visit</h2>
    <details className="py-3"><summary>Where is the studio?</summary>{location.address}</details>
    <details className="py-3"><summary>How do I confirm my spot?</summary>Select your session and complete registration in Acuity. Check the date, ticket coverage and final price before booking.</details>
    <Link href={"/events/"+studio+"/week"} className="mt-6 block underline">More workshops this week</Link>
  </main>;
}
