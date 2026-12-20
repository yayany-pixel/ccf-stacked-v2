import { getDatabase } from "@netlify/database";
export const dynamic="force-dynamic";
// Aggregate receipts only. No submit operation, credentials or booking records.
export async function GET(){
  const db=getDatabase();
  const results=await db.sql`
    SELECT CASE WHEN e.event->>'city'='Eugene' AND e.slug<>concat('acuity-',e.event->>'appointmentTypeId','-',to_char(e.starts_at AT TIME ZONE 'UTC','YYYY-MM-DD'),'-',to_char(e.starts_at AT TIME ZONE 'America/Chicago','HH24MI'))
      THEN 'Legacy redirects' ELSE coalesce(e.event->>'city','Workshop pages') END AS section, r.response_code,
      count(*)::int AS submitted, max(r.accepted_at) AS last_accepted
    FROM ccf_indexnow_receipts r LEFT JOIN public_workshop_events e ON r.path='/events/' || e.slug
    WHERE r.path NOT LIKE '/events/%' OR e.starts_at>now()
    GROUP BY 1,2 ORDER BY 1,2
  `;
  const [progress]=await db.sql`SELECT stage,updated_at FROM ccf_indexnow_progress WHERE id=1`;
  return Response.json({progress,receipts:results,description:"IndexNow notifications, not indexed counts."},
    {headers:{"X-Robots-Tag":"noindex","Cache-Control":"no-store"}});
}
