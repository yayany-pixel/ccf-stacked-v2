import { getDatabase } from "@netlify/database";

// The archive only updates verified_at when event content changes.
// Report the preceding complete UTC day. Never submit preview URLs or customer data.
const host = "colorcocktailfactory.com";
const key = "e9e1dfaf61b64c91a45abd7de802b699";
export const config = { schedule: "20 6 * * *" };
export default async function indexNow(_request: Request, context: {site: {id: string}}) {
  if (context.site.id !== "59df13dc-1a2e-40e2-8a0c-20901ea6422e") return;
  if (process.env.NETLIFY_DEV || (process.env.CONTEXT && process.env.CONTEXT !== "production")) return;
  const connectionString = process.env.NETLIFY_DB_URL || process.env.NETLIFY_DATABASE_URL ||
    process.env.NETLIFY_DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!connectionString) throw new Error("No event archive connection");
  const sql = getDatabase({connectionString}).sql;
  const end = new Date();
  end.setUTCHours(0,0,0,0);
  const start = new Date(end.getTime() - 86400000);
  const rows = await sql<{slug: string}>`
    SELECT slug FROM public_workshop_events
    WHERE verified_at >= ${start.toISOString()}::timestamptz AND verified_at < ${end.toISOString()}::timestamptz
      AND starts_at > now() AND event->>'city' IN ('Chicago','Eugene')
      AND event->>'status' = 'scheduled'
    ORDER BY starts_at LIMIT 10000
  `;
  if (!rows.length) return;
  const sitemap = await fetch("https://" + host + "/sitemap.xml", {signal: AbortSignal.timeout(15000)});
  if (!sitemap.ok) throw new Error("Sitemap unavailable");
  const xml = await sitemap.text();
  const publicUrls = new Set(Array.from(xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g), m => m[1]));
  const urlList = rows.filter(r => /^acuity-\d+-\d{4}-\d{2}-\d{2}-\d{4}$/.test(r.slug))
    .map(r => "https://" + host + "/events/" + r.slug).filter(url => publicUrls.has(url));
  if (!urlList.length) return;
  const result = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST", headers: {"Content-Type": "application/json; charset=utf-8"},
    body: JSON.stringify({host, key, urlList}), signal: AbortSignal.timeout(10000)
  });
  if (!result.ok) throw new Error("IndexNow returned " + result.status);
  console.info("IndexNow", result.status, urlList.length);
}
