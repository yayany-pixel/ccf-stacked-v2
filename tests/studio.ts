import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { NextRequest } from "next/server";
import { middleware } from "../middleware";
import { normalize, type PublicClassSlot } from "../lib/askccf/catalog";
import { sessionBookingUrl } from "../lib/homepage/calendar";
import { buildHomepageData } from "../lib/homepage/data";
import { STUDIO_LOCATIONS } from "../lib/locations";
import { parseSiteClicks } from "../lib/siteClicks";
import { answers, filterFromUrl, matches, nextDayWith, rowsOn, suggestedDay, suggestStart } from "../lib/studio/board";
import { bookingHref } from "../lib/studio/book";
import { inviteHref, inviteText, parseInvite } from "../lib/studio/invite";
import { homeMetadata } from "../lib/studio/meta";
import { packSchedule, tidyTitle } from "../lib/studio/pack";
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
const weekday = suggestStart(find(79006071), monday, CHICAGO)!;
assert.equal(fullDay(local(weekday.start.ms, CHICAGO).day), "Friday, January 8", "early in the week the weekend leads");
assert.ok(weekday.also && weekday.also.ms < weekday.start.ms, "and tonight is offered beside it");
assert.ok(answers(chicago, "chicago", at("2027-01-02T23:30:00-06:00"), CHICAGO).every(answer => answer.start.ms > at("2027-01-02T23:30:00-06:00")), "nothing that has already started");
assert.equal(answers(eugene, "eugene", friday, EUGENE)[0].name, "Date Night on the Wheel");

// --- Which day to open on -----------------------------------------------------------------
assert.equal(fullDay(suggestedDay(chicago, friday, CHICAGO).day), "Saturday, January 2", "a thin evening moves to Saturday");
assert.equal(suggestedDay(chicago, friday, CHICAGO).moved, true);
assert.equal(fullDay(suggestedDay(chicago, at("2027-01-02T23:00:00-06:00"), CHICAGO).day), "Sunday, January 3", "late on Saturday it is Sunday");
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
const meta = homeMetadata(packSchedule(data, "chicago"));
assert.match(String(meta.description), /Wheel throwing \$35, date night \$55 for two/);
assert.match(String((meta.title as { absolute: string }).absolute), /^Pottery Classes in Chicago/);
assert.doesNotMatch(String(homeMetadata({ ...packSchedule(data, "chicago"), classes: [] }).description), /\$/, "no price without Acuity");

// --- Invitations ----------------------------------------------------------------------------
const invite = { id: 79006071, ms: at("2027-01-02T19:30:00-06:00"), city: "chicago" as const, pot: "925adgikmnprst" };
const address = new URL(inviteHref(invite), "https://colorcocktailfactory.com");
assert.deepEqual(parseInvite(Object.fromEntries(address.searchParams)), invite);
assert.ok(address.toString().length < 90);
assert.deepEqual(parseInvite({ c: "<script>", t: "../", p: "\"><img", in: "paris" }), { id: null, ms: null, city: "chicago", pot: null });
assert.equal(inviteText(invite.ms, friday, CHICAGO, false), "Pottery tomorrow at 7:30? Say yes and I'll book it.");
assert.equal(inviteText(invite.ms, at("2026-12-29T12:00:00-06:00"), CHICAGO, true), "I made us a pot. Want to make a real one? Saturday at 7:30. Say yes and I'll book it.");

// --- Every section name in the site can be counted ---------------------------------------------
for (const section of ["answers", "class-board", "clay", "proof", "doors", "class-index", "visit", "invitation", "class-calendar"])
  assert.ok(parseSiteClicks([{ page: "home", section, action: "link", activity: null, target: null }]), section);

console.log("Studio homepage checks passed: coverage, packing, booking links, clock, answers, board, old links, search text and invitations.");
