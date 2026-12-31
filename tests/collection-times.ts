import assert from "node:assert/strict";
import { normalize } from "../lib/askccf/catalog";
import { STUDIO_BOOKING_CALENDARS, STUDIO_KIT_CALENDARS } from "../lib/booking";
import { formatEventGridDate, formatListedEvent } from "../lib/eventListing";
import { buildEventsFromCatalog } from "../lib/eventsAPI";

const { chicago, eugene } = STUDIO_BOOKING_CALENDARS;
const kit = STUDIO_KIT_CALENDARS.chicago;

// Acuity can express both studios' events in the account's Central time.
// The card must show the local day and clock used by the checkout link.
const cases = [
  [chicago, "2026-12-31T17:30:00-0600", "Thu, Dec 31 at 5:30 PM CST"],
  [chicago, "2026-12-30T20:00:00-0600", "Wed, Dec 30 at 8:00 PM CST"],
  [eugene, "2027-01-01T00:30:00-0600", "Thu, Dec 31 at 10:30 PM PST"],
  [kit, "2027-01-16T19:00:00-0600", "Sat, Jan 16 at 7:00 PM CST / 5:00 PM PST"],
  [kit, "2027-01-17T00:30:00-0600", "Sun, Jan 17 at 12:30 AM CST / Sat, Jan 16 at 10:30 PM PST"],
  [chicago, "2027-03-14T19:00:00-0500", "Sun, Mar 14 at 7:00 PM CDT"],
  [eugene, "2027-03-14T19:00:00-0700", "Sun, Mar 14 at 7:00 PM PDT"],
] as const;

for (const [calendarID, time, label] of cases) {
  const now = new Date(Date.parse(time) - 21 * 86_400_000);
  const id = 123456789;
  const category = calendarID === eugene ? "Eugene Classes" : calendarID === kit ? "Online Class Series" : "Chicago Classes";
  const workshop = normalize({ id, name: "Pottery Date Night", category, calendarIDs: [calendarID],
    price: "55", duration: 90, type: "class", active: true });
  const { events } = buildEventsFromCatalog([workshop], [
    { appointmentTypeID: id, calendarID, time, slotsAvailable: 4, duration: 90 },
  ], now);
  assert.equal(events.length, 1, time);
  const [event] = events;
  const checkout = decodeURIComponent(new URL(event.bookingUrl).pathname.split("/datetime/")[1]);
  assert.equal(Date.parse(checkout), Date.parse(event.startDate), label);
  assert.equal(formatEventGridDate(event), label);
  assert.equal(formatListedEvent(event, now).gridDate, label);
}
console.log("Collection and event times match Acuity across both studios, online kits and daylight saving time.");
