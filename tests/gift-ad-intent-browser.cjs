const assert = require("node:assert/strict");
const { chromium } = require("playwright");

async function run() {
  const base = new URL(process.env.CCF_BASE_URL || "http://127.0.0.1:3996");
  assert.ok(["localhost", "127.0.0.1"].includes(base.hostname), "Use a local storefront for this test.");
  const browser = await chromium.launch();
  const gclid = "EAIaIQobChMIiNpPqk-YEQAB";
  const buyerEmail = "gift-browser-test@example.invalid";
  async function scenario({ marketing, query, enter, revoke, expectedPosts }) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    try {
      const capture = [];
      const leaked = [];
      await context.route("**/*", route => {
        const req = route.request();
        const url = new URL(req.url());
        if (url.origin === base.origin && url.pathname === "/api/gift-ad-intent") {
          capture.push(req.postDataJSON());
          return route.fulfill({ status: 503, body: "" });
        }
        if (decodeURIComponent(req.url()).includes(buyerEmail) || req.postData()?.includes(buyerEmail)) leaked.push(url.pathname);
        if (url.origin === base.origin && url.pathname === "/api/privacy") {
          return route.fulfill({ json: { preferences: { analytics: false, marketing } } });
        }
        if (url.origin !== base.origin) return route.fulfill({ status: 200, contentType: "text/html", body: "<p>Test checkout</p>" });
        return route.continue();
      });
      const page = await context.newPage();
      await page.goto(new URL("/gift-cards?amount=100" + query, base).href);
      await page.waitForFunction(m => window.ccfPrivacyPreferences?.marketing === m, marketing);
      const disclosure = page.locator("summary", { hasText: "Help us measure this Google ad" });
      if (marketing && query.includes(gclid)) {
        await disclosure.waitFor();
        if (enter) {
          await disclosure.click();
          await page.getByLabel("Your checkout email").fill(enter);
          assert.equal(capture.length, 0, "Typing alone must never send the email.");
        }
        if (revoke) {
          await page.evaluate(() => {
            window.ccfPrivacyPreferences = { analytics: false, marketing: false };
            window.dispatchEvent(new Event("ccf-privacy-consent"));
          });
          await disclosure.waitFor({ state: "detached" });
        }
      } else {
        assert.equal(await disclosure.count(), 0);
      }
      await page.getByRole("link", { name: "Buy $100 gift certificate" }).click();
      await page.waitForURL("https://app.acuityscheduling.com/catalog.php?**");
      assert.equal(new URL(page.url()).searchParams.get("id"), "2119869");
      assert.equal(capture.length, expectedPosts);
      if (expectedPosts) assert.deepEqual(capture[0], { gclid, email: buyerEmail });
      assert.deepEqual(leaked, []);
    } finally {
      await context.close();
    }
  }
  try {
    await scenario({ marketing: false, query: "&gclid=" + gclid, expectedPosts: 0 });
    await scenario({ marketing: true, query: "&utm_source=google", expectedPosts: 0 });
    await scenario({ marketing: true, query: "&gclid=" + gclid, expectedPosts: 0 });
    await scenario({ marketing: true, query: "&gclid=" + gclid, enter: "incomplete", expectedPosts: 0 });
    await scenario({ marketing: true, query: "&gclid=" + gclid, enter: buyerEmail, revoke: true, expectedPosts: 0 });
    await scenario({ marketing: true, query: "&gclid=" + gclid, enter: buyerEmail, expectedPosts: 1 });
    console.log("Gift-card checkout preserved for all six consent and optional-match cases.");
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
