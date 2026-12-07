import { createHmac, timingSafeEqual } from "node:crypto";

// The six public products actually sold by this studio's gift-card storefront.
const giftTitleById = new Map<string, string>([
  ["2339898", "$25 Gift Card"], ["2119866", "$50 Gift Card"],
  ["2339899", "$75 Gift Card"], ["2119869", "$100 Gift Card"],
  ["2119870", "$150 Gift Card"], ["2119872", "$200 Gift Card"],
]);
const giftTitles = new Set(giftTitleById.values());

export function giftEmailKey(email: string, secret: string): string | null {
  const normalized = email.trim().toLowerCase();
  if (!secret || normalized.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) return null;
  return createHmac("sha256", secret).update(normalized).digest("hex");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isGiftItem(item: unknown): boolean {
  if (!isRecord(item)) return false;
  const productId = item.productId ?? item.productID;
  const name = item.name ?? item.title;
  if (productId !== undefined) {
    const expected = giftTitleById.get(String(productId));
    return !!expected && (name === undefined || name === expected);
  }
  // A line's generic id can identify the order line, not the underlying product.
  return typeof name === "string" && giftTitles.has(name.trim());
}

function allGiftItems(order: Record<string, unknown>): boolean {
  const title = order.title;
  if (title !== undefined && (typeof title !== "string" ||
    !title.split(/[;,]/).every(part => giftTitles.has(part.trim())))) return false;
  let identified = typeof title === "string";
  for (const key of ["products", "orderItems", "items"]) {
    if (order[key] === undefined) continue;
    const items = order[key];
    if (!Array.isArray(items)) return false;
    if (!items.length) continue;
    if (!items.every(isGiftItem)) return false;
    identified = true;
  }
  return identified;
}

const chicagoClock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", hourCycle: "h23", minute: "2-digit", second: "2-digit",
});

function orderTime(raw: unknown) {
  if (typeof raw !== "string") return null;
  const match = raw.trim().match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})(?::(\d{2})(?:\.(\d{1,9}))?)?\s*(Z|[+-]\d{2}:?\d{2})?$/i);
  if (!match) return null;
  const [, date, clock, seconds, fraction, offset] = match;
  const wall = date + "T" + clock + ":" + (seconds ?? "00");
  const asUTC = Date.parse(wall + "Z");
  if (!Number.isFinite(asUTC) || new Date(asUTC).toISOString().slice(0, 19) !== wall) return null;

  let instant: number;
  if (offset) {
    instant = Date.parse(wall + offset.toUpperCase());
  } else {
    // Older Acuity responses omit the offset. The account is in Chicago.
    // Only accept a wall time that resolves uniquely, including across DST.
    const possibilities = ["-06:00", "-05:00"].map(zone => Date.parse(wall + zone))
      .filter(time => chicagoClock.format(time).replace(" ", "T") === wall);
    if (possibilities.length !== 1) return null;
    instant = possibilities[0];
  }
  if (!Number.isFinite(instant)) return null;
  const milliseconds = Number((fraction ?? "").padEnd(3, "0").slice(0, 3));
  const time = instant + milliseconds;
  const precision = !seconds ? 60_000 : fraction ? 10 ** Math.max(0, 3 - fraction.length) : 1000;
  return { time, end: time + precision - 1 };
}

export type PaidGiftOrder = {
  orderId: string; amountCents: number; emailKey: string;
  purchasedAt: string; purchaseWindowEnd: string;
};

