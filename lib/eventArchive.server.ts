import { getDatabase } from "@netlify/database";
import { connectionString } from "@/db";
import type { NormalizedEvent } from "@/lib/eventsAPI";

let database: ReturnType<typeof getDatabase> | undefined;

function eventSql() {
  const connection = connectionString();
  if (!connection) return null;
  database ??= getDatabase({ connectionString: connection });
  return database.sql;
}

export async function saveVerifiedEvents(events: NormalizedEvent[]) {
  if (!events.length) return;
  const sql = eventSql();
  if (!sql) return;

  // An older refresh can finish after a more recent one.
  await sql`
    INSERT INTO public_workshop_events (slug, starts_at, ends_at, verified_at, event)
    SELECT entry->>'slug', (entry->>'startDate')::timestamptz, (entry->>'endDate')::timestamptz,
           (entry->>'lastUpdated')::timestamptz, entry
    FROM jsonb_array_elements(${JSON.stringify(events)}::jsonb) AS entry
    ON CONFLICT (slug) DO UPDATE SET
      starts_at = EXCLUDED.starts_at,
      ends_at = EXCLUDED.ends_at,
      verified_at = EXCLUDED.verified_at,
      event = EXCLUDED.event
    WHERE EXCLUDED.verified_at > public_workshop_events.verified_at
      AND (EXCLUDED.event - 'lastUpdated' - 'availability')
        IS DISTINCT FROM (public_workshop_events.event - 'lastUpdated' - 'availability')
  `;
}

export async function readVerifiedEvent(slug: string, now: Date): Promise<NormalizedEvent | null> {
  const sql = eventSql();
  if (!sql) return null;
  const [row] = await sql<{ event: NormalizedEvent }>`
    SELECT event FROM public_workshop_events
    WHERE slug = ${slug} AND ends_at > ${now.toISOString()}::timestamptz
  `;
  return row?.event ?? null;
}

export async function removeVerifiedEvent(slug: string, checkedAt: Date) {
  const sql = eventSql();
  if (!sql) return;
  await sql`
    DELETE FROM public_workshop_events
    WHERE slug = ${slug} AND verified_at <= ${checkedAt.toISOString()}::timestamptz
  `;
}

export async function readUpcomingEventRefs(now: Date) {
  const sql = eventSql();
  if (!sql) return [];
  return sql<{ slug: string; startDate: string; city: NormalizedEvent["city"]; appointmentTypeId: string; calendarId: string }>`
    SELECT slug, event->>'startDate' AS "startDate", event->>'city' AS city, event->>'appointmentTypeId' AS "appointmentTypeId",
           event->>'calendarId' AS "calendarId"
    FROM public_workshop_events
    WHERE starts_at > ${now.toISOString()}::timestamptz
  `;
}

export async function removeUnpublishedEvents(visibleAppointmentTypeIds: number[], checkedAt: Date) {
  const sql = eventSql();
  if (!sql) return;
  await sql`
    DELETE FROM public_workshop_events
    WHERE verified_at <= ${checkedAt.toISOString()}::timestamptz
      AND (ends_at <= ${checkedAt.toISOString()}::timestamptz
        OR (event->>'appointmentTypeId')::int NOT IN (
          SELECT value::int FROM jsonb_array_elements_text(${JSON.stringify(visibleAppointmentTypeIds)}::jsonb)
        ))
  `;
}

export async function futureSessions(city:string, ids:number[], limit=1000) {
  const sql=eventSql();
  if(!sql || !ids.length) return [];
  const rows=await sql<{event:NormalizedEvent}>`
    SELECT event FROM public_workshop_events WHERE starts_at > NOW()
      AND event->>'city' = ${city}
      AND (event->>'appointmentTypeId')::int IN
        (SELECT value::int FROM jsonb_array_elements_text(${JSON.stringify(ids)}::jsonb))
      -- Legacy Eugene aliases use Pacific clock times and redirect to the
      -- same session. Filter before LIMIT while preserving inbound redirects.
      AND (event->>'city' <> 'Eugene' OR slug = concat(
        'acuity-', event->>'appointmentTypeId', '-',
        to_char(starts_at AT TIME ZONE 'UTC', 'YYYY-MM-DD'), '-',
        to_char(starts_at AT TIME ZONE 'America/Chicago', 'HH24MI')
      ))
    ORDER BY starts_at LIMIT ${limit}
  `;
  return rows.map(({event})=>event);
}

// Only read display fields. An archived session is never evidence of open seats.
export async function chicagoWeekRefs(now: Date) {
  const sql = eventSql();
  if (!sql) return [];
  return sql<Pick<NormalizedEvent, "slug" | "startDate" | "title" | "appointmentTypeId" | "calendarId">>`
    SELECT slug, event->>'startDate' AS "startDate", event->>'title' AS title,
      (event->>'appointmentTypeId')::int AS "appointmentTypeId",
      (event->>'calendarId')::int AS "calendarId"
    FROM public_workshop_events
    WHERE starts_at > ${now.toISOString()}::timestamptz
      AND starts_at <= ${new Date(now.getTime()+7*86400000).toISOString()}::timestamptz
      AND event->>'city' = 'Chicago' AND event->>'status' = 'scheduled'
  `;
}
