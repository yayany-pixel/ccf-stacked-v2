import type { Config, Context } from "@netlify/functions";
import { getDatabase } from "@netlify/database";
import { getCatalog } from "../../lib/askccf/catalog";
import { publicPages, notifyBing, keyLocation } from "../../lib/indexNow";
import { indexNowKey } from "../../lib/indexNowKey";

export default async function studioIndexNow(_request: Request, context: Context) {
  // The same Git branch also deploys to a second Netlify project. Only the
  // project hosting colorcocktailfactory.com should send notifications.
  if (context.site.id !== "59df13dc-1a2e-40e2-8a0c-20901ea6422e") return new Response(null,{status:204});
  // Netlify only triggers scheduled runs for published deploys.
  const db=getDatabase();
  async function mark(stage:string) {
    console.info("Studio IndexNow",stage);
    await db.sql`INSERT INTO ccf_indexnow_progress(id,stage,updated_at) VALUES(1,${stage},now())
      ON CONFLICT(id) DO UPDATE SET stage=excluded.stage,updated_at=excluded.updated_at`;
  }
  await mark("Reading catalog");
  const { ids, pages } = publicPages(await getCatalog({fresh:true,timeoutMs:8000}));
  if (!ids.length) throw new Error("No public studio catalog");
  await mark("Comparing public sessions");
  // Compare material content only. Poll timestamps and transient booking states
  // must never cause the full catalog to be posted again.
  const pending = await db.sql<{path:string;revision:string}>`
    WITH candidates AS (
      SELECT '/events/' || slug AS path,
        md5((event - 'lastUpdated' - 'availability')::text) AS revision, starts_at
      FROM public_workshop_events
      WHERE starts_at > now() AND (
          (event->>'city'='Chicago' AND event->>'calendarId'='12216179')
          OR (event->>'city'='Eugene' AND event->>'calendarId'='14868019'
            AND slug=concat('acuity-',event->>'appointmentTypeId','-',to_char(starts_at AT TIME ZONE 'UTC','YYYY-MM-DD'),'-',to_char(starts_at AT TIME ZONE 'America/Chicago','HH24MI')))
        )
        AND (event->>'appointmentTypeId')::int IN (
          SELECT value::int FROM jsonb_array_elements_text(${JSON.stringify(ids)}::jsonb)
        )
      UNION ALL
      SELECT path, revision, NULL::timestamptz FROM jsonb_to_recordset(${JSON.stringify(pages)}::jsonb) AS p(path text,revision text)
    )
    SELECT c.path,c.revision FROM candidates c
    LEFT JOIN ccf_indexnow_receipts r ON r.path=c.path
    WHERE r.revision IS DISTINCT FROM c.revision
    ORDER BY c.starts_at NULLS FIRST,c.path LIMIT 10000
  `;
  if (!pending.length) { await mark("Up to date"); return new Response(null,{status:204}); }
  await mark("Checking key file");
  const proof = await fetch(keyLocation,{signal:AbortSignal.timeout(5000)});
  if(!proof.ok || (await proof.text()).trim()!==indexNowKey) throw new Error("IndexNow verification file unavailable");
  await mark("Submitting "+pending.length+" URLs");
  const code=await notifyBing(pending.map(row=>row.path));
  await mark("Received HTTP "+code);
  await db.sql`
    INSERT INTO ccf_indexnow_receipts(path,revision,response_code)
    SELECT path,revision,${code} FROM jsonb_to_recordset(${JSON.stringify(pending)}::jsonb) AS p(path text,revision text)
    ON CONFLICT(path) DO UPDATE SET revision=excluded.revision,accepted_at=now(),response_code=excluded.response_code
  `;
  await mark("Recorded "+pending.length+" receipts, HTTP "+code);
  return new Response(null,{status:204});
}
export const config:Config={schedule:"*/5 * * * *"};
