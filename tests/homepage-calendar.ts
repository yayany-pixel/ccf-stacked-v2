import assert from "node:assert/strict";
import { normalize, type PublicClassSlot } from "../lib/askccf/catalog";
import { STUDIO_BOOKING_CALENDARS, STUDIO_KIT_CALENDARS } from "../lib/booking";
import { filterListedEvents } from "../lib/eventListing";
import { buildEventsFromCatalog, mergeEventAvailability } from "../lib/eventsAPI";
import { ACTIVITY_MANIFEST } from "../lib/homepage/manifest";
import { buildHomepageData, matchesHomepageFilter } from "../lib/homepage/data";
import { CLASS_FILTERS, matchesClassFilter } from "../lib/workshopFilters";
import {
  addDays, calendarActivities, calendarSessions, clockLabel, daysToShow, fullDayLabel, matchesCalendarQuery, mondayOf,
  monthDays, sessionBookingUrl, shiftMonth, studioOffsetTime, weekday,
} from "../lib/homepage/calendar";
import { calendarFixture } from "./fixtures/calendar-fixture";

// The 336-hour window crosses the spring clock change. An ordinary class at
// the same time must remain available once orders for the kit have closed.
for (const city of ["chicago", "eugene"] as const) {
  const id = city === "chicago" ? 102194081 : 102194179;
  const calendar = STUDIO_KIT_CALENDARS[city];
  const kit = normalize({ id, active: true, calendarIDs: [calendar], type: "class",
    name: "Desert Garden Terrarium", price: "98", description: "One ticket admits one person." });
  const slot = { appointmentTypeID: id, calendarID: calendar, time: "2027-03-21T17:45:00-0500", duration: 90, slotsAvailable: 6 };
  const deadline = Date.parse(slot.time) - 336 * 3_600_000;
  const result = buildEventsFromCatalog([kit], [slot], new Date(deadline));
  assert.equal(result.events.length, 1);
  assert.equal(result.events[0].imageUrl, "/images/online-terrariums/01-Desert-Garden.jpg");
  const [session] = calendarSessions(result.data.activities, city);
  assert.equal(session.spots, 6);
  assert.equal(session.calendarId, calendar);
  assert.equal(session.start, city === "chicago" ? 17 * 60 + 45 : 15 * 60 + 45);
  assert.ok(sessionBookingUrl(session, city).includes("/calendar/" + calendar + "/datetime/"));
  const late = new Date(deadline + 1);
  assert.equal(buildEventsFromCatalog([kit], [slot], late, 60, true).events.length, 0);
  const regular = STUDIO_BOOKING_CALENDARS[city];
  const standard = { ...kit, id: "123456789", calendarIds: [regular] };
  const original = { ...slot, appointmentTypeID: Number(standard.id), calendarID: regular };
  assert.equal(buildEventsFromCatalog([standard], [original], late).events.length, 1);
}

// Dates: Monday-start weeks, month and year boundaries.
assert.equal(weekday("2026-12-13"), 7);
assert.equal(mondayOf("2026-12-13"), "2026-12-07");
assert.equal(mondayOf("2027-01-01"), "2026-12-28");
assert.equal(addDays("2026-12-28", 6), "2027-01-03");
assert.equal(shiftMonth("2026-12", 1), "2027-01");
assert.equal(shiftMonth("2027-01", -1), "2026-12");
assert.equal(monthDays("2028-02").at(-1), "2028-02-29");
assert.equal(monthDays("2027-02").length, 28);
assert.equal(fullDayLabel("2027-01-02"), "Saturday, January 2");
assert.equal(clockLabel(930), "3:30");
assert.equal(clockLabel(930, true), "3:30 PM");
assert.equal(clockLabel(720, true), "12:00 PM");

// Booking links keep the studio's local time and offset, in and out of DST.
assert.equal(studioOffsetTime(Date.parse("2026-12-12T21:30:00Z"), "America/Chicago"), "2026-12-12T15:30:00-06:00");
assert.equal(studioOffsetTime(Date.parse("2026-07-11T22:30:00Z"), "America/Chicago"), "2026-07-11T17:30:00-05:00");
assert.equal(studioOffsetTime(Date.parse("2026-12-12T21:30:00Z"), "America/Los_Angeles"), "2026-12-12T13:30:00-08:00");

