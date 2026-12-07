import assert from "node:assert/strict";
import { captureGiftAdIntent } from "../lib/giftAdIntent.server";
import { giftEmailKey } from "../lib/giftOrderIdentity.server";

async function main() {
  const origin = "https://gift-test.example";
  const preferenceId = "a".repeat(64);
  const secret = "a dedicated test key for local gift matching";
  const email = " Buyer@Example.com ";
  const gclid = "EAIaIQobChMIiNpPqk-YEQAB";
  const saved: string[][] = [];
  const store = {
    allowRequest: async (_req: Request) => true,
    allowsMarketing: async (id: string) => id === preferenceId,
    save: async (...fields: string[]) => { saved.push(fields); },
  };
  function request(data: Record<string, unknown> = { email, gclid }, headers: Record<string, string> = {}) {
    return new Request(origin + "/api/gift-ad-intent", {
      method: "POST",
      headers: { "content-type": "application/json", origin, cookie: "ccf_privacy=" + preferenceId, ...headers },
      body: JSON.stringify(data),
    });
  }
  const good = await captureGiftAdIntent(request(), secret, store);
  assert.equal(good.status, 204);
  assert.equal(await good.text(), "");
  assert.deepEqual(saved, [[preferenceId, giftEmailKey("buyer@example.com", secret), gclid]]);
  assert.doesNotMatch(JSON.stringify(saved), /@/);

  for (const [req, expectedStatus] of [
    [request({}, { origin: "" }), 403],
    [request({}, { origin: "https://another.example" }), 403],
    [request({}, { "sec-fetch-site": "cross-site" }), 403],
    [request({}, { "sec-gpc": "1" }), 204],
    [request({}, { dnt: "1" }), 204],
    [request({ email, gclid, marketing: true }, { cookie: "" }), 204],
    [request({ email, gclid }, { "content-type": "text/plain" }), 415],
    [request({ email, gclid: "{gclid}" }), 400],
    [request({ email, wbraid: gclid }), 400],
    [request({ email: "x".repeat(255), gclid }), 400],
    [request({ email: "invalid", gclid }), 400],
  ] as const) assert.equal((await captureGiftAdIntent(req, secret, store)).status, expectedStatus);

  assert.equal((await captureGiftAdIntent(request(), undefined, store)).status, 503);
  assert.equal((await captureGiftAdIntent(request({ email, gclid, marketing: true }), secret, { ...store, allowsMarketing: async () => false })).status, 204);
  assert.equal((await captureGiftAdIntent(request(), secret, { ...store, allowRequest: async () => false })).status, 429);
  const unavailable = await captureGiftAdIntent(request(), secret, { ...store, save: async () => { throw new Error("storage unavailable"); } });
  assert.equal(unavailable.status, 503);
  assert.equal(await unavailable.text(), "");
  assert.equal(saved.length, 1);
  const forwarded = request({ email, gclid }, {
    host: "preview.example", origin: "https://preview.example", "sec-fetch-site": "same-origin",
  });
  assert.equal((await captureGiftAdIntent(forwarded, secret, store)).status, 204);
  assert.equal(saved.length, 2);
  const differentHost = request({ email, gclid }, {
    host: "preview.example", origin: "https://sibling.example", "sec-fetch-site": "same-site",
  });
  assert.equal((await captureGiftAdIntent(differentHost, secret, store)).status, 403);
  console.log("Gift intent origin, consent, privacy, validation and failure cases passed.");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
