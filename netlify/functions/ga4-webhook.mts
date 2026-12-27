import {
  sendMetaConversion,
  capiDependencies,
  acuityMetaMatch,
  verifiedPaymentTime,
} from "../../lib/metaCapi.server";
import { classCategory } from "../../lib/analyticsIdentity";
import { createHmac, timingSafeEqual } from "node:crypto";
import { sql } from "drizzle-orm";
import { getDb } from "../../db/index";
import { getCatalog } from "../../lib/askccf/catalog";
import { STUDIO_BOOKING_CALENDARS } from "../../lib/booking";
import { ACTIVITY_MANIFEST } from "../../lib/homepage/manifest";
import { appointmentReference, purchaseReferenceParams, resolveBookingReference } from "../../lib/bookingReference.server";
import { privacyStore } from "../../lib/privacy.server";

/** Acuity native webhook: authenticate exact body, then verify payment via API.
 * Never accept client-submitted purchase values, names, or arbitrary events.
 */
export default async function handler(req: Request): Promise<Response> {
  if (req.method !== "POST")
    return new Response("Method not allowed", { status: 405 });
  const env = (key: string) => Netlify.env.get(key);
  const apiKey = env("ACUITY_API_KEY");
  const user = env("ACUITY_USER_ID");
  const measurement = env("GA4_MEASUREMENT_ID") || env("NEXT_PUBLIC_GA_ID_1");
  const secret = env("GA4_API_SECRET");
  const gaEnabled =
    env("GA4_PURCHASES_ENABLED") === "true" && !!measurement && !!secret;
  const metaEnabled =
    env("META_CAPI_ENABLED") === "true" &&
    env("META_CAPI_PURCHASES_ENABLED") === "true" &&
    !!env("META_CAPI_ACCESS_TOKEN") &&
    !!env("META_GRAPH_API_VERSION") &&
    !!env("NEXT_PUBLIC_META_PIXEL_ID");
  if (
    (!gaEnabled && !metaEnabled) ||
    env("ACUITY_CURRENCY") !== "USD" ||
    !apiKey ||
    !user
  )
    return new Response("Verified purchase integration is not enabled", {
      status: 503,
    });
  const body = await req.text();
  if (body.length > 10000)
    return new Response("Payload too large", { status: 413 });
  const signature = req.headers.get("x-acuity-signature") || "";
  const expected = createHmac("sha256", apiKey).update(body).digest("base64");
  if (
    Buffer.byteLength(signature) !== Buffer.byteLength(expected) ||
    !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
  )
    return new Response("Unauthorized", { status: 401 });
  const payload = new URLSearchParams(body);
  const id = payload.get("id");
  const action = payload.get("action");
  if (!id || !/^\d+$/.test(id))
    return new Response("Invalid appointment ID", { status: 400 });
  try {
    if (action === "order.completed") {
      const orderRes = await fetch(
        `https://acuityscheduling.com/api/v1/orders/${id}`,
        {
          headers: {
            Authorization:
              "Basic " + Buffer.from(`${user}:${apiKey}`).toString("base64"),
          },
          signal: AbortSignal.timeout(10000),
        },
      );
      if (!orderRes.ok)
        return new Response("Order verification unavailable", { status: 502 });
      const order = await orderRes.json();
      if (order.status !== "paid")
        return new Response("Not a completed order payment", { status: 202 });
      const orderTotal = Number(order.total);
      if (!Number.isFinite(orderTotal) || orderTotal <= 0)
        return new Response("Verified order amount unavailable", {
          status: 202,
        });
      const transactionId = `acuity:order:${id}`;
      const products = Array.isArray(order.products) ? order.products : [];
      const primaryProduct = products[0] ?? {
        id: id,
        name: String(order.title || "Gift Certificate"),
        quantity: 1,
        total: orderTotal,
      };
      const orderCity = /eugene/i.test(String(order.title || ""))
        ? "eugene"
        : "chicago";
      if (!gaEnabled)
        return new Response("Meta delivery: disabled", { status: 200 });
      const db = getDb();
      const claimed: any = await db.execute(
        sql`insert into analytics_purchases(transaction_id,status) values(${transactionId},'sending') on conflict do nothing returning transaction_id`,
      );
      if (!(claimed.rows ?? claimed).length)
        return new Response("Already recorded or awaiting reconciliation", {
          status: 200,
        });
      const result = await fetch(
        `https://www.google-analytics.com/mp/collect?measurement_id=${encodeURIComponent(measurement!)}&api_secret=${encodeURIComponent(secret!)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(10000),
          body: JSON.stringify({
            client_id: `${createHmac("sha256", apiKey).update(transactionId).digest("hex").slice(0, 16)}.1`,
            events: [
              {
                name: "purchase",
                params: {
                  transaction_id: transactionId,
                  value: orderTotal,
                  currency: "USD",
                  city: orderCity,
                  class_name: String(primaryProduct.name || order.title || "Gift Certificate"),
                  class_id: String(primaryProduct.id || id),
                  booking_provider: "acuity",
                  items: (products.length > 0 ? products : [primaryProduct]).map(
                    (p: any) => ({
                      item_id: String(p.id || id),
                      item_name: String(p.name || order.title || "Gift Certificate"),
                      item_category: "gift_card",
                      price:
                        Number(p.quantity) > 0
                          ? Number(p.total) / Number(p.quantity)
                          : orderTotal,
                      quantity: Number(p.quantity) || 1,
                    }),
                  ),
                },
              },
            ],
          }),
        },
      );
      await db.execute(
        sql`update analytics_purchases set status=${result.ok ? "sent" : "review"},updated_at=now() where transaction_id=${transactionId}`,
      );
      return new Response(
        result.ok
          ? "Accepted by GA transport; reporting requires GA validation"
          : "Delivery requires review",
        { status: result.ok ? 200 : 502 },
      );
    }

    const response = await fetch(
      `https://acuityscheduling.com/api/v1/appointments/${id}`,
      {
        headers: {
          Authorization:
            "Basic " + Buffer.from(`${user}:${apiKey}`).toString("base64"),
        },
        signal: AbortSignal.timeout(10000),
      },
    );
    if (!response.ok)
      return new Response("Booking verification unavailable", { status: 502 });
    const appointment = await response.json();
    // Only fully paid, non-cancelled appointments; no inferred or quoted revenue.
    if (appointment.canceled || appointment.paid !== "yes")
      return new Response("Not a completed payment", { status: 202 });
    const amount = Number(appointment.amountPaid);
    if (!Number.isFinite(amount) || amount <= 0)
      return new Response("Verified payment amount unavailable", {
        status: 202,
      });
    const typeId = Number(appointment.appointmentTypeID);
    const calendarId = Number(appointment.calendarID);
    const saved = ACTIVITY_MANIFEST.find(a => a.appointmentTypeId === typeId);
    let activity: { appointmentTypeId: number; title: string; city: string } | undefined;
    if (saved && saved.city !== "unknown" &&
        (saved.calendarIds.includes(calendarId) || (saved.calendarIds.length === 0 &&
          (saved.city === "online" || STUDIO_BOOKING_CALENDARS[saved.city] === calendarId)))) {
      activity = saved;
    } else {
      // The static list predates new classes and the Eugene calendar move.
      // Only a current public class on the exact studio calendar may fill a gap.
      const city = calendarId === STUDIO_BOOKING_CALENDARS.chicago ? "chicago"
        : calendarId === STUDIO_BOOKING_CALENDARS.eugene ? "eugene" : null;
      if (city && Number.isSafeInteger(typeId) && typeId > 0 && (!saved || saved.city === city)) {
        const catalog = await getCatalog({ fresh: true, timeoutMs: 4500 });
        const matches = catalog.filter(c => c.id === String(typeId) && c.location === city &&
          !c.isPrivateSession && c.calendarIds?.includes(calendarId));
        if (matches.length === 1 && matches[0].title && !/[@\r\n]/.test(matches[0].title)) {
          activity = { appointmentTypeId: typeId, city, title: saved?.title || matches[0].title.slice(0, 100) };
        }
      }
    }
    if (!activity) return new Response("Class mapping requires review", { status: 422 });
    const transactionId = `acuity:${id}`;
    // A later booking edit is not a new sale. Verify the payment transactions
    // and retain the provider payment time for GA4's 72-hour delivery window.
    const paymentResponse = await fetch(
      `https://acuityscheduling.com/api/v1/appointments/${id}/payments`,
      {
        headers: {
          Authorization:
            "Basic " + Buffer.from(`${user}:${apiKey}`).toString("base64"),
        },
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!paymentResponse.ok)
      return new Response("Payment verification unavailable", { status: 502 });
    const paidAt = verifiedPaymentTime(await paymentResponse.json(), amount);
    const nowSeconds = Math.floor(Date.now() / 1000);
    if (paidAt === null || paidAt > nowSeconds)
      return new Response("Verified payment time unavailable", { status: 202 });
    const rawReference = appointmentReference(appointment, env("ACUITY_GA4_REFERENCE_FIELD_ID"));
    const bookingReference = await resolveBookingReference(
      rawReference, apiKey, nowSeconds, id => privacyStore.read(id),
    );
    // No platform may link a payment to a later visit. Do not fall back to
    // legacy marketing fields if a supplied reference fails validation.
    const eligible = bookingReference && paidAt >= bookingReference.issuedAt - 60 ? bookingReference : null;
    const match = rawReference == null ? acuityMetaMatch(appointment, env)
      : env("META_ACUITY_REFERENCE_DEDUP_VERIFIED") === "true" ? eligible?.meta : undefined;
    let metaResult = metaEnabled ? "no_match" : "disabled";
    if (metaEnabled && match?.client_user_agent && nowSeconds - paidAt <= 7 * 86400) {
      try {
        metaResult = await sendMetaConversion(
          {
            name: "Purchase",
            eventId: `purchase:${transactionId}`,
            eventTime: paidAt,
            sourceUrl: "https://colorcocktailfactory.com/",
            match,
            data: {
              content_name: activity.title,
              content_ids: [String(activity.appointmentTypeId)],
              content_type: "product",
              content_category: classCategory(activity.title),
              value: amount,
              currency: "USD",
              num_items: 1,
              city: activity.city,
              booking_provider: "acuity",
              appointment_type_id: String(activity.appointmentTypeId),
            },
          },
          capiDependencies(env),
        );
      } catch {
        metaResult = "review";
      }
    }
    if (metaResult === "review" || metaResult === "invalid") {
      console.warn("[Meta CAPI] Verified booking requires reporting review", {
        transaction_id: transactionId,
        status: metaResult,
      });
    }
    if (!gaEnabled)
      return new Response(`Meta delivery: ${metaResult}`, {
        status: metaResult === "review" ? 502 : 200,
      });
    if (nowSeconds - paidAt > 72 * 60 * 60)
      return new Response("Historical payment; not a new purchase", { status: 202 });
    const matchedReference = eligible?.clientId ? eligible : null;
    const session = purchaseReferenceParams(matchedReference, paidAt, nowSeconds);
    const attribution = session.session_id ? "session" : matchedReference ? "client_only"
      : !rawReference ? "missing" : !bookingReference ? "unavailable" : !eligible ? "later_reference" : "marketing_only";
    const db = getDb();
    // Atomic insert prevents concurrent deliveries. Ambiguous sends are held for
    // operator reconciliation, never automatically replayed into double revenue.
    const claimed: any = await db.execute(
      sql`insert into analytics_purchases(transaction_id,status) values(${transactionId},'sending') on conflict do nothing returning transaction_id`,
    );
    if (!(claimed.rows ?? claimed).length)
      return new Response("Already recorded or awaiting reconciliation", {
        status: 200,
      });
    const result = await fetch(
      `https://www.google-analytics.com/mp/collect?measurement_id=${encodeURIComponent(measurement!)}&api_secret=${encodeURIComponent(secret!)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(10000),
        body: JSON.stringify({
          client_id: matchedReference?.clientId ?? `${createHmac("sha256", apiKey).update(transactionId).digest("hex").slice(0, 16)}.1`,
          timestamp_micros: paidAt * 1_000_000,
          consent: {
            ad_user_data: matchedReference?.marketing ? "GRANTED" : "DENIED",
            ad_personalization: matchedReference?.marketing ? "GRANTED" : "DENIED",
          },
          events: [
            {
              name: "purchase",
              params: {
                ...session,
                booking_match: attribution,
                transaction_id: transactionId,
                value: amount,
                currency: "USD",
                city: activity.city,
                class_name: activity.title,
                class_id: String(activity.appointmentTypeId),
                appointment_type_id: String(activity.appointmentTypeId),
                booking_provider: "acuity",
                items: [
                  {
                    item_id: String(activity.appointmentTypeId),
                    item_name: activity.title,
                    item_category: "workshop",
                    price: amount,
                    quantity: 1,
                  },
                ],
              },
            },
          ],
        }),
      },
    );
    await db.execute(
      sql`update analytics_purchases set status=${result.ok ? "sent" : "review"},updated_at=now() where transaction_id=${transactionId}`,
    );
    // One bounded, non-identifying diagnostic per claimed appointment. No token,
    // cookie, customer, transaction ID, price or URL is included.
    console.info(`[CCF checkout] match=${attribution} meta=${metaResult} ga=${result.ok ? "accepted" : "review"}`);
    return new Response(
      result.ok
        ? "Accepted by GA transport; reporting requires GA validation"
        : "Delivery requires review",
      { status: result.ok ? 200 : 502 },
    );
  } catch {
    return new Response(
      "Verification or delivery unavailable; inspect ledger before retry",
      { status: 502 },
    );
  }
}