const birdHouse = normalize({
  id: 101444273, name: "Beginners Pottery: Clay Bird House - Eugene", active: true,
  category: "Eugene Classes", calendarIDs: [STUDIO_BOOKING_CALENDARS.eugene],
});
const { events: eugeneEvents } = buildEventsFromCatalog([birdHouse], [{
  appointmentTypeID: 101444273, calendarID: STUDIO_BOOKING_CALENDARS.eugene,
  time: "2027-01-10T19:00:00-0600", duration: 150, slotsAvailable: 5,
}], new Date("2027-01-09T12:00:00Z"));
assert.equal(eugeneEvents.length, 1);
const birdHouseCheckout = new URL(eugeneEvents[0].bookingUrl);
assert.equal(decodeURIComponent(birdHouseCheckout.pathname.split("/datetime/")[1]), "2027-01-10T17:00:00-08:00");
assert.equal(birdHouseCheckout.searchParams.get("timezone"), "America/Los_Angeles");

const teaCup = normalize({
  id: 101695652, name: "Date Night Tea Cup and Saucer", active: true,
  category: "Chicago Classes", calendarIDs: [STUDIO_BOOKING_CALENDARS.chicago],
});
const { data: teaCupCatalog, events: teaCupEvents } = buildEventsFromCatalog([teaCup], [{
  appointmentTypeID: 101695652, calendarID: STUDIO_BOOKING_CALENDARS.chicago,
  time: "2027-01-02T11:20:00-0600", duration: 90, slotsAvailable: 2,
}], new Date("2026-12-19T18:00:00Z"));
assert.equal(teaCupEvents.length, 1);
assert.equal(teaCupEvents[0].category, "Handbuilding");
assert.ok(matchesHomepageFilter(teaCupCatalog.activities[0], "Pottery"));
for (const category of ["Pottery", "Handbuilding"]) {
  assert.deepEqual(filterListedEvents(teaCupEvents, "Chicago", category, { q: "tea cup" }), teaCupEvents);
}

// Seasonal names use the activity described in Acuity on both the homepage and Events.
const seasonal = [
  [101838030, "Ghost — Pottery After Dark", "Share one pottery wheel and shape the clay together.", "Wheel throwing"],
  [98180179, "Halloween Ghost Pottey!", "Make your own adorable clay ghost!", "Handbuilding"],
  [101838938, "First Cup of the Year", "Try the pottery wheel and make a cup for your first good habit.", "Wheel throwing"],
  [101859544, "Father’s Day in Chicago — Checkmate, Dad", "Make a shared ceramic chess set together and paint it with colored slip.", "Handbuilding"],
  [101838885, "The Vision Board Plate", "Paint the year you want on a ceramic plate.", "Pottery painting"],
  [101840782, "Galentine’s Day — Paint Your Best Friend | Chicago", "Paint each other in outrageous colors.", "Painting"],
  [101838912, "Light a Little Intention", "Try fragrance notes in pairs, blend a candle for the hour you want.", "Candles"],
  [101858018, "Chicago Turns Green — A Tiny Patch of Luck", "Plant a miniature shamrock garden in a glass globe.", "Plants"],
  [101859545, "Pride in Chicago — Catch a Rainbow", "Layer translucent glass strips to make a Pride flag for your window.", "Glass & lamps"],
  [96649100, "Charcuterie Board Make And Paint", "Make the board, paint it, and leave it for firing.", "Handbuilding"],
] as const;
const chicagoCalendar = STUDIO_BOOKING_CALENDARS.chicago;
const { data: seasonalCatalog, events: seasonalEvents } = buildEventsFromCatalog(
  seasonal.map(([id, name, description]) => normalize({
    id, name, description, active: true, category: "Chicago Classes", calendarIDs: [chicagoCalendar],
  })),
  seasonal.map(([appointmentTypeID]) => ({
    appointmentTypeID, calendarID: chicagoCalendar, time: "2027-02-14T17:00:00-0600", duration: 90, slotsAvailable: 2,
  })),
  new Date("2026-12-22T18:00:00Z"),
);
for (const [id, name, , category] of seasonal) {
  const card = seasonalCatalog.activities.find(activity => activity.appointmentTypeId === id);
  assert.ok(card, name);
  assert.equal(card.category, category, name);
  assert.ok(matchesHomepageFilter(card, category), name);
  assert.ok(filterListedEvents(seasonalEvents, "Chicago", category, {}).some(event => event.appointmentTypeId === id), name);
}
const ghostEvent = seasonalEvents.find(event => event.appointmentTypeId === 101838030)!;
assert.deepEqual(filterListedEvents([ghostEvent], "Chicago", "Pottery", {}), [ghostEvent]);
assert.deepEqual(filterListedEvents([ghostEvent], "Chicago", "Handbuilding", {}), []);
const potteryPaintingEvent = seasonalEvents.find(event => event.appointmentTypeId === 101838885)!;
for (const category of ["Pottery", "Painting"]) {
  assert.deepEqual(filterListedEvents([potteryPaintingEvent], "Chicago", category, {}), [potteryPaintingEvent]);
}
assert.ok(!CLASS_FILTERS.some(category => /^Other crafts$/i.test(category)));
assert.ok(matchesClassFilter({ title: "Seasonal showcase", category: "Other crafts" }, "Other crafts"));

