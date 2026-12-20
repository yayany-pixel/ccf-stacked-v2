import { futureSessions } from "./eventArchive.server";
import { getEventsSnapshot, type NormalizedEvent } from "./eventsAPI";

export async function relatedSessions(event:NormalizedEvent) {
  if(event.city==="Virtual") return [];
  let rows=await futureSessions(event.city,[event.appointmentTypeId],5).catch(()=>[]);
  if(!rows.length) rows=await getEventsSnapshot().then(s=>s.events).catch(()=>[]);
  return rows.filter(e=>e.city===event.city && e.appointmentTypeId===event.appointmentTypeId &&
    e.calendarId===event.calendarId && e.slug!==event.slug).slice(0,4);
}
