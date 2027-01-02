import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { NextRequest } from "next/server";
import { middleware } from "../middleware";
import { normalize, type PublicClassSlot } from "../lib/askccf/catalog";
import { sessionBookingUrl } from "../lib/homepage/calendar";
import { buildHomepageData } from "../lib/homepage/data";
import { STUDIO_LOCATIONS } from "../lib/locations";
import { parseSiteClicks } from "../lib/siteClicks";
import { answers, filterFromUrl, matches, nextDayWith, rowsOn, suggestedDay, suggestFor, suggestStart } from "../lib/studio/board";
import { bookingHref } from "../lib/studio/book";
import { BLUE, decodePot, drawScene, encodePot, multiply, otherInk, PAIRS, potFromReading, readPot, resting, shape, YELLOW } from "../lib/studio/clay";
import { inviteHref, inviteSubject, inviteText, parseInvite } from "../lib/studio/invite";
import { readTimesKey, timesKey } from "../lib/activitySchedule";
import { formatListedEvent } from "../lib/eventListing";
import { buildEventsFromCatalog } from "../lib/eventsAPI";
import { getAllActivityDetails } from "../lib/activityRegistry";
import { nextTimes } from "../lib/studio/nextTimes";
import { hangWorks } from "../lib/studio/rooms";
import { scheduleCache } from "../lib/studio/cacheHeaders";
import { pixelPng } from "../lib/studio/png";
import { homeMetadata } from "../lib/studio/meta";
import { agesOf, outOfSeason, packSchedule, statedDay, tidyTitle } from "../lib/studio/pack";
import { clock, dayName, fullDay, has, local, priceOf, unpackClass, type StudioCity } from "../lib/studio/schedule";

const fixture = JSON.parse(readFileSync(new URL("./fixtures/studio-schedule.json", import.meta.url), "utf8"));
const captured = new Date(fixture.captured);
const catalog = fixture.types.map(normalize);
const slots: PublicClassSlot[] = fixture.slots.map(([appointmentTypeID, calendarID, time, duration, , slotsAvailable]: [number, number, string, number, number, number]) =>
  ({ appointmentTypeID, calendarID, time, duration, slotsAvailable }));
const data = buildHomepageData(catalog, slots, captured);
const open = (city: StudioCity) => packSchedule(data, city).classes.map(unpackClass);
const CHICAGO = STUDIO_LOCATIONS.chicago.timeZone, EUGENE = STUDIO_LOCATIONS.eugene.timeZone;
const at = (iso: string) => Date.parse(iso);
const chicago = open("chicago"), eugene = open("eugene");
const find = (id: number) => chicago.find(item => item.id === id)!;

// --- What a ticket covers, in the studio's own words -------------------------------------
const unit = (id: number) => data.activities.find(item => item.appointmentTypeId === id)?.priceUnit;
assert.equal(unit(79006071), "for two");
assert.equal(unit(101837996), "for two", "“One booking admits two people” is a price for two");
assert.equal(unit(102101596), "for two", "“One $60 ticket admits two people” is a price for two");
assert.equal(unit(79006616), "per ticket", "silence in Acuity is never turned into a promise");
assert.deepEqual(priceOf(find(79006071)), { amount: "$55", covers: "for two" });
assert.deepEqual(priceOf(find(79006616)), { amount: "$35", covers: "each" });

// --- Packing loses nothing ---------------------------------------------------------------
for (const [city, zone] of [["chicago", CHICAGO], ["eugene", EUGENE]] as const) {
  const classes = open(city);
  assert.ok(classes.length >= 3, city);
  for (const item of classes) {
    const source = data.activities.find(activity => activity.appointmentTypeId === item.id)!;
    assert.equal(item.price, source.currentPrice, `${item.title} must show the live Acuity price`);
    const expected = (source.calendarSlots ?? []).filter(slot => slot.spots > 0);
    if (!has(item, "series")) assert.deepEqual(item.starts.map(start => start.ms), expected.map(slot => Date.parse(slot.time)), item.title);
    for (const start of item.starts.slice(0, 12)) {
      const slot = expected.find(entry => Date.parse(entry.time) === start.ms)!;
      const before = sessionBookingUrl({ id: "", activity: source, iso: slot.time, ms: start.ms, calendarId: slot.calendarId, date: "", start: 0, spots: slot.spots }, city);
      assert.equal(new URL(bookingHref(start, city)).pathname, new URL(before).pathname, "the button opens the same Acuity class and time as before");
      assert.equal(new URL(bookingHref(start, city)).searchParams.get("timezone"), zone);
    }
  }
}
assert.ok(JSON.stringify(packSchedule(data, "chicago")).length < 12_000);

