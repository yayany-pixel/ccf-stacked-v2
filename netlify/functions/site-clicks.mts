import type { Config } from "@netlify/functions";
import { getDatabase } from "@netlify/database";
import { privacyPreferenceId } from "../../lib/privacy.server";
import { payloadError, readPayload } from "../../lib/askccf/security";
import { parseSiteClicks } from "../../lib/siteClicks";

export default async function siteClicks(request: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  if (request.headers.get("sec-gpc") === "1" || request.headers.get("dnt") === "1") {
    return new Response(null, { status: 204, headers });
  }
  const preferenceId = privacyPreferenceId(request);
  if (!preferenceId) return new Response(null, { status: 204, headers });

  try {
    const clicks = parseSiteClicks((await readPayload(request)).clicks);
    if (!clicks) return new Response(null, { status: 400, headers });
    const { sql } = getDatabase();
    await sql`
      INSERT INTO site_clicks (page, section, action, activity, target)
      SELECT item.page, item.section, item.action, item.activity, item.target
      FROM jsonb_to_recordset(${JSON.stringify(clicks)}::jsonb)
        AS item(page text, section text, action text, activity text, target text)
      WHERE EXISTS (
        SELECT 1 FROM privacy_preferences
        WHERE id = ${preferenceId} AND analytics AND expires_at > now()
      )
    `;
    return new Response(null, { status: 204, headers });
  } catch (error) {
    const failure = payloadError(error);
    const knownPayloadError = error instanceof SyntaxError || (error instanceof Error &&
      ["forbidden_origin", "invalid_content_type", "invalid_json", "body_too_large"].includes(error.message));
    if (!knownPayloadError) console.error("[Site clicks] Storage failed");
    return new Response(null, { status: knownPayloadError ? failure.status : 503, headers });
  }
}

export const config: Config = {
  path: "/api/site-clicks",
  method: "POST",
  rateLimit: { windowLimit: 120, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
