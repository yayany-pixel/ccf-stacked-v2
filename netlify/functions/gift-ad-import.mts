import { getDatabase } from "@netlify/database";
import type { Config, Context } from "@netlify/functions";
import { createHash, timingSafeEqual } from "node:crypto";

const headers = [
  "Google Click ID", "Conversion Name", "Conversion Time",
  "Conversion Value", "Conversion Currency", "Order ID",
].join(",");

type Conversion = {
  order_id: string;
  gclid: string;
  purchased_at: string | Date;
  amount_cents: number;
};

async function readConversions(): Promise<Conversion[]> {
  return getDatabase().sql<Conversion>`
    SELECT c.order_id, c.gclid, c.purchased_at, c.amount_cents
    FROM gift_ad_conversions c
    JOIN gift_ad_intents i ON i.id = c.intent_id
      AND i.gclid = c.gclid AND i.preference_id = c.preference_id
    JOIN privacy_preferences p ON p.id = c.preference_id
    WHERE p.marketing AND p.expires_at > now()
      AND c.purchased_at BETWEEN now() - interval '90 days' AND now()
      AND i.created_at >= now() - interval '90 days'
    ORDER BY c.purchased_at, c.order_id
  `;
}

function validLogin(authorization: string | null, expectedHash: string, username: string): boolean {
  const encoded = /^Basic ([a-zA-Z0-9+/]+=*)$/i.exec(authorization ?? "")?.[1];
  if (!encoded) return false;
  const login = Buffer.from(encoded, "base64").toString("utf8");
  if (!login.startsWith(username) || login.length === username.length) return false;
  const actual = createHash("sha256").update(login.slice(username.length)).digest();
  return timingSafeEqual(Buffer.from(expectedHash, "hex"), actual);
}

function escapeCsv(value: string): string {
  return /[",\r\n]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value;
}

export async function serveGiftAdImport(
  request: Request,
  passwordHash: string | undefined,
  listConversions: () => Promise<Conversion[]> = readConversions,
  dataManagerHash?: string,
): Promise<Response> {
  const responseHeaders = new Headers({
    "Cache-Control": "private, no-store",
    "Vary": "Authorization",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex, nofollow",
  });
  const empty = (status: number) => new Response(null, { status, headers: responseHeaders });
  if (new URL(request.url).protocol !== "https:") return empty(403);
  if (request.method !== "GET" && request.method !== "HEAD") {
    responseHeaders.set("Allow", "GET, HEAD");
    return empty(405);
  }
  // Each reader has its own revocable secret. Neither receives database credentials.
  const configured = (value?: string): value is string => !!value && /^[a-f0-9]{64}$/i.test(value);
  if (!configured(passwordHash) && !configured(dataManagerHash)) return empty(503);
  const auth = request.headers.get("authorization");
  const original = configured(passwordHash) && validLogin(auth, passwordHash, "google-ads:");
  const dataManager = configured(dataManagerHash) && validLogin(auth, dataManagerHash, "google-ads-gifts:");
  if (!original && !dataManager) {
    responseHeaders.set("WWW-Authenticate", 'Basic realm="Google Ads gift card imports"');
    return empty(401);
  }
  responseHeaders.set("Content-Type", "text/csv; charset=utf-8");
  responseHeaders.set("Content-Disposition", 'attachment; filename="gift-card-purchases.csv"');
  if (request.method === "HEAD") return empty(200);

  try {
    const rows = await listConversions();
    const lines = rows.map(row => {
      const utc = new Date(row.purchased_at).toISOString().slice(0, 19).replace("T", " ") + "+0000";
      return [
        row.gclid, "Paid gift card purchase (Acuity)", utc,
        (row.amount_cents / 100).toFixed(2), "USD", `acuity:order:${row.order_id}`,
      ].map(escapeCsv).join(",");
    });
    // Data Manager cannot discover the columns of a header-only CSV. Its
    // dedicated reader uses a Record Type = purchase filter. An empty-feed
    // marker has no ad click, conversion, time, value, currency or order ID.
    const output = dataManager
      ? [headers + ",Record Type", ...(lines.length
        ? lines.map(line => line + ",purchase")
        : [",,,,,,schema_only"])]
      : [headers, ...lines];
    return new Response([...output, ""].join("\r\n"), { headers: responseHeaders });
  } catch {
    // A failed data source must never look like a successful empty upload.
    return empty(503);
  }
}

export default async function giftAdImport(request: Request, context: Context): Promise<Response> {
  if (context.deploy.context !== "production") {
    return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  }
  return serveGiftAdImport(request, Netlify.env.get("GIFT_AD_FEED_PASSWORD_SHA256"),
    readConversions, Netlify.env.get("GIFT_AD_DATA_MANAGER_SHA256"));
}

export const config: Config = { path: "/google-ads/gift-card-purchases.csv" };