// --- The studio's clock, including the night the clocks change ------------------------------
assert.deepEqual(local(at("2027-01-02T13:30:00-06:00"), CHICAGO), { day: 20820, minutes: 810 });
assert.equal(fullDay(20820), "Saturday, January 2");
for (const iso of ["2027-03-13T19:30:00-06:00", "2027-03-14T12:00:00-05:00", "2027-11-06T19:30:00-05:00", "2027-11-07T12:00:00-06:00"]) {
  const { day, minutes } = local(at(iso), CHICAGO);
  assert.equal(`${new Date(day * 86_400_000).toISOString().slice(0, 10)} ${clock(minutes)}`, `${iso.slice(0, 10)} ${clock(Number(iso.slice(11, 13)) * 60 + Number(iso.slice(14, 16)))}`, iso);
}
assert.equal(dayName(20819, 20819, 19 * 60), "Tonight");
assert.equal(dayName(20820, 20819), "Tomorrow");
assert.equal(dayName(20823, 20819), "Tuesday");

// --- Three answers ------------------------------------------------------------------------
const friday = captured.getTime();                                    // Friday 6:06 PM in Chicago
const three = answers(chicago, "chicago", friday, CHICAGO);
assert.deepEqual(three.map(answer => answer.name), ["Date Night on the Wheel", "Wheel Throwing for Beginners", "Mug and Bowl"]);
assert.equal(clock(local(three[0].start.ms, CHICAGO).minutes), "7:30 PM");
const monday = at("2027-01-04T10:00:00-06:00");
const weekday = suggestFor(find(79006071), monday, CHICAGO)!;
assert.equal(fullDay(local(weekday.start.ms, CHICAGO).day), "Friday, January 8", "early in the week the weekend leads");
assert.ok(weekday.also && weekday.also.ms < weekday.start.ms, "and tonight is offered beside it");
assert.ok(answers(chicago, "chicago", at("2027-01-02T23:30:00-06:00"), CHICAGO).every(answer => answer.start.ms > at("2027-01-02T23:30:00-06:00")), "nothing that has already started");
assert.equal(answers(eugene, "eugene", friday, EUGENE)[0].name, "Date Night on the Wheel");
{ // A Saturday with a class every two hours.
  const hours = (day: string, ...list: string[]) => list.map(time => ({ ms: at(`${day}T${time}:00-06:00`) }));
  const starts = [...hours("2027-01-09", "11:30", "13:30", "15:30", "17:30", "19:30"), ...hours("2027-01-10", "13:30", "17:30")];
  const pick = (now: string, date: boolean) => { const { start } = suggestStart(starts, at(now), CHICAGO, date)!, { day, minutes } = local(start.ms, CHICAGO); return `${fullDay(day).split(",")[0]} ${clock(minutes)}`; };
  assert.equal(pick("2027-01-09T10:00:00-06:00", false), "Saturday 11:30 AM", "on the day itself the next class you can reach");
  assert.equal(pick("2027-01-09T10:00:00-06:00", true), "Saturday 7:30 PM", "but a date belongs to the evening");
  assert.equal(pick("2027-01-08T21:00:00-06:00", false), "Saturday 7:30 PM", "and so does any day that is not today");
  assert.equal(pick("2027-01-09T19:10:00-06:00", true), "Sunday 5:30 PM", "too late for tonight");
  assert.equal(suggestStart(starts, at("2027-01-11T00:00:00-06:00"), CHICAGO, true), null);
}

// --- Which day to open on -----------------------------------------------------------------
assert.equal(fullDay(suggestedDay(chicago, friday, CHICAGO).day), "Saturday, January 2", "a thin evening moves to Saturday");
assert.equal(suggestedDay(chicago, friday, CHICAGO).moved, true);
assert.equal(fullDay(suggestedDay(chicago, at("2027-01-02T23:00:00-06:00"), CHICAGO).day), "Sunday, January 3", "late on Saturday it is Sunday");
{ // Seven classes at half past seven, at a quarter to seven: still an evening worth showing.
  const seven = Array.from({ length: 7 }, (_, index) => ({ ...chicago[0], key: `x${index}`, flags: 0, starts: [{ ...chicago[0].starts[0], ms: at("2027-01-02T19:30:00-06:00") }] }));
  assert.deepEqual(suggestedDay(seven, at("2027-01-02T18:45:00-06:00"), CHICAGO), { day: 20820, moved: false });
}
const saturday = rowsOn(20820, chicago, friday, CHICAGO);
assert.equal(new Set(saturday.map(row => row.item.key)).size, saturday.length, "each class appears once a day");
assert.ok(saturday.every(row => row.starts.every(start => local(start.ms, CHICAGO).day === 20820)));
assert.ok(eugene.every(item => !item.starts.some(start => start.ms <= friday)));
assert.equal(nextDayWith(chicago.filter(item => matches(item, "Kids & families")), 20819, friday, CHICAGO) !== null, chicago.some(item => has(item, "kids")));

