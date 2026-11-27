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
  for (const index of [0, Math.floor(count / 2), count - 1]) {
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

(async () => {
  const browser = await engine.launch();
  try {
    for (const options of [{ viewport: { width: 1470, height: 867 } }, devices["iPhone 13"]]) {
      const page = await browser.newPage(options);
      try {
        const errors = [];
        page.on("pageerror", error => errors.push(error.message));
        await page.goto(new URL("/events?city=Chicago", base).href, { waitUntil: "domcontentloaded" });
        // The page header gets this class after the client has mounted.
        await page.locator("main .motion-reveal-active").first().waitFor({ state: "attached" });
        const count = await checkEvents(page, "Timeline");
        assert.equal(await checkEvents(page, "Grid"), count);
        assert.equal(await checkEvents(page, "Timeline"), count);
        assert.deepEqual(errors, []);
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