// Preserve the existing Chicago chess URLs and the exact studio checkout times.
const chess = normalize({
  id: 101260659, name: "Chicago Date Night: Make Your Own Ceramic Chess Set",
  active: true, category: "Chicago Classes", price: "85", calendarIDs: [STUDIO_BOOKING_CALENDARS.chicago],
});
const chessSlots = ["15:30", "17:10"].map(time => ({
  appointmentTypeID: 101260659, calendarID: STUDIO_BOOKING_CALENDARS.chicago,
  time: `2026-12-19T${time}:00-0600`, duration: 120, slotsAvailable: 2,
}));
const beforeChess = new Date("2026-12-17T18:00:00Z");
const { events: openChess } = buildEventsFromCatalog([chess], chessSlots, beforeChess);
assert.deepEqual(openChess.map(event => event.slug), ["acuity-101260659-2026-12-19-1530", "acuity-101260659-2026-12-19-1710"]);
assert.deepEqual(openChess.map(event => decodeURIComponent(new URL(event.bookingUrl).pathname)), [
  "/schedule/a8dfb300/appointment/101260659/calendar/12216179/datetime/2026-12-19T15:30:00-06:00",
  "/schedule/a8dfb300/appointment/101260659/calendar/12216179/datetime/2026-12-19T17:10:00-06:00",
]);

const fullSchedule = [{ ...chessSlots[0], slotsAvailable: 0 }, chessSlots[1]];
const observed = buildEventsFromCatalog([chess], fullSchedule, beforeChess, 60, true).events;
assert.deepEqual(mergeEventAvailability(observed, openChess.slice(1), true).map(event => event.availability), ["sold-out", "bookable"]);
assert.deepEqual(mergeEventAvailability(observed, [], true).map(event => event.availability), ["sold-out", "closed"]);
assert.deepEqual(mergeEventAvailability(observed, [], false).map(event => event.availability), ["sold-out", "unconfirmed"]);
assert.deepEqual(mergeEventAvailability(observed, openChess, true).map(event => event.availability), ["sold-out", "bookable"]);

// Spot counts travel with each session, in the same order.
const now = new Date("2026-12-07T12:00:00Z");
const catalog = ACTIVITY_MANIFEST.filter(a => a.appointmentTypeId === 79006071 || a.appointmentTypeId === 98770334).map(activity => normalize({
  id: activity.appointmentTypeId, name: activity.acuityTitle, calendarIDs: activity.calendarIds,
  category: activity.city === "online" ? "Online" : "Chicago Classes", active: true, price: "55", description: "One ticket covers two people.",
}));
const slots: PublicClassSlot[] = [
  { appointmentTypeID: 79006071, calendarID: 12216179, time: "2026-12-12T17:30:00-0600", duration: 90, slotsAvailable: 2 },
  { appointmentTypeID: 79006071, calendarID: 12216179, time: "2026-12-12T15:30:00-0600", duration: 90, slotsAvailable: 6 },
  { appointmentTypeID: 79006071, calendarID: 12216179, time: "2026-12-12T19:30:00-0600", duration: 90, slotsAvailable: 0 },
  { appointmentTypeID: 79006071, calendarID: 12216179, time: "2026-12-12T10:30:00-0600", duration: 90, slotsAvailable: 4 },
];
const data = buildHomepageData(catalog, slots, now);
const dateNight = data.activities.find(a => a.appointmentTypeId === 79006071)!;
assert.deepEqual(dateNight.filterSessions, ["2026-12-12T10:30:00-0600", "2026-12-12T15:30:00-0600", "2026-12-12T17:30:00-0600"]);
assert.deepEqual(dateNight.filterSpots, [4, 6, 2]);

