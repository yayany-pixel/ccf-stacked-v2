import { parseMetaMatch } from "../../lib/metaEvents";
import { openAIAttribution } from "../../lib/openaiEvents";
import type { Config } from "@netlify/functions";
import { privacyStore } from "../../lib/privacy.server";
import { payloadError, readPayload } from "../../lib/askccf/security";
import { referencePreferenceId, sealBookingReference, validGoogleIds } from "../../lib/bookingReference.server";

// Match only existing cookies from a consented first-party request. Do not
// collect attribution for a dataset that has not been enabled and validated.
function requestMetaMatch(request: Request) {
  const env = (key: string) => Netlify.env.get(key);
  const pixel = env("NEXT_PUBLIC_META_PIXEL_ID");
  // A browser Purchase may already be sent by the booking provider. Keep
  // this path off until the same per-order event ID has been verified there.
  if (env("META_ACUITY_REFERENCE_DEDUP_VERIFIED") !== "true") return;
  if (!pixel || env("META_CAPI_ENABLED") !== "true" || env("META_CAPI_PURCHASES_ENABLED") !== "true" ||
      env("META_CAPI_VALIDATED_PIXEL_ID") !== pixel || !env("META_CAPI_ACCESS_TOKEN") ||
      !env("META_GRAPH_API_VERSION") || (env("CONTEXT") !== "production" && !env("META_CAPI_TEST_EVENT_CODE"))) return;
  const cookie = request.headers.get("cookie") || "";
  const match = parseMetaMatch({
    consent: "granted", client_user_agent: request.headers.get("user-agent"),
    fbp: cookie.match(/(?:^|;)\s*_fbp=([^;]+)/)?.[1],
    fbc: cookie.match(/(?:^|;)\s*_fbc=([^;]+)/)?.[1],
  });
  return match?.client_user_agent ? match : undefined;
}

/** Issues an opaque reference only. It cannot report purchases or accept revenue. */
export default async function handler(request: Request): Promise<Response> {
  const headers = { "Cache-Control": "private, no-store", "Vary": "Cookie", "X-Content-Type-Options": "nosniff" };
  const json = (value: unknown, status = 200) => Response.json(value, { status, headers });
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  // Unlike the general API helpers, this browser-only endpoint requires an Origin.
  if (request.headers.get("origin") !== new URL(request.url).origin ||
    request.headers.get("sec-fetch-site") === "cross-site") return json({ error: "forbidden_origin" }, 403);
  const secret = Netlify.env.get("ACUITY_API_KEY");
  const fieldId = Netlify.env.get("ACUITY_GA4_REFERENCE_FIELD_ID");
  if (!secret || !fieldId || !/^\d+$/.test(fieldId)) return json({ error: "reference_unavailable" }, 503);
  const preferenceId = referencePreferenceId(request);
  if (!preferenceId) return json({ reference: null });
  try {
    const data = await readPayload(request);
    const now = Math.floor(Date.now() / 1000);
    // Check the saved first-party choice, not a client-supplied consent assertion.
    const preferences = await privacyStore.read(preferenceId);
    if (!preferences) return json({ reference: null });
    const marketing = preferences.marketing && data.marketing === true;
    const openai = marketing ? openAIAttribution(data.openai) : undefined;
    const google = preferences.analytics && validGoogleIds(data.clientId, data.sessionId, now);
    const meta = marketing ? requestMetaMatch(request) : undefined;
    if (!google && !openai && !meta) return json({ reference: null });
    const fields = {
      clientId: google ? data.clientId as string : "", sessionId: google ? data.sessionId as string : "",
      preferenceId, marketing, issuedAt: now, ...(openai ? { openai } : {}),
    };
    let reference = sealBookingReference({ ...fields, meta }, secret);
    // A large optional match must not crowd out existing analytics or booking options.
    if (meta && reference.length > 1500) {
      if (!google && !openai) return json({ reference: null });
      reference = sealBookingReference(fields, secret);
    }
    return json({ reference, fieldId, refreshAt: (now + 20 * 60) * 1000 });
  } catch (error) {
    if (error instanceof SyntaxError) return json({ error: "invalid_json" }, 400);
    if (error instanceof Error && ["invalid_json", "body_too_large", "invalid_content_type", "forbidden_origin"].includes(error.message)) {
      const failure = payloadError(error); return json({ error: failure.reason }, failure.status);
    }
    return json({ error: "reference_unavailable" }, 503);
  }
}

export const config: Config = {
  rateLimit: { action: "rate_limit", aggregateBy: ["domain", "ip"], windowSize: 60, windowLimit: 60 },
};
