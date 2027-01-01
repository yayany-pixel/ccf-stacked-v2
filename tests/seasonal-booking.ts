import assert from "node:assert/strict";
import { chromium } from "playwright";
import { GET as valentines } from "../app/valentines-night/specials/route";
import { occasionPage } from "../lib/occasions/poster";

const origin = "https://colorcocktailfactory.com";
const reference = "ccf1." + "A".repeat(100);
const settings = {
  NEXT_PUBLIC_GA_ID_1: "G-EXAMPLE",
  NEXT_PUBLIC_GOOGLE_ADS_ID: "AW-123",
  NEXT_PUBLIC_META_PIXEL_ID: "123",
  NEXT_PUBLIC_OPENAI_PIXEL_ID: "test",
};
const posters = [
  { path: "/valentines-night/specials", html: valentines, count: 9, id: "101837943", date: "Feb 14", time: "5:00 PM" },
  { path: "/special-occasions/galentines", html: () => occasionPage("galentines"), count: 6, id: "101840782", date: "February 13", time: "11 AM" },
];

async function run() {
  const { buildSeasonal } = await import("../scripts/build-seasonal.mjs");
  const browser = await chromium.launch({ channel: process.env.CCF_BROWSER_CHANNEL });
  try {
    for (const preview of [false, true]) {
      const bundle = await buildSeasonal({ ...settings, CONTEXT: preview ? "deploy-preview" : "production" }, false);
      for (const poster of posters) {
        const html = await poster.html().text();
        const page = await browser.newPage({ viewport: { width: 390, height: 850 }, serviceWorkers: "block" });
        const requests: string[] = [];
        const errors: string[] = [];
        page.on("pageerror", error => errors.push(error.message));
        page.setDefaultTimeout(5000);
        // No network traffic leaves the browser. The consent store, reference and tags are fakes.
        await page.route("**/*", route => {
          const request = route.request();
          const url = new URL(request.url());
          if (url.origin !== origin) {
            requests.push(url.hostname);
            return route.fulfill({ contentType: "application/javascript", body: "" });
          }
          if (url.pathname === poster.path) return route.fulfill({ contentType: "text/html", body: html });
          if (request.method() === "POST" && request.headers().origin !== origin) errors.push("Missing same-origin POST for " + url.pathname);
          if (url.pathname === "/api/privacy") return route.fulfill({ json: {
            preferences: request.method() === "POST" ? request.postDataJSON() : preview ? { analytics: true, marketing: true } : null,
          } });
          if (url.pathname === "/.netlify/functions/booking-reference") {
            requests.push("reference");
            const payload = request.postDataJSON();
            if (payload.clientId !== "1234.5678" || payload.openai?.oppref !== (payload.marketing ? "AI_example" : undefined))
              errors.push("Unexpected booking attribution for the saved consent");
            return route.fulfill({ json: { reference, fieldId: "456", refreshAt: Date.now() + 600000 } });
          }
          const file = bundle.outputFiles!.find(file => file.path.endsWith(url.pathname));
          if (file) return route.fulfill({ contentType: url.pathname.endsWith(".js") ? "application/javascript" : "text/css", body: file.text });
          if (/^\/(valentine-2027|occasions)\/[\w-]+\.(js|css)$/.test(url.pathname)) return route.fulfill({ path: "public" + url.pathname });
          return route.abort();
        });
        await page.addInitScript(`
          window.eventsSeen = [];
          window.gtag = (command, event, values, cb) => {
            if (command === "get") cb(values === "client_id" ? "1234.5678" : "1798920000");
            if (command === "event") window.eventsSeen.push([event, values]);
          };
          window.fbq = (command, event) => { if (command === "track") window.eventsSeen.push([event]); };
          document.addEventListener("click", ev => { if (ev.target.closest("a.join")) ev.preventDefault(); });
        `);
        await page.goto(origin + poster.path + "?gclid=G_example&oppref=AI_example");
        const cards = page.locator("#board a.join");
        const original = [...html.matchAll(/href="(https:\/\/colorcocktailfactory\.as\.me\/\?appointmentType=\d+)"/g)].map(match => match[1]);
        const urls = () => cards.evaluateAll(links => links.map(link => (link as HTMLAnchorElement).href));
        assert.equal(original.length, poster.count);
        assert.equal(new URL(original[0]).searchParams.get("appointmentType"), poster.id);
        if (preview) {
          await page.waitForFunction(() => window.ccfPrivacyPreferences?.marketing);
        } else {
          await page.getByRole("button", { name: "Reject optional" }).click();
          await page.locator("#privacy-banner-title").waitFor({ state: "detached" });
        }
        assert.deepEqual(await urls(), original);
        assert.equal(requests.length, 0);
        if (!preview) {
          await page.locator("#poster-booking button").click();
          await page.locator("dialog input[type=checkbox]").first().check();
          await page.getByRole("button", { name: "Save choices" }).click();
          await page.locator("#board a.join[href*='ccf1.']").first().waitFor();
          assert.ok((await urls()).every(value => !value.includes("gclid")));
          assert.ok(!requests.includes("connect.facebook.net") && !requests.includes("bzrcdn.openai.com"));
          await page.locator("#poster-booking button").click();
          await page.locator("dialog input[type=checkbox]").last().check();
          await page.getByRole("button", { name: "Save choices" }).click();
          await page.locator("#board a.join[href*='G_example']").first().waitFor();
          const decorated = await urls();
          decorated.forEach((value, index) => {
            const url = new URL(value);
            assert.equal(url.searchParams.get("field:456"), reference);
            assert.equal(url.searchParams.get("gclid"), "G_example");
            url.searchParams.delete("field:456");
            url.searchParams.delete("gclid");
            assert.equal(url.href, original[index]);
          });
          const title = await cards.first().getAttribute("data-class-name");
          assert.equal(title, await page.locator("#board .details").first().textContent());
          await cards.first().click();
          await page.locator("#board .details").first().click();
          const modal = page.locator("#modal[open]");
          assert.equal(await modal.locator("a.join").getAttribute("href"), decorated[0]);
          assert.ok((await modal.innerText()).includes(poster.date));
          assert.ok((await modal.innerText()).includes(poster.time));
          await modal.locator("a.join").click();
          const events: [string, Record<string, string>][] = await page.evaluate("window.eventsSeen");
          const checkouts = events.filter(([name]) => name === "begin_checkout");
          assert.equal(checkouts.length, 2);
          for (const [,data] of checkouts) {
            assert.equal(data.appointment_type_id, poster.id);
            assert.equal(data.city, "chicago");
            assert.equal(data.class_name, title);
            assert.equal(data.link_url, original[0]);
          }
          assert.equal(events.filter(([name]) => name === "InitiateCheckout").length, 2);
          assert.ok(!events.some(([name]) => name.toLowerCase() === "purchase"));
          await modal.locator(".close").click();
          if (poster.count === 9) await page.locator("button[data-type=Painting]").click();
          await page.locator("#poster-booking button").click();
          await page.getByRole("button", { name: "Reject optional" }).click();
          await page.locator("#board a.join[href*='ccf1.']").first().waitFor({ state: "detached" });
          if (poster.count === 9) await page.locator("button[data-type=All]").click();
          assert.deepEqual(await urls(), original);
          await cards.first().click();
          const afterRevoke: [string][] = await page.evaluate("window.eventsSeen");
          assert.equal(afterRevoke.filter(([name]) => name === "begin_checkout" || name === "InitiateCheckout").length, 4);
        }
        assert.deepEqual(errors, []);
        await page.close();
      }
    }
    assert.doesNotMatch(await occasionPage("halloween").text(), /appointmentType=/);
    console.log("Seasonal booking consent, card and modal links, checkout attribution and preview isolation passed.");
  } finally {
    await browser.close();
  }
}
void run();