// Only bookable in-studio classes for the chosen studio appear.
assert.deepEqual(calendarActivities(data.activities, "chicago").map(a => a.appointmentTypeId), [79006071]);
assert.equal(calendarActivities(data.activities, "eugene").length, 0);

// Every session appears at its own studio-local time.
const sessions = calendarSessions(data.activities, "chicago");
assert.deepEqual(sessions.map(s => [s.date, s.start, s.spots]), [["2026-12-12", 630, 4], ["2026-12-12", 930, 6], ["2026-12-12", 1050, 2], ["2026-12-12", 1170, 0]]);
assert.match(sessionBookingUrl(sessions[1], "chicago"), /\/appointment\/79006071\/calendar\/12216179\/datetime\/2026-12-12T15%3A30%3A00-06%3A00/);
assert.ok(matchesCalendarQuery(dateNight, "Date night", []));
assert.ok(!matchesCalendarQuery(dateNight, "Painting", []));
assert.ok(matchesCalendarQuery(dateNight, "All workshops", ["wheel"]));

// The browser fixture builds a full, busy week from the real manifest.
const fixture = calendarFixture(now);
const week = calendarSessions(fixture.activities, "chicago").filter(s => s.date >= "2026-12-07" && s.date <= "2026-12-13");
assert.ok(week.length > 80, `expected a busy week, got ${week.length}`);
const saturday = week.filter(s => s.date === "2026-12-12");
assert.ok(saturday.length > 12, "a busy day fills more than one page");

const [open, , , full] = sessions;
const quiet = new Map([
  ["2026-12-12", sessions],
  ["2026-12-13", [full]],
  ["2026-12-14", [open]],
]);
assert.deepEqual(daysToShow(quiet, "2026-12-12", null), ["2026-12-12", "2026-12-14"]);
assert.deepEqual(daysToShow(quiet, "2026-12-12", "2026-12-13"), ["2026-12-13"]);
assert.deepEqual(daysToShow(quiet, "2026-12-12", "2026-12-12"), ["2026-12-12"]);
quiet.set("2026-12-12", [...sessions, open]);
assert.deepEqual(daysToShow(quiet, "2026-12-12", null), ["2026-12-12"]);
assert.deepEqual(daysToShow(new Map(), "2026-12-12", null), ["2026-12-12"]);

console.log("homepage calendar: ok");

assert.equal(buildHomepageData(catalog, null, now).activities.every(a => !a.calendarSlots?.length), true);
assert.equal(calendarSessions(buildHomepageData(null, slots, now).activities, "chicago").length, 0);
const wrongStudio = buildHomepageData(catalog, [{ ...slots[0], calendarID: 13582962 }], now);
assert.equal(calendarSessions(wrongStudio.activities, "chicago").length, 0);

assert.equal(new URL(sessionBookingUrl(sessions[1], "chicago")).searchParams.get("timezone"), "America/Chicago");

import { chicagoMonths, eventDateRange, eventDays, exclusiveEnd } from "../lib/chicagoDates";
const months = chicagoMonths(beforeChess);
assert.equal(months.length, 19);
assert.equal(exclusiveEnd(eventDateRange("2026-12-19", beforeChess)!.maxDate), "2026-12-20");
assert.equal(exclusiveEnd("2027-12-31"), "2028-01-01");
assert.equal(exclusiveEnd("2027-02-28"), "2027-03-01");
assert.deepEqual(months[12], { month: "2027-12", minDate: "2027-12-01", maxDate: "2027-12-31" });
for (const [index, range] of months.entries()) {
  if (index) assert.equal(addDays(months[index - 1].maxDate, 1), range.minDate);
  const offset = index % 12 >= 3 && index % 12 <= 10 ? "-0500" : "-0600";
  const time = range.maxDate + "T20:30:00" + offset;
  const session = buildEventsFromCatalog([chess], [{ ...fullSchedule[0], time, slotsAvailable: 3 }], beforeChess, eventDays(beforeChess)).events[0];
  assert.equal(session.slug, "acuity-101260659-" + addDays(range.maxDate, 1) + "-2030");
  assert.equal(eventDateRange(session.slug.slice(-15, -5), beforeChess)?.minDate, range.maxDate);
  assert.equal(Date.parse(decodeURIComponent(new URL(session.bookingUrl).pathname.split("/").pop()!)), Date.parse(time));
}

