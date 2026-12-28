const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const base = process.env.CCF_BASE_URL || "http://127.0.0.1:8907";
const fixture = process.env.CCF_CALENDAR_SNAPSHOT && JSON.parse(fs.readFileSync(process.env.CCF_CALENDAR_SNAPSHOT));
const output = process.env.CCF_SCREENSHOT_DIR;
if (output) fs.mkdirSync(output, { recursive: true });

async function visit(browser, studio, width) {
  const chicago = studio === "Chicago";
  const context = await browser.newContext({ viewport: {width, height: width < 760 ? 844 : 970}, reducedMotion: "reduce" });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  let mode = "live";
  if (fixture) {
    await page.clock.install();
    await page.route("**/api/homepage", route => {
      if (mode === "down") return route.fulfill({status: 503, json: {}});
      if (mode === "partial") return route.fulfill({json: {...fixture, availabilityState: "unavailable", activities: []}});
      return route.fulfill({json: fixture});
    });
  }
  const response = await page.goto(base + (chicago ? "/" : "/eugene"), {timeout: 60000});
  assert.equal(response.status(), 200);
  const html = await response.text();
  const initial = (html.match(/data-activity="/g) || []).length;
  assert.ok(initial <= 8, "Initial markup is limited to one batch");
  const calendar = page.locator("#class-calendar");
  const links = calendar.locator('a[href*="/datetime/"]');
  await calendar.getByRole("heading", {name: studio + " class calendar"}).waitFor();
  await links.first().waitFor({timeout: 45000});
  const reject = page.getByRole("button", {name: "Reject optional", exact: true});
  if (await reject.isVisible()) await reject.click();
  assert.equal(await page.locator('[data-click-section="featured-classes"]').count(), 0);
  assert.equal(await page.locator("h1").count(), 1);
  assert.ok(await page.locator('a[href="/eugene"]').count() || !chicago);
  const hero = page.locator('[data-click-id="hero-calendar"]');
  assert.equal(await hero.getAttribute("href"), "#class-calendar");
  if (output) await page.screenshot({path: output + "/" + studio + "-" + width + ".png"});
  const alignment = await hero.evaluate(a => {
    const r = a.getBoundingClientRect(), other = a.previousElementSibling.getBoundingClientRect();
    return {alignment: Math.abs(r.top - other.top) < 8 ? "inline" : "wrapped", inside: r.left >= 0 && r.right <= innerWidth};
  });
  assert.ok(alignment.inside);
  await hero.click();
  const checkAnchor = async () => page.waitForFunction(() => {
    const top = document.querySelector("#calendar-title").getBoundingClientRect().top;
    return top >= document.querySelector(".studio-home > header").getBoundingClientRect().bottom - 1 && top < innerHeight/2;
  }, undefined, {timeout: 6000});
  await checkAnchor();
  await page.locator('summary[aria-label="Open navigation menu"]').click();
  const menu = page.getByRole("navigation", {name: "More navigation"});
  await menu.getByRole("link", {name: "View calendar"}).click();
  await menu.waitFor({state:"hidden"});
  await checkAnchor();
  const shelf = page.locator("#class-shelf");
  const cards = shelf.locator("article");
  const total = parseInt((await page.locator("#class-shelf-help").innerText()).match(/\d+/)[0]);
  assert.equal(await cards.count(), Math.min(total, 8));
  if (total > 8) {
    await shelf.evaluate(el => el.scrollTo({left:el.scrollWidth,behavior:"instant"}));
    await cards.nth(8).waitFor({state:"attached", timeout:5000});
    assert.equal(await cards.count(), Math.min(total,16));
    assert.ok(await shelf.evaluate(el => el.scrollLeft > 0));
    await shelf.focus();
    await page.keyboard.press("End");
    await page.waitForFunction(() => document.querySelector('[data-click-id="next-classes"]').disabled);
    assert.equal(await cards.count(),total);
    const keys = await cards.evaluateAll(nodes => nodes.map(n=>n.dataset.activity));
    assert.equal(new Set(keys).size, total);
    await page.keyboard.press("Home");
    await page.waitForFunction(() => document.querySelector('[data-click-id="previous-classes"]').disabled);
  }
  const when = page.getByLabel("When", {exact:true});
  const agenda = calendar.locator("#calendar-agenda-date time");
  const today = await calendar.locator('[aria-current="date"]').getAttribute("data-date");
  const tomorrow = new Date(Date.parse(today) + 86400000).toISOString().slice(0,10);
  await when.selectOption("tomorrow");
  assert.equal(await agenda.getAttribute("datetime"),tomorrow);
  const target = process.env.CCF_TARGET_DAY || (await calendar.locator('[data-date][data-has-classes]').evaluateAll((buttons,min) =>
    buttons.map(b=>b.dataset.date).find(d=>d > min),tomorrow));
  if (!target || target.slice(0,7) !== tomorrow.slice(0,7)) {
    await calendar.getByRole("button", {name:"Next month"}).click();
    assert.equal(await when.inputValue(), "any");
  }
  const date = target || await calendar.locator("[data-date][data-has-classes]").first().getAttribute("data-date");
  const button = calendar.locator('[data-date="' + date + '"]');
  assert.ok(await button.getAttribute("data-has-classes"), "grid still shows dates outside the finder window");
  const count = Number(await button.locator("small").innerText());
  await button.click();
  assert.equal(await when.inputValue(),"any");
  assert.equal(await agenda.getAttribute("datetime"), date);
  assert.equal(await calendar.getByText("No classes match these filters.").count(),0);
  assert.ok(await links.count());
  const first = new URL(await links.first().getAttribute("href"));
  assert.ok(decodeURIComponent(first.pathname).includes("/calendar/" + (chicago ? 12216179 : 14868019) + "/datetime/" + date));
  assert.equal(first.searchParams.get("timezone"),chicago ? "America/Chicago" : "America/Los_Angeles");
  assert.equal(await cards.count(),Math.min(total,8));
  const category = calendar.getByLabel("Calendar class type");
  await category.selectOption("Pottery");
  await calendar.getByLabel("Search calendar classes").fill("clay");
  await when.selectOption("tomorrow");
  await calendar.locator('[data-date="'+tomorrow+'"]').press("ArrowRight");
  assert.equal(await when.inputValue(),"any");
  assert.equal(await category.inputValue(),"Pottery");
  assert.equal(await page.locator("#class-search").inputValue(),"clay");
  await calendar.getByRole("button",{name:"Clear filters"}).click();
  if (fixture) {
    if (date.slice(0,7)!==(await agenda.getAttribute("datetime")).slice(0,7)) await calendar.getByRole("button",{name:"Next month"}).click();
    await button.click();
    const before = await links.first().getAttribute("href");
    const trigger = () => page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    mode = "down";
    await trigger();
    const note = calendar.getByText(/Showing the last schedule/);
    await note.waitFor({timeout: 5000});
    assert.equal(await links.first().getAttribute("href"),before);
    assert.equal(await calendar.getByText(/spots? left|sold out/i).count(),0);
    assert.ok(await calendar.getByRole("link",{name:/^Check availability for/}).count());
    mode = "live";
    await page.clock.fastForward(16000);
    await note.waitFor({state:"hidden",timeout:5000});
    assert.equal(await links.first().getAttribute("href"),before);
    mode = "partial";
    await trigger();
    await note.waitFor({timeout: 5000});
    assert.equal(await links.first().getAttribute("href"),before);
    await page.clock.fastForward(610000);
    await calendar.getByText("Class times are temporarily unavailable.").waitFor({timeout:5000});
    assert.equal(await links.count(),0);
    mode = "live";
    await trigger();
    await links.first().waitFor({timeout:5000});
    assert.equal(await links.first().getAttribute("href"),before);
  }
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({studio,width,initial,total,date,count,first:first.pathname,bytes:Buffer.byteLength(html),...alignment,recoveryTested:!!fixture}));
  await context.close();
}

(async()=>{
  const browser=await chromium.launch({channel:"chrome",headless:true});
  try {
    for (const width of (process.env.CCF_WIDTHS || "390,1440,320").split(",").map(Number)) {
      for (const studio of ["Chicago","Eugene"]) await visit(browser,studio,width);
    }
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