// --- Old links still work -----------------------------------------------------------------
const filter = (query: string) => filterFromUrl(new URLSearchParams(query));
assert.equal(filter("occasion=date-night"), "Date night");
assert.equal(filter("category=pottery"), "Pottery");
assert.equal(filter("category=glass"), "Glass & lamps");
assert.equal(filter("category=families"), "Kids & families");
assert.equal(filter("category=series"), "Class series");
assert.equal(filter("category=lowest-prices"), "Under $40");
assert.equal(filter("category=21-plus"), "21+");
assert.equal(filter("utm_source=google"), null);
assert.ok(chicago.filter(item => matches(item, "Date night")).every(item => /date night/i.test(item.title)));
assert.ok(chicago.filter(item => matches(item, "Under $40")).every(item => item.price! < 40));
const go = (address: string) => middleware(new NextRequest(new URL(address, "https://colorcocktailfactory.com")));
assert.equal(go("/?city=eugene&category=kids&gclid=abc").headers.get("location"), "https://colorcocktailfactory.com/eugene?category=kids&gclid=abc");
assert.equal(go("/?location=eugene").headers.get("location"), "https://colorcocktailfactory.com/eugene");
for (const address of ["/", "/?city=chicago&gclid=abc", "/chicago?gclid=abc", "/eugene", "/events?city=eugene"]) assert.equal(go(address).headers.get("location"), null, address);

// --- Titles and search --------------------------------------------------------------------
assert.equal(tidyTitle("MAKE YOUR PET IN CLAY - Chicago", "chicago"), "Make Your Pet in Clay");
assert.equal(tidyTitle("Chicago Beginners Pottery: 🐴 Make Your Own Ceramic Horse", "chicago"), "Beginners Pottery: Make Your Own Ceramic Horse");
assert.equal(tidyTitle("Date Night Art Flight : Bonsai", "chicago"), "Date Night Art Flight: Bonsai");
assert.equal(tidyTitle("Bunny Cups for Two | Parent & Me Pottery in Chicago", "chicago"), "Bunny Cups for Two: Parent & Me Pottery");
assert.equal(tidyTitle("Easter in Chicago — The Easter Bunny Cup", "chicago"), "Easter in Chicago: The Easter Bunny Cup");
assert.equal(fullDay(statedDay("The Easter Bunny Cup. Saturday, March 27, 2027 in Pilsen.")!), "Saturday, March 27");
assert.equal(fullDay(statedDay("Chicago Beginner Wheel Throwing Series | April 2027 Four Tuesdays in Pilsen • April 6, 13, 20, 27")!), "Tuesday, April 6");
assert.equal(statedDay("Runs all year"), null);
assert.equal(agesOf("A first turn at the pottery wheel for ages 9–13. Each child"), "ages 9 to 13");
assert.equal(agesOf("One ticket covers one child age 6 or older and one participating adult."), "age 6 and up");
assert.equal(agesOf("A class that says nothing about it"), undefined);
assert.equal(outOfSeason("Clay Pumpkin Lantern", at("2027-01-02T12:00:00-06:00"), "chicago"), true);
assert.equal(outOfSeason("Clay Pumpkin Lantern", at("2026-10-02T12:00:00-05:00"), "chicago"), false);
assert.equal(outOfSeason("Make Your Own Snowman Candle Holder", at("2027-01-02T12:00:00-06:00"), "chicago"), false);
assert.equal(outOfSeason("Ghost: Pottery After Dark", at("2027-02-14T12:00:00-06:00"), "chicago"), false);
const meta = homeMetadata(packSchedule(data, "chicago"));
assert.match(String(meta.description), /Wheel throwing \$35, date night \$55 for two/);
assert.match(String((meta.title as { absolute: string }).absolute), /^Pottery Classes in Chicago/);
assert.doesNotMatch(String(homeMetadata({ ...packSchedule(data, "chicago"), classes: [] }).description), /\$/, "no price without Acuity");

