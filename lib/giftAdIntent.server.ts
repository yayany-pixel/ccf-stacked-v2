import { payloadError, readPayload } from "./askccf/security";
import { referencePreferenceId } from "./bookingReference.server";
import { giftGoogleClickId } from "./giftAdClick";
import { giftEmailKey } from "./giftOrderIdentity.server";

type GiftAdIntentStore = {
  allowRequest: (request: Request) => Promise<boolean>;
  allowsMarketing: (preferenceId: string) => Promise<boolean>;
  save: (preferenceId: string, emailKey: string, gclid: string) => Promise<void>;
};

// Every response is empty: neither input nor the derived matching key should leave the server.
function status(code: number) {
  return new Response(null, { status: code, headers: { "Cache-Control": "private, no-store", "Vary": "Cookie" } });
}

function isStorefrontOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");
  if (!origin || (site && site !== "same-origin")) return false;
  const url = new URL(request.url);
  if (origin === url.origin) return true;
  // Next can rebuild request.url with its internal hostname behind a proxy.
  const host = request.headers.get("host");
  return site === "same-origin" && !!host &&
    (origin === "https://" + host || (url.protocol === "http:" && origin === "http://" + host));
}

export async function captureGiftAdIntent(request: Request, secret: string | undefined, store: GiftAdIntentStore) {
  if (request.method !== "POST") return status(405);
  if (!isStorefrontOrigin(request)) return status(403);
  if (request.headers.get("sec-gpc") === "1" || request.headers.get("dnt") === "1") return status(204);
  const preferenceId = referencePreferenceId(request);
  if (!preferenceId) return status(204);
  if (!secret) return status(503);

  try {
    if (!await store.allowRequest(request)) return status(429);
    if (!await store.allowsMarketing(preferenceId)) return status(204);
    let data: Record<string, unknown>;
    try {
      // The shared JSON reader checks origin too. Give it the verified public origin
      // when Next has replaced the request URL's host with its internal host.
      const url = new URL(request.url);
      const origin = request.headers.get("origin")!;
      const publicRequest = origin === url.origin ? request : new Request(origin + url.pathname, request);
      data = await readPayload(publicRequest);
    } catch (error) {
      return status(payloadError(error).status);
    }
    const gclid = giftGoogleClickId(data.gclid);
    if (!gclid || typeof data.email !== "string" || data.email.length > 254) return status(400);
    const emailKey = giftEmailKey(data.email, secret);
    if (!emailKey) return status(400);
    await store.save(preferenceId, emailKey, gclid);
    return status(204);
  } catch {
    return status(503);
  }
}
