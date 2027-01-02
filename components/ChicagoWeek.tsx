import Link from "next/link";
import { chicagoWeek } from "@/lib/chicagoWeek";
import { chicagoWeekRefs } from "@/lib/eventArchive.server";
import type { NormalizedEvent } from "@/lib/eventsAPI";
import type { HomepageData } from "@/lib/homepage/types";
import styles from "./studio/EventsBoard.module.css";

const dayLabel = new Intl.DateTimeFormat("en-US",{timeZone:"America/Chicago",weekday:"long",month:"short",day:"numeric"});
const timeLabel = new Intl.DateTimeFormat("en-US",{timeZone:"America/Chicago",hour:"numeric",minute:"2-digit"});

export async function ChicagoWeek({events,data,now}:{events:NormalizedEvent[];data:HomepageData;now:Date}) {
  const calendars = new Map(data.activities.filter(a=>a.city==="chicago" && a.bookingUrl)
    .map(a=>[a.appointmentTypeId,a.calendarIds] as const));
  const archive = await chicagoWeekRefs(now).catch(()=>[]);
  const days = chicagoWeek(events,archive,calendars,now);
  if (!days.size) return null;
  return <section id="chicago-week" className={styles.week}>
    <h2>Chicago, the next 7 days</h2>
    {[...days].map(([date,rows])=><details key={date}>
      <summary>{dayLabel.format(new Date(rows[0].startDate))}</summary>
      <ul>{rows.map(row=><li key={row.slug}>
        <Link prefetch={false} href={"/events/"+row.slug}>
          <time dateTime={row.startDate}>{timeLabel.format(new Date(row.startDate))}</time> {row.title}
        </Link>{!row.confirmed && <span>, availability unconfirmed</span>}
      </li>)}</ul>
    </details>)}
  </section>;
}
