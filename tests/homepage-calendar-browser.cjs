const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const origin = process.env.CCF_BASE_URL || "http://127.0.0.1:8891";
const snapshot = process.env.CCF_CALENDAR_SNAPSHOT && JSON.parse(fs.readFileSync(process.env.CCF_CALENDAR_SNAPSHOT));
const screenshotDir = process.env.CCF_SCREENSHOT_DIR;

async function checkStudio(page, url, studio, zone, address, calendarId) {
  await page.goto(origin + url);
  const section = page.locator("#class-calendar");
  await section.getByRole("heading", { name: studio + " class calendar", exact: true }).waitFor();
  assert.ok((await section.getByRole("link", { name: address }).count()) === 1);
  if (snapshot) await section.locator("[data-date][data-has-classes]").first().waitFor();
  const today = section.locator('[aria-current="date"]');
  const todayDate = await today.getAttribute("data-date");
  assert.equal(await today.getAttribute("aria-pressed"), "true");
  assert.equal(await section.locator("#calendar-agenda-date time").getAttribute("datetime"), todayDate);
  if (snapshot) {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" })
      .formatToParts(new Date(snapshot.checkedAt));
    const piece = name => parts.find(p => p.type === name).value;
    assert.equal(todayDate, [piece("year"), piece("month"), piece("day")].join("-"));
  }

  // Pick an available date if today’s schedule is empty. Booking links must
  // keep the chosen studio’s calendar, studio time and the selected day.
  const links = section.locator('a[href*="/datetime/"]');
  const availableDates = section.locator("[data-date][data-has-classes]:not([disabled])");
  await links.first().or(availableDates.first()).first().waitFor({ timeout: 40000 });
  if (!(await links.count())) await availableDates.first().click();
  const link = links.first();
  await link.waitFor();
  const parsed = new URL(await link.getAttribute("href"));
  assert.match(parsed.pathname, new RegExp(`/appointment/\\d+/calendar/${calendarId}/datetime/`));
  const bookedTime = decodeURIComponent(parsed.pathname.split("/datetime/")[1]);
  const dateHeading = section.locator("#calendar-agenda-date time");
  const displayedDates = await section.locator("h3 time").evaluateAll(nodes => nodes.map(node => node.dateTime));
  assert.ok(displayedDates.includes(bookedTime.slice(0, 10)), "booking date appears in the agenda");
  assert.equal(parsed.searchParams.get("timezone"), zone);

  if (screenshotDir) {
    fs.mkdirSync(screenshotDir, { recursive: true });
    await section.evaluate(node => node.scrollIntoView({ block: "start" }));
    await page.screenshot({ path: `${screenshotDir}/${studio}-${page.viewportSize().width}.png` });
  }

  const evening = section.getByRole("button", { name: /^Evening [1-9]/ }).first();
  if (await evening.count()) {
    const dayparts = evening.locator("..");
    await evening.click();
    const localDateTimes = await section.locator('a[href*="/datetime/"]').evaluateAll(nodes =>
      nodes.map(link => decodeURIComponent(new URL(link.href).pathname.split("/datetime/")[1]))
    );
    assert.ok(localDateTimes.length > 0);
    assert.ok(localDateTimes.every(iso => Number(iso.slice(11, 13)) >= 17));
    await dayparts.getByRole("button", { name: /^All day / }).click();
  }
  const details = section.getByRole("button", { name: /^Details for / }).first();
  await details.click();
  assert.equal(await details.getAttribute("aria-expanded"), "true");
  const panel = page.locator('[id="' + await details.getAttribute("aria-controls") + '"]');
  assert.equal(await panel.isVisible(), true);
  await details.click();
  assert.equal(await panel.isVisible(), false);

  const more = section.getByRole("button", { name: "Show more classes" }).first();
  if (await more.count()) {
    const rows = section.locator("[data-appointment-id]");
    const initial = await rows.count();
    await more.click();
    assert.ok(await rows.count() > initial);
  }
  const firstDate = await dateHeading.getAttribute("datetime");
  const other = section.locator(`[data-date][data-has-classes]:not([data-date="${firstDate}"]):not([disabled])`).first();
  if (await other.count()) {
    const date = await other.getAttribute("data-date");
    await other.click();
    assert.equal(await dateHeading.getAttribute("datetime"), date);
    assert.equal(await other.getAttribute("aria-pressed"), "true");
    assert.equal(await section.locator("h3 time").count(), 1);
  }

  await section.getByRole("button", { name: "Back to today" }).click();
  assert.equal(await dateHeading.getAttribute("datetime"), todayDate);
  const nextMonth = section.getByRole("button", { name: "Next month" });
  if (await nextMonth.isEnabled()) {
    const month = await section.getByRole("heading", { level: 3 }).first().innerText();
    await nextMonth.click();
    assert.notEqual(await section.getByRole("heading", { level: 3 }).first().innerText(), month);
    await section.getByRole("button", { name: "Back to today" }).click();
    assert.equal(await dateHeading.getAttribute("datetime"), todayDate);
  }

  const search = section.getByRole("searchbox", { name: "Search calendar classes" });
  await search.fill("no-such-workshop-zz");
  assert.equal(await page.locator("#class-search").inputValue(), "no-such-workshop-zz");
  await section.getByText("No classes match these filters.", { exact: true }).waitFor();
  await section.getByRole("button", { name: "Clear filters" }).click();
  assert.equal(await page.locator("#class-search").inputValue(), "");
  const classType = section.getByRole("combobox", { name: "Calendar class type" });
  await classType.selectOption("Pottery");
  assert.equal(await page.getByRole("group", { name: "Choose a class type" }).getByRole("button", { name: "Pottery", exact: true }).getAttribute("aria-pressed"), "true");
  await classType.selectOption("All workshops");

  const fits = await section.evaluate(node => node.scrollWidth <= node.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1);
  assert.ok(fits, "the calendar fits the viewport");
  return { studio, width: page.viewportSize().width, todayDate, bookedTime };
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    for (const width of [1440, 390, 320]) {
      const context = await browser.newContext({ viewport: { width, height: 1000 }, timezoneId: "America/New_York", reducedMotion: "reduce" });
      if (snapshot) await context.route("**/api/homepage", route => route.fulfill({ json: snapshot }));
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      console.log(await checkStudio(page, "/?city=chicago#class-calendar", "Chicago", "America/Chicago", /1142 W\. 18th Street/, 12216179));
      const order = await page.evaluate(() => ["private-party", "workshops", "classes", "class-calendar", "our-studios"].map(id => document.getElementById(id)?.getBoundingClientRect().top));
      assert.ok(order.every((n, i) => i === 0 || n > order[i - 1]), "homepage order is preserved");
      console.log(await checkStudio(page, "/eugene?city=chicago#class-calendar", "Eugene", "America/Los_Angeles", /3295 Cross Street/, 14868019));
      assert.equal(new URL(page.url()).pathname, "/eugene");
      assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://colorcocktailfactory.com/eugene");
      assert.deepEqual(errors, []);
      await context.close();
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
