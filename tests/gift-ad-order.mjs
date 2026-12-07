import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import * as orderApi from "../lib/giftOrderIdentity.server.ts";

const { giftEmailKey, paidGiftOrder, receiveGiftOrder } = orderApi.default ?? orderApi;

const now = Date.parse("2026-12-08T01:00:00Z");
const key = "fixture-signature", matchKey = "fixture-matching";
const order = {
  id: 821, status: "paid", email: "Buyer@Example.com", time: "2026-12-07 17:05:47-0600",
  title: "$100 Gift Card", total: "91.43",
};
const verify = (overrides = {}) => paidGiftOrder({ ...order, ...overrides }, "821", matchKey, now);
const env = { ACUITY_USER_ID: "fixture", ACUITY_API_KEY: key, GIFT_AD_MATCH_KEY: matchKey, ACUITY_CURRENCY: "USD" };
function signed(body = "action=order.completed&id=821", signature) {
  return new Request("https://example.com/webhook", { method: "POST", body, headers: {
    "x-acuity-signature": signature ?? createHmac("sha256", key).update(body).digest("base64"),
  } });
}
function dependencies(overrides) {
  const matches = [];
  const deps = {
    env: k => env[k], now: () => now, match: async sale => { matches.push(sale); },
    fetch: async (url, init) => {
      assert.equal(url, "https://acuityscheduling.com/api/v1/orders/821");
      assert.equal(init.headers.Authorization, "Basic " + Buffer.from("fixture:" + key).toString("base64"));
      return Response.json([order]);
    }, ...overrides,
  };
  return { deps, matches };
}

test("a paid, discounted gift certificate is valued at its actual total and contains no buyer address", () => {
  const result = verify();
  assert.equal(result.amountCents, 9143);
  assert.equal(result.purchasedAt, "2026-12-07T23:05:47.000Z");
  assert.equal(result.purchaseWindowEnd, "2026-12-07T23:05:47.999Z");
  assert.equal(result.emailKey, giftEmailKey("  buyer@example.COM ", matchKey));
  assert.notEqual(result.emailKey, giftEmailKey("buyer@example.com", "different-secret"));
  assert(!JSON.stringify(result).toLowerCase().includes("buyer@"));
  assert.equal(paidGiftOrder([order], "821", matchKey, now)?.amountCents, 9143);
});

test("only complete, unambiguous USD gift orders qualify", () => {
  for (const overrides of [
    { id: 22 }, { status: "unpaid" }, { total: "0.00" }, { total: "-1" }, { total: "1e2" },
    { total: "1.004" }, { total: "21474836.48" }, { currency: "CAD" }, { currencyCode: "EUR" },
    { email: "buyer" }, { title: undefined }, { title: "$250 Gift Card" },
    { title: "$100 Gift Card, Candle Kit" }, { title: "$75 Gift Card;" },
    { title: "$100 Gift Card", products: [{ title: "Other product" }] },
    { title: undefined, products: [{ id: 2119869 }] },
    { title: undefined, orderItems: [{ productId: 2119869, title: "$50 Gift Card" }] },
    { title: "$100 Gift Card", items: "unreadable" },
  ]) assert.equal(verify(overrides), null, JSON.stringify(overrides));
  for (const dollars of [25, 50, 75, 100, 150, 200]) assert.ok(verify({ title: "$" + dollars + " Gift Card" }));
  assert.ok(verify({ title: "$25 Gift Card; $100 Gift Card" }));
  assert.ok(verify({ title: "$25 Gift Card, $100 Gift Card" }));
  assert.ok(verify({ title: undefined, orderItems: [{ productId: 2119869 }, { title: "$25 Gift Card" }] }));
  assert.ok(verify({ title: undefined, products: [{ id: 135, name: "$200 Gift Card" }] }));
});

test("offsetless Chicago wall times, precision, and daylight transitions", () => {
  assert.equal(verify({ time: "2026-12-07 17:05" }).purchasedAt, "2026-12-07T23:05:00.000Z");
  assert.equal(verify({ time: "2026-12-07 17:05" }).purchaseWindowEnd, "2026-12-07T23:05:59.999Z");
  assert.equal(verify({ time: "2026-07-07 17:05" }).purchasedAt, "2026-07-07T22:05:00.000Z");
  assert.equal(verify({ time: "2026-07-07T17:05:10.56Z" }).purchaseWindowEnd, "2026-07-07T17:05:10.569Z");
  assert.equal(verify({ time: "2026-11-01T01:15:00-05:00" }).purchasedAt, "2026-11-01T06:15:00.000Z");
  for (const time of ["2026-11-01 01:15", "2026-03-08 02:15", "2026-02-31 13:00", "2027-01-01T00:00:00Z", "now"]) {
    assert.equal(verify({ time }), null, time);
  }
});

test("webhook authenticates the unmodified body and re-reads the order before matching", async () => {
  const { deps, matches } = dependencies();
  assert.equal((await receiveGiftOrder(signed("action=order.completed&id=821&total=12000&email=other%40example.com"), deps)).status, 204);
  assert.deepEqual(matches, [verify()]);
  const noFetch = dependencies({ fetch: async () => { throw new Error("must not fetch"); } }).deps;
  assert.equal((await receiveGiftOrder(signed(undefined, "é".repeat(44)), noFetch)).status, 401);
  assert.equal((await receiveGiftOrder(signed("action=scheduled&id=821"), noFetch)).status, 204);
  assert.equal((await receiveGiftOrder(signed("action=order.completed&id=foo"), noFetch)).status, 400);
  assert.equal((await receiveGiftOrder(signed(), { ...noFetch, env: () => undefined })).status, 500);
});

test("a verified non-gift order is skipped, provider or match failures permit webhook retry", async () => {
  const mixed = dependencies({ fetch: async () => Response.json({ ...order, title: "$100 Gift Card; Clay Tools" }) });
  assert.equal((await receiveGiftOrder(signed(), mixed.deps)).status, 204);
  assert.deepEqual(mixed.matches, []);
  const unavailable = dependencies({ fetch: async () => new Response(null, { status: 503 }) }).deps;
  assert.equal((await receiveGiftOrder(signed(), unavailable)).status, 500);
  const dbDown = dependencies({ match: async () => { throw new Error("temporary failure"); } }).deps;
  assert.equal((await receiveGiftOrder(signed(), dbDown)).status, 500);
});
