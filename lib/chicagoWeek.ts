import type { NormalizedEvent } from "./eventsAPI";
import { localDateAndTime } from "./askccf/schedule";

type Ref = Pick<NormalizedEvent,"slug"|"title"|"startDate"|"appointmentTypeId"|"calendarId">;

export function chicagoWeek(live: NormalizedEvent[], archived: Ref[], calendars: Map<number,number[]>, now: Date) {
  const rows = new Map<string, Ref & { confirmed: boolean }>();
  const start = now.getTime();
  const upcoming = (e: Ref) => Date.parse(e.startDate)>start && Date.parse(e.startDate)<=start+7*86400000;
  for (const e of archived) {
    const ids = calendars.get(e.appointmentTypeId);
    if (ids && (!ids.length || ids.includes(e.calendarId)) && upcoming(e))
      rows.set(e.slug,{...e,confirmed:false});
  }
  for (const e of live) {
    if (e.city !== "Chicago" || !upcoming(e)) continue;
    if (e.status === "cancelled") rows.delete(e.slug);
    else rows.set(e.slug,{...e,confirmed:e.availability !== "unconfirmed"});
  }
  const days = new Map<string, (Ref & { confirmed: boolean })[]>();
  for (const row of [...rows.values()].sort((a,b)=>Date.parse(a.startDate)-Date.parse(b.startDate))) {
    const day = localDateAndTime(row.startDate,"chicago").date;
    if (!days.has(day)) days.set(day,[]);
    days.get(day)!.push(row);
  }
  return days;
}
