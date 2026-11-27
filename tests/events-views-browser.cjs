const assert = require("node:assert/strict");
const { chromium, webkit, devices } = require("playwright");

const base = process.env.CCF_BASE_URL || "http://localhost:3000";
const engine = process.env.CCF_BROWSER === "webkit" ? webkit : chromium;

async function checkEvents(page, view) {
  const toggle = page.getByRole("button", { name: new RegExp(view) });
  await toggle.click();
  await page.getByRole("button", { name: new RegExp(view), pressed: true }).waitFor();
  const times = page.locator("main time");
  await times.first().waitFor();
  const count = await times.count();
  for (const index of [0, Math.floor(count / 2)]) {
    const time = times.nth(index);
    await time.scrollIntoViewIfNeeded();
    // An event can occupy space yet be invisible because a parent has zero opacity.
    await page.waitForFunction(el => {
      for (let node = el; node; node = node.parentElement) {
        if (Number(getComputedStyle(node).opacity) < 0.99) return false;
      }
      return true;
    }, await time.elementHandle(), { timeout: 4000 });
  }
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  return count;
}

async function sessionLinks(page) {
  return page.getByRole("link", { name: "Details", exact: true }).evaluateAll(links => links.map(link => link.pathname));
}

async function checkNextBatch(page, jumpToFooter) {
  const initial = await sessionLinks(page);
  const response = page.waitForResponse(r => new URL(r.url()).pathname === "/api/events/more" && r.ok());
  if (jumpToFooter) {
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  } else {
    await page.getByRole("button", { name: "Load more events" }).scrollIntoViewIfNeeded();
  }
  const batch = await (await response).json();
  assert.equal(batch.events.length, 48);
  assert.ok(batch.events.every(event => event.city === "Chicago"));
  await page.waitForFunction(n => document.querySelectorAll("main time").length === n, initial.length + 48);
  const links = await sessionLinks(page);
  assert.deepEqual(links.slice(0, initial.length), initial);
  assert.deepEqual(links.slice(initial.length), batch.events.map(event => "/events/" + event.slug));
  assert.equal(new Set(links).size, links.length);
  const starts = await page.locator("main time").evaluateAll(times => times.map(time => Date.parse(time.dateTime)));
  assert.deepEqual(starts, [...starts].sort((a, b) => a - b));
}

(async () => {
  const browser = await engine.launch();
  try {
    for (const options of [{ viewport: { width: 1470, height: 867 } }, devices["iPhone 13"]]) {
      const page = await browser.newPage({ ...options, reducedMotion: "reduce" });
      try {
        const errors = [];
        page.on("pageerror", error => errors.push(error.message));
        await page.goto(new URL("/events?city=Chicago", base).href, { waitUntil: "domcontentloaded" });
        // The page header gets this class after the client has mounted.
        await page.locator("main .motion-reveal-active").first().waitFor({ state: "attached" });
        const count = await checkEvents(page, "Timeline");
        assert.equal(await checkEvents(page, "Grid"), count);
        assert.equal(await checkEvents(page, "Timeline"), count);
        assert.equal(count, 48);
        await checkNextBatch(page, true);
        assert.equal(await checkEvents(page, "Grid"), 96);
        await checkNextBatch(page, false);
        assert.equal(await checkEvents(page, "Timeline"), 144);
        await page.getByRole("button", { name: "Handbuilding", exact: true }).click();
        await page.waitForURL(/category=Handbuilding/);
        await page.waitForFunction(() => document.querySelectorAll("main time").length === 48);
        assert.deepEqual(errors, []);
        console.log(`Verified ${options.viewport.width}px: 48 → 96 → 144 ordered, distinct sessions, then 48 after filtering.`);
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