// --- Invitations ----------------------------------------------------------------------------
assert.equal(inviteSubject("Date Night on the Wheel"), "Pottery");
assert.equal(inviteSubject("Mug and Bowl", "Handbuilding"), "Pottery");
assert.equal(inviteSubject("Glass Fusion", "Glass & lamps"), "Glass Fusion");
assert.equal(inviteSubject("Date Night Candle Making", "Candles"), "Candle Making");
assert.equal(inviteSubject("Bonsai for Beginners: Hands-On Workshop", "Plants"), "Bonsai");
const invite = { id: 79006071, ms: at("2027-01-02T19:30:00-06:00"), city: "chicago" as const, pot: "925adgikmnprst" };
assert.match(inviteHref(invite), /^\/yes\/79006071-[0-9a-z]{5,7}-925adgikmnprst$/);
assert.deepEqual(parseInvite(inviteHref(invite).slice(5)), invite);
const eugeneInvite = { id: 91935746, ms: invite.ms, city: "eugene" as const, pot: null };
assert.deepEqual(parseInvite(inviteHref(eugeneInvite).slice(5)), eugeneInvite);
assert.ok(inviteHref(invite).length < 50);
for (const bad of ["", "<script>", "../", "79006071", "79006071-../..", "79006071-29q1x4-short", "paris79006071-29q1x4", "79006071-29q1x4-925adgikmnprst-more"]) assert.equal(parseInvite(bad), null, bad);
assert.equal(inviteText(invite.ms, friday, CHICAGO, false), "Pottery tomorrow at 7:30? Say yes and I'll book it.");
assert.equal(inviteText(invite.ms, at("2026-12-29T12:00:00-06:00"), CHICAGO, true), "I made us a pot. Want to make a real one? Saturday at 7:30. Say yes and I'll book it.");

