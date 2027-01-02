import assert from "node:assert/strict";
import { getAllEvents, eventCategory, eventLocationSchema } from "../lib/eventsAPI";
import { getCatalog } from "../lib/askccf/catalog";
import { bookingAppointmentIds, catalogBookingUrl, STUDIO_BOOKING_CALENDARS } from "../lib/booking";
import { eventTimeZone } from "../lib/locations";
import { DATE_NIGHT_PROFILE_PHOTOS } from "../lib/workshopPhotos";

async function main() {
  process.env.ACUITY_USER_ID = "test";
  process.env.ACUITY_API_KEY = "test";
  const tomorrow = new Date(Date.now() + 86_400_000);
  tomorrow.setUTCMilliseconds(0);
  const future = tomorrow.toISOString();
  const { chicago: chicagoCalendar, eugene: eugeneCalendar } = STUDIO_BOOKING_CALENDARS;
  const eugeneDateNightId = 91935746;
  const calendarPhoto = "https://cdn-s.acuityscheduling.com/appointmentType-thumb-1.jpeg?123";
  const types = [
    { id: eugeneDateNightId, name: "Eugene Date Night On The Wheel", active: true, category: "Eugene Classes", description: "Located at 1162 Lorella Ave Eugene OR 97401", price: "50", duration: 90, image: calendarPhoto, calendarIDs: [eugeneCalendar] },
    { id: 2, name: "Make a Clay Cauldron — Live Online", active: true, category: "Online Class Series", description: "Hand-build a decorative cauldron. No wheel needed.", price: "29" },
    { id: 3, name: "Alex’s Garden Of Life Party", active: true, category: "Chicago Classes" },
    { id: 4, name: "Private Event Pottery", active: true, category: "Chicago Classes" },
    { id: 5, name: "Chicago Mosaic Creations", active: true, category: "Chicago Classes", price: "30" },
    { id: 6, name: "Chicago Wheel Throwing", active: false, category: "Chicago Classes" },
    { id: 7, name: "Chicago Bonsai Workshop", active: true, category: "Chicago Classes", calendarIDs: [chicagoCalendar] },
  ];
  const slot = (id: number, calendarID: number = chicagoCalendar) => ({ appointmentTypeID: id, calendarID, time: future, duration: 90, slotsAvailable: 5 });
  const eugeneSlot = slot(eugeneDateNightId, eugeneCalendar);
  const wrongCalendarSlot = {
    ...slot(eugeneDateNightId, 13582962), time: new Date(tomorrow.getTime() + 3_600_000).toISOString(),
  };
  let calls = 0;
  globalThis.fetch = (async input => {
    calls++;
    const url = String(input);
    if (url.includes("appointment-types")) return new Response(JSON.stringify(types));
    assert.ok(url.includes("availability/classes?"));
    const params = new URL(url).searchParams;
    assert.equal(params.get("includePrivate"), "false");
    assert.equal(params.get("includeUnavailable"), "false");
    assert.ok(params.has("maxDate"), "schedule spans the requested date range");
    return new Response(JSON.stringify([
      eugeneSlot, eugeneSlot, wrongCalendarSlot, slot(2), slot(3), slot(4), { ...slot(5), slotsAvailable: 0 }, slot(6), slot(7),
    ]));
  }) as typeof fetch;
  const events = await getAllEvents(60);
  // The single 60-day request outlasted its time limit on the busy calendar, so
  // events now use the homepage's short, cached ranges: one catalog, eight of those.
  assert.equal(calls, 9, "all events require only the catalog and eight short schedule ranges");
  assert.deepEqual(events.map(event => event.appointmentTypeId).sort(), [2, 7, eugeneDateNightId],
    "private, inactive, sold-out, wrong-calendar, and duplicate sessions stay out of the feed");
  const eugene = events.find(event => event.city === "Eugene")!;
  assert.equal(eugene.imageUrl, DATE_NIGHT_PROFILE_PHOTOS.primary.path);
  assert.equal(eugene.streetAddress, "3295 Cross Street");
  assert.equal(eugene.postalCode, "97402");
  assert.doesNotMatch(eugene.description, /Lorella|97401/);
  assert.equal(eventTimeZone(eugene.city), "America/Los_Angeles");
  const url = new URL(eugene.bookingUrl);
  assert.equal(url.searchParams.get("appointmentTypeIds[]"), String(eugeneDateNightId));
  assert.equal(url.searchParams.get("calendarIds"), String(eugeneCalendar));
  assert.equal(url.searchParams.get("timezone"), eventTimeZone("Eugene"));
  assert.equal(Date.parse(decodeURIComponent(url.pathname.split("/datetime/")[1])), tomorrow.getTime());
  assert.ok(url.pathname.includes(`/appointment/${eugeneDateNightId}/calendar/${eugeneCalendar}/`));
  const online = events.find(event => event.city === "Virtual")!;
  assert.equal(online.streetAddress, "");
  assert.equal(online.category, "Handbuilding");
  assert.equal(eventLocationSchema(online)["@type"], "VirtualLocation");
  assert.equal(eventCategory("Paint Pottery - Chicago"), "Pottery Painting");
  assert.equal(eventCategory("Eugene Duck Soap holder"), "Handbuilding");
  const catalog = await getCatalog();
  const booking = catalogBookingUrl(catalog, "eugene", "date-night-wheel");
  assert.deepEqual(bookingAppointmentIds(booking), [String(eugeneDateNightId)]);
  assert.ok(new URL(booking).pathname.endsWith(`/calendar/${eugeneCalendar}`));
  console.log("Website repair checks passed: public events, local addresses, categories, and exact Acuity links.");
}
main();
