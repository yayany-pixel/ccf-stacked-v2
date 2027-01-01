import Link from "next/link";
import { chicagoWeek } from "@/lib/chicagoWeek";
import { chicagoWeekRefs } from "@/lib/eventArchive.server";
import type { NormalizedEvent } from "@/lib/eventsAPI";
import type { HomepageData } from "@/lib/homepage/types";

const dayLabel = new Intl.DateTimeFormat("en-US",{timeZone:"America/Chicago",weekday:"long",month:"short",day:"numeric"});
const timeLabel = new Intl.DateTimeFormat("en-US",{timeZone:"America/Chicago",hour:"numeric",minute:"2-digit"});

export async function ChicagoWeek({events,data,now}:{events:NormalizedEvent[];data:HomepageData;now:Date}) {
  const calendars = new Map(data.activities.filter(a=>a.city==="chicago" && a.bookingUrl)
    .map(a=>[a.appointmentTypeId,a.calendarIds] as const));
  const archive = await chicagoWeekRefs(now).catch(()=>[]);
  const days = chicagoWeek(events,archive,calendars,now);
  if (!days.size) return null;
  return <section id="chicago-week" className="mx-auto mb-8 max-w-3xl">
    <h2 className="mb-3 text-center font-serif text-2xl">Chicago workshops in the next 7 days</h2>
    <p className="mb-3 text-center text-sm">Pilsen studio · Chicago time · Select a date to see sessions and check availability.</p>
    {[...days].map(([date,rows])=><details key={date} className="border-b border-border">
      <summary className="cursor-pointer py-3 font-semibold">{dayLabel.format(new Date(rows[0].startDate))}</summary>
      <ul>{rows.map(row=><li key={row.slug} className="py-2">
        <Link prefetch={false} href={"/events/"+row.slug} className="underline">
          <time dateTime={row.startDate}>{timeLabel.format(new Date(row.startDate))}</time> · {row.title}
        </Link>{!row.confirmed && <span className="text-sm"> · Availability unconfirmed</span>}
      </li>)}</ul>
    </details>)}
  </section>;
}
