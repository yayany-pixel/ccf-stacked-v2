import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import type { Context } from "@netlify/functions";
import giftAdImport, { serveGiftAdImport } from "../netlify/functions/gift-ad-import.mjs";

const url = "https://example.invalid/google-ads/gift-card-purchases.csv";
const testPassword = "feed-test-only";
const hash = createHash("sha256").update(testPassword).digest("hex");
const auth = (credential: string) => ({ Authorization: "Basic " + Buffer.from(credential).toString("base64") });
const headers = auth("google-ads:" + testPassword);
const csvHeader = "Google Click ID,Conversion Name,Conversion Time,Conversion Value,Conversion Currency,Order ID\r\n";

async function run() {
  const preview = { deploy: { context: "deploy-preview" } } as Context;
  assert.equal((await giftAdImport(new Request(url, { headers }), preview)).status, 404);
  let queried = false;
  const emptyRows = async () => { queried = true; return []; };
  for (const [credential, expectedHash, status] of [
    ["google-ads:wrong", hash, 401], ["different-user:" + testPassword, hash, 401],
    ["google-ads:" + testPassword, "misconfigured", 503], ["google-ads:" + testPassword, undefined, 503],
  ] as const) {
    const response = await serveGiftAdImport(new Request(url, { headers: auth(credential) }), expectedHash, emptyRows);
    assert.equal(response.status, status);
    assert.equal(await response.text(), "");
    assert.match(response.headers.get("Cache-Control") ?? "", /no-store/);
  }
  const reader = "data-manager-local-fixture";
  const readerHash = createHash("sha256").update(reader).digest("hex");
  for (const [credential, method, expected] of [
    ["google-ads-gifts:" + reader, "HEAD", 200],
    ["google-ads-gifts:" + reader, "POST", 405],
    ["google-ads-gifts:" + testPassword, "GET", 401],
    ["google-ads:" + reader, "GET", 401],
    ["google-ads:" + testPassword, "HEAD", 200],
  ] as const) {
    const res = await serveGiftAdImport(new Request(url, { headers: auth(credential), method }), hash, emptyRows, readerHash);
    assert.equal(res.status, expected);
    assert.equal(queried, false);
  }
  const dedicatedRequest = new Request(url, { headers: auth("google-ads-gifts:" + reader) });
  assert.equal((await serveGiftAdImport(dedicatedRequest, hash, emptyRows)).status, 401);
  const dataManagerHeader = csvHeader.trimEnd() + ",Record Type\r\n";
  const noMatches = await serveGiftAdImport(dedicatedRequest, undefined, async () => [], readerHash);
  assert.equal(await noMatches.text(), dataManagerHeader + ",,,,,,schema_only\r\n");
  const confirmed = await serveGiftAdImport(dedicatedRequest, hash, async () => [{
    order_id: "123", gclid: "test-click-id-only", purchased_at: "2026-11-01T01:01:02-05:00", amount_cents: 5075,
  }], readerHash);
  assert.equal(await confirmed.text(), dataManagerHeader +
    "test-click-id-only,Paid gift card purchase (Acuity),2026-11-01 06:01:02+0000,50.75,USD,acuity:order:123,purchase\r\n");
  const unauthorized = await serveGiftAdImport(new Request(url), hash, emptyRows);
  assert.equal(unauthorized.status, 401);
  assert.match(unauthorized.headers.get("WWW-Authenticate") ?? "", /^Basic /);
  const forbidden = await serveGiftAdImport(new Request(url.replace("https:", "http:"), { headers }), hash, emptyRows);
  assert.equal(forbidden.status, 403);
  const wrongMethod = await serveGiftAdImport(new Request(url, { method: "POST", headers }), hash, emptyRows);
  assert.equal(wrongMethod.status, 405);
  const probe = await serveGiftAdImport(new Request(url, { method: "HEAD", headers }), hash, emptyRows);
  assert.equal(probe.status, 200);
  assert.equal(await probe.text(), "");
  assert.equal(queried, false);

  const request = new Request(url, { headers });
  const empty = await serveGiftAdImport(request, hash, emptyRows);
  assert.equal(empty.status, 200);
  assert.equal(await empty.text(), csvHeader);
  assert.equal(queried, true);

  const purchase = await serveGiftAdImport(request, hash, async () => [{
    order_id: "123", gclid: "test-click-id-only", purchased_at: "2026-11-01T01:01:02-05:00", amount_cents: 5075,
  }]);
  assert.equal(purchase.status, 200);
  assert.match(purchase.headers.get("Content-Type") ?? "", /^text\/csv/);
  assert.equal(await purchase.text(), csvHeader +
    "test-click-id-only,Paid gift card purchase (Acuity),2026-11-01 06:01:02+0000,50.75,USD,acuity:order:123\r\n");
  const unavailable = await serveGiftAdImport(request, hash, async () => { throw new Error("database unavailable"); });
  assert.equal(unavailable.status, 503);
  assert.equal(await unavailable.text(), "");
}

run().catch(error => { console.error(error); process.exitCode = 1; });