export function paidGiftOrder(payload: unknown, orderId: string, matchKey: string, now: number): PaidGiftOrder | null {
  // The API reference shows a single-element array. Live integrations also return an object.
  const order = Array.isArray(payload) && payload.length === 1 ? payload[0] : payload;
  if (!isRecord(order) || String(order.id) !== orderId || order.status !== "paid" ||
    (order.currency !== undefined && order.currency !== "USD") ||
    (order.currencyCode !== undefined && order.currencyCode !== "USD") ||
    typeof order.email !== "string" || !allGiftItems(order)) return null;

  const amount = String(order.total);
  if (!/^\d{1,8}(?:\.\d{1,2})?$/.test(amount)) return null;
  const [dollars, cents = ""] = amount.split(".");
  const amountCents = Number(dollars) * 100 + Number(cents.padEnd(2, "0"));
  if (amountCents <= 0 || amountCents > 2147483647) return null;
  const emailKey = giftEmailKey(order.email, matchKey);
  const payment = orderTime(order.time);
  if (!emailKey || !payment || payment.time > now) return null;
  return {
    orderId, emailKey, amountCents, purchasedAt: new Date(payment.time).toISOString(),
    purchaseWindowEnd: new Date(Math.min(now, payment.end)).toISOString(),
  };
}

type OrderDependencies = {
  env: (key: string) => string | undefined;
  fetch: typeof fetch;
  now: () => number;
  match: (order: PaidGiftOrder) => Promise<void>;
};

export async function receiveGiftOrder(request: Request, deps: OrderDependencies): Promise<Response> {
  const reply = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });
  if (request.method !== "POST") return reply(405);
  const user = deps.env("ACUITY_USER_ID");
  const apiKey = deps.env("ACUITY_API_KEY");
  const matchKey = deps.env("GIFT_AD_MATCH_KEY");
  if (!user || !apiKey || !matchKey || deps.env("ACUITY_CURRENCY") !== "USD") return reply(500);
  if (Number(request.headers.get("content-length")) > 10000) return reply(413);
  const bytes = Buffer.from(await request.arrayBuffer());
  if (bytes.length > 10000) return reply(413);
  const supplied = Buffer.from(request.headers.get("x-acuity-signature") ?? "");
  const expected = Buffer.from(createHmac("sha256", apiKey).update(bytes).digest("base64"));
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return reply(401);

  const event = new URLSearchParams(bytes.toString("utf8"));
  if (event.get("action") !== "order.completed") return reply(204);
  const id = event.get("id");
  if (!id || !/^[1-9]\d{0,15}$/.test(id)) return reply(400);
  try {
    const response = await deps.fetch("https://acuityscheduling.com/api/v1/orders/" + id, {
      headers: { Authorization: "Basic " + Buffer.from(user + ":" + apiKey).toString("base64") },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return reply(500);
    const verified = paidGiftOrder(await response.json(), id, matchKey, deps.now());
    if (verified) await deps.match(verified);
    return reply(204);
  } catch {
    // HTTP 500 keeps Acuity's native retry schedule alive without disclosing order data.
    return reply(500);
  }
}

type QueryTag = (parts: TemplateStringsArray, ...values: (string | number)[]) => PromiseLike<unknown>;

export async function matchGiftOrder(order: PaidGiftOrder, sql: QueryTag): Promise<void> {
  // All eligible intents participate, including ones already claimed. A later
  // retry must never fall through to a different click or consume another intent.
  await sql`
    WITH candidates AS MATERIALIZED (
      SELECT i.id, i.preference_id, i.gclid, i.created_at
      FROM gift_ad_intents i
      JOIN privacy_preferences p ON p.id = i.preference_id
      WHERE i.email_key = ${order.emailKey}
        AND i.created_at >= ${order.purchasedAt}::timestamptz - interval '24 hours'
        AND i.created_at <= ${order.purchaseWindowEnd}::timestamptz
        AND p.marketing AND p.expires_at > now()
      FOR SHARE OF p
    )
    INSERT INTO gift_ad_conversions
      (order_id, intent_id, preference_id, gclid, purchased_at, amount_cents)
    SELECT ${order.orderId}, id, preference_id, gclid, ${order.purchasedAt}::timestamptz, ${order.amountCents}
    FROM candidates
    WHERE (SELECT count(*) FROM candidates) = 1
      AND created_at <= ${order.purchasedAt}::timestamptz
    ON CONFLICT DO NOTHING
  `;
}
