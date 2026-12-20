import type { Config } from "@netlify/functions";
import { getDatabase } from "@netlify/database";
import { getCatalog } from "../../lib/askccf/catalog";
import { publicPages, notifyBing, keyLocation } from "../../lib/indexNow";
import { indexNowKey } from "../../lib/indexNowKey";

export default async function studioIndexNow() {
  // Netlify triggers schedules only on published deploys. CONTEXT is a
  // build setting and may be absent in the scheduled function runtime.
  if (process.env.CONTEXT && process.env.CONTEXT !== "production") return;
  const { ids, pages } = publicPages(await getCatalog({fresh:true,timeoutMs:8000}));
  if (!ids.length) throw new Error("No public studio catalog");
  const db = getDatabase();
  // Compare material content only. Poll timestamps and transient booking states
  // must never cause the full catalog to be posted again.
  const pending = await db.sql<{path:string;revision:string}>`
    WITH candidates AS (
      SELECT '/events/' || slug AS path,
        md5((event - 'lastUpdated' - 'availability')::text) AS revision, starts_at
      FROM public_workshop_events
      WHERE starts_at > now() AND event->>'city' IN ('Chicago','Eugene')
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
  if (!pending.length) { console.info("IndexNow already current",pages.length); return; }
  const proof = await fetch(keyLocation,{signal:AbortSignal.timeout(5000)});
  if(!proof.ok || (await proof.text()).trim()!==indexNowKey) throw new Error("IndexNow verification file unavailable");
  const code=await notifyBing(pending.map(row=>row.path));
  await db.sql`
    INSERT INTO ccf_indexnow_receipts(path,revision,response_code)
    SELECT path,revision,${code} FROM jsonb_to_recordset(${JSON.stringify(pending)}::jsonb) AS p(path text,revision text)
    ON CONFLICT(path) DO UPDATE SET revision=excluded.revision,accepted_at=now(),response_code=excluded.response_code
  `;
  console.info("IndexNow",code,pending.length);
}
export const config:Config={schedule:"*/5 * * * *"};