// --- The clay --------------------------------------------------------------------------------
for (const name of ["bowl", "cup", "vase", "plate", "jar", "lump"] as const) {
  assert.equal(readPot(shape(name)), name);
  const back = decodePot(encodePot(shape(name), PAIRS[3]))!;
  assert.equal(readPot(back.pot), name, `${name} survives the trip through a link`);
  assert.deepEqual(back.pair, PAIRS[3]);
}
for (const bad of [null, "", "925adgikmnprs", "925adgikmnprstt", "295adgikmnprst", "965adgikmnprst", "925adgikmnpr<t"]) assert.equal(decodePot(bad), null, String(bad));
assert.equal(multiply(YELLOW, BLUE), "#2f5325", "the studio's green is its yellow over its blue");
for (const pair of PAIRS) {
  assert.notEqual(pair[0], pair[1]);
  for (const side of [0, 1] as const) { const next = otherInk(pair, side); assert.ok(PAIRS.includes(next as never)); assert.notEqual(next[side], pair[side]); assert.equal(next[1 - side], pair[1 - side]); }
}
assert.equal(potFromReading(new Float32Array(32)), null, "nobody has read anything yet");
assert.equal(potFromReading(Float32Array.from({ length: 32 }, (_, index) => index === 3 ? 20_000 : 0)), null, "one long look is not a pot");
const reading = Float32Array.from({ length: 32 }, (_, index) => index === 20 ? 6000 : index % 3 ? 0 : 400), own = potFromReading(reading)!;
assert.equal(own.r.length, 32);
const widest = Array.from(own.r).indexOf(Math.max(...Array.from(own.r)));
assert.ok(Math.abs(widest - (31 - 20)) <= 2, `widest where they stopped longest: ${widest}`);
{
  let cells = 0; const seen = new Set<string>();
  drawScene((x, y, w, h, colour) => { assert.ok(Number.isInteger(x) && Number.isInteger(y) && w > 0 && h > 0, "whole squares only"); assert.match(colour, /^#[0-9a-f]{6}$/); cells += w * h; seen.add(colour); }, resting(79, 52, own, PAIRS[0]));
  assert.ok(cells > 79 * 52 && seen.size > 8);
  const png = pixelPng(151, 79, 8, fill => drawScene(fill, resting(151, 79, own, PAIRS[1], { rest: 1, away: 60 })));
  assert.deepEqual([...png.slice(1, 4)], [80, 78, 71]);
  assert.ok(png.length < 12_000, `a message picture is ${png.length} bytes`);
}

// --- A class page asks only for its own classes -------------------------------------------------
{
  const key = timesKey([{ city: "chicago", offerings: [{ id: 79006071 }] }, { city: "eugene", offerings: [{ id: 91935746 }] }]);
  assert.equal(key, "79006071,91935746");
  const wanted = readTimesKey(key)!;
  assert.deepEqual(data.activities.filter(wanted).map(item => item.appointmentTypeId).sort(), [79006071, 91935746].filter(id => data.activities.some(item => item.appointmentTypeId === id)));
  assert.ok(readTimesKey("handbuilding"));
  for (const bad of ["", "everything", "79006071,", "79006071;1", "../homepage", Array.from({ length: 41 }, (_, index) => index).join(",")]) assert.equal(readTimesKey(bad), null, bad);
  assert.match(scheduleCache(true)["Netlify-CDN-Cache-Control"], /stale-while-revalidate/);
  assert.deepEqual(scheduleCache(false), { "Cache-Control": "no-store" }, "a failed answer is never kept");
}

// --- Every section name in the site can be counted ---------------------------------------------
for (const section of ["answers", "class-board", "clay", "proof", "doors", "class-index", "visit", "invitation", "class-calendar"])
  assert.ok(parseSiteClicks([{ page: "home", section, action: "link", activity: null, target: null }]), section);

// --- The times that travel with a class page ---------------------------------------------
{
  const sources = [{ city: "chicago" as const, offerings: [{ id: 79006071 }] }, { city: "eugene" as const, offerings: [{ id: 91935746 }] }];
  const now = captured.getTime(), next = nextTimes(data, sources, now);
  assert.deepEqual(Object.keys(next.cities), ["chicago", "eugene"]);
  const { times, evenings, ask } = next.cities.chicago, source = find(79006071);
  assert.ok(evenings && times.length === 4);
  assert.equal(new Set(times.map(time => time.date)).size, 4, "a couple sees one time a night");
  assert.ok(times.every(time => time.start >= 17 * 60 && source.starts.some(start => start.ms === time.ms)), "each of them an evening that Acuity has open");
  assert.equal(ask?.ms, times[0].ms, "on a Friday they ask each other about tonight");
  const monday = nextTimes(data, sources, at("2027-01-04T10:00:00-06:00")).cities.chicago;
  assert.deepEqual(monday.times.map(time => fullDay(local(time.ms, CHICAGO).day).split(",")[0]).slice(1), ["Friday", "Saturday", "Sunday"], "early in the week the weekend comes next");
  assert.equal(fullDay(local(monday.ask!.ms, CHICAGO).day), "Friday, January 8");
  const everyday = nextTimes(data, [{ city: "chicago", offerings: [{ id: 79006616 }] }], now).cities.chicago, wheel = find(79006616);
  assert.deepEqual([everyday.evenings, everyday.ask], [false, null]);
  assert.deepEqual(everyday.times.map(time => time.ms), wheel.starts.slice(0, 4).map(start => start.ms), "any other class shows its next four times");
  for (const time of times) { assert.match(time.url, /appointment\/79006071\//); assert.equal(time.price, 55); assert.equal(time.title, data.activities.find(item => item.appointmentTypeId === 79006071)!.title); }
  const later = nextTimes(data, sources, source.starts[0].ms + 60_000);
  assert.ok(later.cities.chicago.times.every(time => time.ms > source.starts[0].ms), "a class that has begun is not offered");
}

// --- The wall: every class with a page hangs once ----------------------------------------
async function wall() {
  const rooms = await hangWorks(catalog), hung = rooms.flatMap(room => room.works.map(work => work.slug));
  assert.equal(new Set(hung).size, hung.length);
  for (const { slug } of getAllActivityDetails()) assert.equal(hung.includes(slug), !["private-parties", "gift-cards", "glass-blowing"].includes(slug), slug);
  const room = (id: string) => rooms.find(item => item.id === id)!.works;
  assert.equal(room("romance-room")[0].slug, "date-night-wheel");
  assert.equal(room("romance-room")[0].price, "$55 for two", "the wall shows the live Acuity price");
  assert.deepEqual(room("after-dark").map(work => work.slug).sort(), getAllActivityDetails().filter(item => item.adultThemed).map(item => item.slug).sort(), "adults-only classes stay behind their own door");
  assert.ok((await hangWorks(null)).every(item => item.works.every(work => work.price === null)), "no price rather than a guessed one");
}

// --- The departure board -----------------------------------------------------------------
{
  const events = buildEventsFromCatalog(catalog, slots, captured).events.map(event => formatListedEvent(event, captured));
  assert.ok(events.length > 0);
  for (const event of events) {
    const moment = local(Date.parse(event.startDate), event.timeZone);
    assert.equal(event.clock, clock(moment.minutes), event.title);
    assert.equal(event.day, fullDay(moment.day));
    assert.equal(event.zone === null, event.city === "Chicago", "only times outside Chicago name their zone");
    assert.ok(!/- ?Chicago$/.test(event.name), event.name);
  }
}

wall().then(() => console.log("Studio homepage checks passed: coverage, packing, booking links, clock, answers, board, old links, search text and invitations."), error => { console.error(error); process.exit(1); });
