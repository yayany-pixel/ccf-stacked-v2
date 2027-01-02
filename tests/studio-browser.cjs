// What a guest can do on the redesigned pages, in a real browser against a running site.
//   npm run build && npm start, then: CCF_BASE_URL=http://localhost:3000 npm run test:studio:browser
// CCF_BROWSER=webkit runs the same checks in Safari's engine. Nothing is booked or submitted.
const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");

const base = (process.env.CCF_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const engine = process.env.CCF_BROWSER === "webkit" ? webkit : chromium;
const phone = { viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, timezoneId: "America/Chicago" };
const TIME = /^https:\/\/colorcocktailfactory\.as\.me\/.*appointment\/\d+\/calendar\/\d+\/datetime\//;

(async () => {
  const browser = await engine.launch({ executablePath: process.env.CCF_CHROME, args: engine === chromium ? ["--no-sandbox"] : [] });
  const errors = [];
  const check = async (name, options, run) => {
    const context = await browser.newContext(options), page = await context.newPage();
    page.on("pageerror", error => errors.push(`${name}: ${error.message}`));
    const answered = name === "first visit" ? null : { analytics: false, marketing: false };
    await page.route("**/api/privacy", route => route.fulfill({ json: { preferences: answered } }));
    try { await run(page); console.log("ok  " + name); } finally { await context.close(); }
  };
  const inView = (page, selector) => page.$$eval(selector, list => list.map(item => ({ href: item.href, bottom: item.getBoundingClientRect().bottom })));

  try {
    await check("first visit", phone, async page => {
      await page.goto(base + "/");
      const notice = page.locator("[aria-labelledby='privacy-banner-title']");
      await notice.waitFor();
      const top = (await notice.boundingBox()).y, answers = await inView(page, "[data-click-section=answers] a[href*='as.me']");
      assert.equal(answers.length, 3, "three best sellers");
      for (const { href, bottom } of answers) { assert.match(href, TIME); assert.ok(bottom <= top, "the cookie notice must not cover a Book button"); }
      await page.goto(base + "/activities/date-night-wheel");
      await notice.waitFor();
      const times = "section[aria-labelledby=class-title] a[href*='/datetime/']";
      await page.locator(times).first().waitFor();
      const line = (await notice.boundingBox()).y;
      for (const { bottom } of await inView(page, times)) assert.ok(bottom <= line, "nor one on a class page");
    });

    await check("children's classes", phone, async page => {
      await page.goto(base + "/kids");
      const rows = page.locator("#book-now li[data-activity]");
      assert.ok(await rows.count() > 0, "what Acuity sells is on the page");
      assert.match(await rows.first().textContent(), /Ages? \d+/);
      assert.match(await rows.first().locator("a[href*='/datetime/']").first().getAttribute("href"), TIME);
      assert.equal(await page.locator("header summary[aria-label=Menu]").count(), 1, "with the site's own menu");
    });

    await check("asking and answering", { ...phone, permissions: engine === chromium ? ["clipboard-read", "clipboard-write"] : [] }, async page => {
      // A phone whose share sheet can be closed without sending anything.
      await page.addInitScript(() => { window.shared = []; window.share = "close"; navigator.share = async data => { if (window.share === "close") throw Object.assign(new Error("closed"), { name: "AbortError" }); window.shared.push(data); }; });
      await page.goto(base + "/activities/date-night-wheel");
      const ask = page.locator("[data-click-id=ask-someone]").first(), label = (await ask.textContent()).trim();
      assert.match(label, /^Ask your person: .+ at \d/);
      await ask.click();
      assert.equal(await page.getByText("When they say yes").count(), 0, "nothing sent, nothing promised");
      await page.evaluate(() => { window.share = "send"; });
      await ask.click();
      await page.getByText("When they say yes").waitFor();
      const { text, url } = (await page.evaluate(() => window.shared))[0];
      assert.ok(text.toLowerCase().includes(label.split(": ")[1].toLowerCase()), "the message names the time on the button");

      await page.goto(base + new URL(url).pathname);
      const title = page.locator("main h1"), yes = page.locator("[data-click-id=say-yes]");
      assert.match(await title.textContent(), /They’re booking\. Just say yes\./);
      await yes.click();
      assert.match(await title.textContent(), /Just say yes\./, "closing the share sheet is not an answer");
      await page.evaluate(() => { window.share = "send"; });
      await yes.click();
      await page.waitForFunction(() => /That’s two/.test(document.querySelector("main h1").textContent));
      await page.goto(base + "/");
      await page.getByText("Did they say yes?").waitFor();
    });

    await check("without JavaScript", { ...phone, javaScriptEnabled: false }, async page => {
      await page.goto(base + "/");
      assert.ok(await page.locator("#classes li[data-activity] a[href*='/datetime/']").count() >= 6, "the list still books");
      await page.goto(base + "/activities/date-night-wheel");
      assert.match(await page.locator("#class-title + p").textContent(), /\$\d+ for two/);
    });

    await check("class page", phone, async page => {
      await page.goto(base + "/activities/date-night-wheel");
      const first = page.locator("section[aria-labelledby=class-title] a[href*='/datetime/']").first();
      await first.waitFor();
      assert.match(await first.getAttribute("href"), TIME);
      assert.ok((await first.boundingBox()).y < 664, "a time to book on the first screen");
    });

    await check("from the list to a class", phone, async page => {
      // This phone once looked at Eugene. A Chicago class still opens in Chicago, from the top.
      await page.addInitScript(() => localStorage.setItem("ccf-city", "eugene"));
      await page.goto(base + "/");
      const title = page.locator("#classes h3 a", { hasText: "Date Night Pottery" }).first();
      await title.scrollIntoViewIfNeeded();
      await title.tap();
      await page.waitForURL(/\/activities\/date-night-wheel\?city=chicago/);
      await page.locator("#class-title").waitFor();
      await page.waitForTimeout(600);
      assert.ok(await page.evaluate(() => scrollY) < 80, "the class opens at its top");
      assert.match(await page.locator("#class-title + p").textContent(), /\$55 for two/);
      assert.match(await page.locator("header summary").first().textContent(), /Chicago/);
      await page.goto(base + "/activities/date-night-wheel?city=eugene");
      await page.waitForFunction(() => /Eugene/.test(document.querySelector("header summary").textContent));
    });

    await check("a fast clock and a quiet Acuity", phone, async page => {
      await page.clock.install({ time: new Date(Date.now() + 12 * 60_000) });
      await page.goto(base + "/");
      await page.clock.runFor(200_000);
      assert.equal(await page.locator("[data-click-section=answers] a[href*='/datetime/']").count(), 3, "prices do not depend on the phone's clock");
      await page.route("**/api/schedule/**", route => route.fulfill({ status: 503, body: "" }));
      await page.clock.runFor(15 * 60_000);
      await page.getByText("We could not refresh the schedule just now").waitFor();
    });

    await check("searching ahead and typing a date", { viewport: { width: 1280, height: 800 }, timezoneId: "America/Chicago" }, async page => {
      await page.goto(base + "/");
      await page.locator("[data-click-id=more-filters]").click();
      await page.locator("#class-search").fill("easter");
      assert.ok(await page.locator("#further-title + ul a").count() > 0, "classes beyond the schedule can be found");
      await page.locator("#class-search").fill("");
      const field = page.locator("#workshops input[type=date]");
      await field.focus();
      const date = new Date(Date.now() + 30 * 86_400_000), iso = date.toISOString().slice(0, 10);
      await page.keyboard.type(iso.slice(5, 7) + iso.slice(8, 10) + iso.slice(0, 4), { delay: 20 });
      assert.equal(await field.inputValue(), iso, "a typed date stays");
      const more = page.locator("#classes [data-click-id=more-times]").first();
      await page.locator("[aria-label='Choose a day'] button").first().click();
      await more.focus();
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => document.activeElement !== document.body && document.activeElement.closest("li[data-activity]"));
    });

    await check("every filter answers", phone, async page => {
      await page.goto(base + "/");
      const crafts = page.locator("[aria-label='Choose a craft'] button"), status = page.locator("#workshops [role=status]");
      for (let index = 0; index < await crafts.count(); index++) {
        await crafts.nth(index).click();
        assert.match(await status.textContent(), /^\d+ class/);
        assert.ok(await page.locator("#classes li, #classes p").count() > 0, "a list, or a sentence that says why not");
      }
      const shift = await page.evaluate(() => new Promise(done => { let sum = 0; new PerformanceObserver(list => { for (const entry of list.getEntries()) if (!entry.hadRecentInput) sum += entry.value; }).observe({ type: "layout-shift", buffered: true }); setTimeout(() => done(sum), 300); })).catch(() => 0);
      assert.ok(shift < 0.01, `layout shift ${shift}`);
    });

    await check("clay by keyboard", { viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" }, async page => {
      await page.goto(base + "/");
      const clay = page.locator("#clay"), voice = clay.locator("[role=status]").first();
      await clay.scrollIntoViewIfNeeded();
      await page.locator("[data-click-id=shape-plate]").focus();
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => /plate/.test(document.querySelector("#clay [role=status]").textContent));
      await clay.locator("[data-side='1']").focus();
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => /make/.test(document.querySelector("#clay [role=status]").textContent));
      assert.match(await voice.textContent(), /make/);
    });

    await check("all classes", phone, async page => {
      await page.goto(base + "/activities");
      const links = await page.$$eval("main a[data-activity]", list => list.map(link => link.pathname));
      assert.ok(links.length >= 40 && new Set(links).size === links.length, "each class once");
      assert.equal(await page.locator("#after-dark[open]").count(), 0, "adults-only classes stay folded");
    });

    await check("events", phone, async page => {
      await page.goto(base + "/events?city=Chicago");
      const times = page.locator("main li > time"), starts = () => times.evaluateAll(list => list.map(time => Date.parse(time.dateTime)));
      assert.equal(await times.count(), 48);
      const more = page.waitForResponse(response => new URL(response.url()).pathname === "/api/events/more" && response.ok());
      await times.last().scrollIntoViewIfNeeded();
      await page.evaluate(() => scrollBy(0, 400));
      await more;
      await page.waitForFunction(() => document.querySelectorAll("main li > time").length === 96);
      const order = await starts();
      assert.deepEqual(order, [...order].sort((a, b) => a - b), "in the order they happen");
      await page.getByRole("button", { name: "Handbuilding", exact: true }).click();
      await page.waitForURL(/category=Handbuilding/);
    });

    await check("nothing wider than the screen", phone, async page => {
      for (const path of ["/", "/eugene", "/activities", "/activities/turkish-lamp", "/events", "/events/chicago/date-night", "/private-events", "/gift-cards", "/kids", "/online-terrarium-workshop", "/blog"]) {
        await page.goto(base + path, { waitUntil: "domcontentloaded" });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path);
      }
    });

    await check("class names stay clear of their buttons", { viewport: { width: 390, height: 800 } }, async page => {
      for (const path of ["/", "/eugene"]) for (const width of [320, 360, 390, 768, 1000, 1180, 1280, 1440, 1920, 2560]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(base + path, { waitUntil: "load" });
        const gaps = await page.locator("[data-click-section=answers] > li").evaluateAll(rows => rows.map(row => { const words = document.createRange(); words.selectNodeContents(row.querySelector("h2")); return Math.round(row.querySelector("a").getBoundingClientRect().left - words.getBoundingClientRect().right); }));
        assert.ok(gaps.length && gaps.every(gap => gap >= 4), `${path} at ${width}: ${gaps}`);
      }
    });

    await check("old addresses", phone, async page => {
      for (const [from, to] of [["/?city=eugene&gclid=abc", "/eugene?gclid=abc"], ["/?occasion=date-night", "/?occasion=date-night"], ["/wheel-throwing", "/activities/beginner-wheel"]]) {
        const response = await page.goto(base + from);
        assert.ok(response.ok());
        assert.equal(page.url(), base + to);
      }
    });
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
