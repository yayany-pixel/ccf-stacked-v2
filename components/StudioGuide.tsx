import Link from "next/link";
import { guides,matchesGuide,sessionLabel } from "@/lib/visibility";
import { getPublicEventInventory } from "@/lib/eventsAPI";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import type { Studio } from "@/lib/chicagoDates";
import { nextValentine, valentinesPath } from "@/lib/valentines";
export function guideNav(city:Studio) {
  return <div className="my-4 flex flex-wrap justify-center gap-3">
    {city === "chicago" && nextValentine().inSeason &&
      <Link prefetch={false} className="rounded-full border border-rose-800 bg-rose-50 px-4 py-2 font-semibold text-rose-900" href={valentinesPath}>
        Valentine’s Night · Feb 14
      </Link>}
    {Object.entries(guides).map(([key,label])=>
    <Link key={key} prefetch={false} className="rounded-full border border-border px-4 py-2 underline" href={"/events/"+city+"/"+key}>{label}</Link>)}</div>;
}
export async function StudioGuide({city,view}:{city:Studio;view:keyof typeof guides}){
  const {events,checkedAt,catalog,hasSchedule}=await getPublicEventInventory();
  const rows=events.filter(e=>matchesGuide(e,city,view,checkedAt)).sort((a,b)=>a.startDate.localeCompare(b.startDate));
  const site=STUDIO_LOCATIONS[city];
  return <main id="main-content" tabIndex={-1} className="mx-auto max-w-4xl px-5 py-12">
    <Link href="/events" className="underline">All events</Link>
    <h1 className="my-5 font-serif text-4xl text-accent">{site.label} workshops · {guides[view]}</h1>
    <p>{site.address} · {site.timeZoneLabel}</p>{guideNav(city)}
    {!catalog || !hasSchedule?<p>Schedule temporarily unavailable. Please try again shortly.</p>:!rows.length?<p>No upcoming sessions in this selection. Explore the other dates above.</p>:
      <ul className="divide-y divide-border">{rows.map(e=><li key={e.slug} className="py-5">
        <time dateTime={e.startDate}>{sessionLabel(e)}</time>
        <h2 className="my-1 text-xl font-semibold"><Link prefetch={false} className="underline" href={"/events/"+e.slug}>{e.title}</Link></h2>
        <p>{e.formattedPrice} {e.availability==="sold-out"?" · Sold out":e.availability==="closed"?" · Registration closed":""}</p>
        {e.detailUrl && <Link className="underline" prefetch={false} href={e.detailUrl}>Workshop details</Link>}
      </li>)}</ul>}
  </main>;
}