import { inStudioMonth } from "../lib/eventsAPI";
import { studioMonths } from "../lib/chicagoDates";
assert.equal(studioMonths("eugene", new Date("2027-01-01T07:00:00Z"))[0].month, "2026-12");
for (const [accountTime, pacificTime] of [
  ["2027-07-01T00:30:00-0500", "2027-06-30T22:30:00-07:00"],
  ["2028-01-01T01:30:00-0600", "2027-12-31T23:30:00-08:00"],
]) {
  const session = buildEventsFromCatalog([birdHouse], [{
    appointmentTypeID: 101444273, calendarID: 14868019, time: accountTime, duration: 90, slotsAvailable: 3,
  }], beforeChess, eventDays(beforeChess)).events[0];
  assert.ok(inStudioMonth(session, "eugene", pacificTime.slice(0, 7)));
  assert.ok(!inStudioMonth(session, "chicago", pacificTime.slice(0, 7)));
  assert.ok(!inStudioMonth(session, "eugene", accountTime.slice(0, 7)));
  assert.equal(session.streetAddress, "3295 Cross Street");
  assert.equal(decodeURIComponent(new URL(session.bookingUrl).pathname.split("/datetime/")[1]), pacificTime);
}

const pacificBird = buildEventsFromCatalog([birdHouse], [{
  appointmentTypeID: 101444273, calendarID: 14868019,
  time: "2027-01-10T17:00:00-0800", duration: 150, slotsAvailable: 5,
}], new Date("2027-01-09T12:00:00Z")).events[0];
assert.equal(pacificBird.slug, "acuity-101444273-2027-01-11-1900");
assert.equal(pacificBird.slug, eugeneEvents[0].slug);
assert.equal(pacificBird.bookingUrl, eugeneEvents[0].bookingUrl);

assert.equal(months.at(-1)?.maxDate, "2028-06-30");
assert.equal(chicagoMonths(new Date("2028-01-19T12:00:00Z")).at(-1)?.maxDate, "2029-07-31");
assert.equal(studioMonths("eugene", new Date("2027-08-01T15:00:00Z")).at(-1)?.maxDate, "2029-02-28");
assert.equal(eventDateRange("2028-07-02", beforeChess), undefined);
for (const [id, calendar, city] of [[120000001, 12216179, "Chicago"], [120000002, 14868019, "Eugene"]] as const) {
  const offering = normalize({id, name: "New Clay Workshop", category: city + " Classes", active: true, calendarIDs: [calendar], price: "45"});
  const slot = { appointmentTypeID: id, calendarID: calendar, time: "2028-02-29T18:00:00-0600", slotsAvailable: 7, duration: 120 };
  const discover = (item: typeof offering) => buildEventsFromCatalog([item], [slot], beforeChess, eventDays(beforeChess), true).events;
  assert.equal(discover(offering)[0].city, city);
  assert.equal(discover(offering)[0].slug, "acuity-" + id + "-2028-03-01-1800");
  assert.equal(discover({...offering, isPrivateSession:true}).length, 0);
}

// A four-week course has one enrollment date even when Acuity returns four lessons.
const febCourse = normalize({
  id: 101897840, name: "Chicago Beginner Wheel Throwing Series | February 2027", active: true,
  category: "Chicago Classes", type: "series", calendarIDs: [STUDIO_BOOKING_CALENDARS.chicago],
});
const febLessons = ["02", "09", "16", "23"].map(day => ({
  appointmentTypeID: 101897840, calendarID: STUDIO_BOOKING_CALENDARS.chicago,
  time: `2027-02-${day}T18:30:00-0600`, duration: 120, slotsAvailable: 10,
}));
const febData = buildHomepageData([febCourse], febLessons, new Date("2027-01-05T12:00:00Z"));
const febStarts = calendarSessions(febData.activities, "chicago");
assert.deepEqual(febStarts.map(session => session.date), ["2027-02-02"]);
assert.equal(sessionBookingUrl(febStarts[0], "chicago"), febStarts[0].activity.bookingUrl);
assert.equal(calendarSessions(buildHomepageData([febCourse], febLessons, new Date("2027-02-06T12:00:00Z")).activities, "chicago").length, 0);
