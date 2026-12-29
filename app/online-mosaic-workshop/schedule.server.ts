import { fromZonedTime } from "date-fns-tz";
import { getPublicClassSchedule, type PublicClassSlot } from "@/lib/askccf/catalog";
import { addDays } from "@/lib/homepage/calendar";
import { settings, zone } from "./kits";
import { dayKey, deadline, type Schedule, type Session } from "./sessions";

function milliseconds(iso: string) {
  return /(?:Z|[+-]\d{2}:?\d{2})$/i.test(iso) ? Date.parse(iso) : fromZonedTime(iso, zone).getTime();
}

// Entries here must come from the kit class. The in-person studio schedule
// alone cannot establish that online registration is available for a date.
function confirmedSessions(now: number) {
  const starts = new Set(settings.confirmedStarts.map(milliseconds));
  for (const row of settings.confirmedWeekly) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(row.start_date) || !/^\d{4}-\d{2}-\d{2}$/.test(row.last_date)) continue;
    for (let day = row.start_date; day <= row.last_date; day = addDays(day, 7)) {
      starts.add(milliseconds(day + "T" + row.time));
    }
  }
  return Array.from(starts).filter(start => deadline(start) > now).sort((a, b) => a - b)
    .map(start => ({ start, spots: null }));
}

// Acuity's public schedule includes sessions with registration closed.
// Only the bookable feed can open a checkout link. A confirmed zero wins.
export function fromAcuity(open: PublicClassSlot[], listed: PublicClassSlot[], now: number): Session[] {
  const byStart = new Map<number, Session>();
  for (const slot of [...open.filter(row => row.slotsAvailable > 0), ...listed.filter(row => row.slotsAvailable === 0)]) {
    if (Number(slot.appointmentTypeID) !== settings.appointmentId || Number(slot.calendarID) !== settings.calendarId) continue;
    if (slot.duration && Number(slot.duration) !== settings.durationMinutes) continue;
    const start = milliseconds(slot.time);
    if (deadline(start) > now) byStart.set(start, { start, spots: slot.slotsAvailable });
  }
  return [...byStart.values()].sort((a, b) => a.start - b.start);
}

export async function loadSchedule(now: number): Promise<Schedule> {
  const { appointmentId, calendarId, designParameter } = settings;
  if (!appointmentId || !calendarId || !designParameter) return { sessions: [], unavailable: true };
  if (settings.source === "confirmed") return { sessions: confirmedSessions(now), unavailable: false };

  const first = dayKey(now + settings.leadHours * 3600000);
  const query = {
    appointmentTypeId: String(appointmentId), calendarId,
    range: { minDate: first, maxDate: addDays(first, 365) },
    revalidate: 120, timeoutMs: 8500,
  };
  const [open, listed] = await Promise.all([
    getPublicClassSchedule(60, false, query).catch(() => null),
    getPublicClassSchedule(60, true, query).catch(() => []),
  ]);
  if (!open) return { sessions: [], unavailable: true };
  return { sessions: fromAcuity(open, listed, now), unavailable: false };
}
