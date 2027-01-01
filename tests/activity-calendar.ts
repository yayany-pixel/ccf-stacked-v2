import assert from "node:assert/strict";
import { activitySources, eugeneSources } from "../lib/activityCalendarSources";
import { activityTimes, directCalendarUrl, groupTimes, matchingActivities, type ActivityTime } from "../lib/activitySchedule";
import { appointmentBookingUrl, appointmentGroupBookingUrl, bookingAppointmentIds, STUDIO_BOOKING_CALENDARS, STUDIO_KIT_CALENDARS } from "../lib/booking";
import type { HomepageActivity, HomepageData } from "../lib/homepage/types";
import type { ActivityPricing } from "../lib/pricing";

const { chicago, eugene } = STUDIO_BOOKING_CALENDARS;
const online = 4567;
const checkedAt = "2027-03-01T12:00:00Z";
const now = Date.parse(checkedAt);
const slot = (time: string, spots = 4, calendarId: number = chicago) => ({ time, spots, calendarId });
function activity(id: number, title: string, overrides: Partial<HomepageActivity> = {}): HomepageActivity {
  return {
    key: String(id), appointmentTypeId: id, title, acuityTitle: title, description: "",
    city: "chicago", mode: "in-person", calendarIds: [chicago], bookingUrl: appointmentBookingUrl(id),
    eligibility: "ready", offeringState: "active", availabilityState: "available", verifiedAt: checkedAt,
    adultThemed: false, ageRestriction: null, beginnerFriendly: true, byob: null, priority: 1,
    currentPrice: 55, priceUnit: "per person", priceEvidence: null, formerPrice: null,
    nextAvailability: null, image: null, detailUrl: null, reviewNote: null, ...overrides,
  };
}
function data(...activities: HomepageActivity[]): HomepageData {
  return { activities, checkedAt, availabilityWindowDays: 31, catalogState: "verified", availabilityState: "verified" };
}
function checkLink(session: ActivityTime, calendar: number, local: string, zone: string) {
  const url = new URL(session.url);
  const id = session.activity.appointmentTypeId;
  assert.equal(url.origin, "https://colorcocktailfactory.as.me");
  assert.ok(decodeURIComponent(url.pathname).endsWith(`/appointment/${id}/calendar/${calendar}/datetime/${local}`));
  assert.equal(url.searchParams.get("timezone"), zone);
  assert.equal(url.searchParams.get("appointmentTypeIds[]"), String(id));
  assert.equal(url.searchParams.get("calendarIds"), String(calendar));
  assert.equal(Date.parse(local), session.ms);
  assert.equal(local.slice(0, 10), session.date);
}

// Category registry entries share a placeholder wheel ID. Only their actual classes belong here.
const wheel = activity(79006616, "Wheel Throwing for Beginners", { category: "Wheel throwing" });
const classes = [
  wheel, activity(10, "Make a Vase", { category: "Handbuilding" }),
  activity(11, "Watercolour Club", { category: "Painting" }),
  activity(12, "Canvas Studio", { category: "Painting" }),
  activity(13, "Family Sketchbook", { kidsFamily: true }),
  activity(14, "Teen Drawing", { kidsFamily: true }),
  activity(15, "Watercolor at Night", { category: "Painting", minimumAge: 21 }),
  activity(16, "Pottery Painting", { category: "Pottery painting" }),
  activity(17, "Watercolor", { category: "Painting", city: "eugene" }),
  activity(18, "Gouache", { category: "Painting", mode: "online" }),
];
for (const [slug, ids] of Object.entries({
  handbuilding: [10], painting: [11, 12], "paper-pigment": [11], "parent-and-me": [13],
})) {
  const sources = activitySources(slug);
  assert.deepEqual(sources, [{ city: "chicago", group: slug }, { city: "eugene", group: slug }]);
  assert.deepEqual(matchingActivities(classes, sources[0]).map(a => a.appointmentTypeId), ids, slug);
}
for (const slug of ["private-parties", "gift-cards", "glass-blowing", "unknown-class"]) {
  assert.deepEqual(activitySources(slug), []);
}
assert.deepEqual(activitySources("turkish-lamp").map(s => [s.city, s.offerings?.map(o => o.id)]),
  [["chicago", [95416771, 79374537, 95894050]]]);
assert.deepEqual(eugeneSources("painting", undefined, [{ slug: "paper-pigment" }, { slug: "unknown" }]),
  [{ city: "eugene", offerings: [{ id: 99397491 }, { id: 94932997 }],
    fallback: appointmentGroupBookingUrl([99397491,94932997], eugene) }]);
assert.deepEqual(eugeneSources("painting", undefined, []), []);

// A resolved destination overrides the registry ID. The title and city must still agree.
const pricing: ActivityPricing = {
  displayPrice: "$55", hasSaleBadge: false, wasPrice: null,
  destinations: { chicago: { city: "chicago", appointmentTypeId: 20, verifiedTitle: "Moss & Ferns",
    bookingUrl: appointmentBookingUrl(20, chicago), currentPrice: 55, priceUnit: "per person",
    wasPrice: null, formattedPrice: "$55" } },
};
const [source] = activitySources("terrarium", pricing, "chicago");
assert.equal(source.fallback, pricing.destinations.chicago!.bookingUrl);
const terrarium = activity(20, "Moss and Ferns — Chicago", { calendarSlots: [
  slot("2027-03-14T20:00:00Z", 2), slot("2027-03-07T21:00:00Z", 0), slot("2027-03-14T18:00:00Z", 0),
  slot("2027-03-10T18:00:00Z", 4, eugene), slot(checkedAt), slot("2027-04-01T12:00:01Z"), slot("invalid"),
] });
assert.deepEqual(matchingActivities([
  terrarium, { ...terrarium, appointmentTypeId: 21 }, { ...terrarium, acuityTitle: "Another Class" },
  { ...terrarium, city: "eugene" }, { ...terrarium, bookingUrl: null },
  { ...terrarium, offeringState: "inactive" }, { ...terrarium, eligibility: "needs-review" },
], source), [terrarium]);
const catalog = data(terrarium);
assert.deepEqual(activityTimes({ ...catalog, catalogState: "unavailable" }, source, now), []);
assert.deepEqual(activityTimes({ ...catalog, availabilityState: "unavailable" }, source, now), []);
const studio = activityTimes(catalog, source, now);
assert.deepEqual(studio.map(s => [s.date, s.start, s.spots]), [
  ["2027-03-07", 900, 0], ["2027-03-14", 780, 0], ["2027-03-14", 900, 2],
]);
checkLink(studio[0], chicago, "2027-03-07T15:00:00-06:00", "America/Chicago");
checkLink(studio[2], chicago, "2027-03-14T15:00:00-05:00", "America/Chicago");
const seasonal = activityTimes(catalog, { ...source, later: [
  { id: 20, slots: [slot("2027-05-16T18:00:00Z", 4), slot("2027-05-16T17:00:00Z", 3, eugene)] },
  { id: 21, slots: [slot("2027-05-15T17:00:00Z", 1)] },
] }, now);
assert.deepEqual(seasonal.map(s => s.date), [...studio.map(s => s.date), "2027-05-16"]);
checkLink(seasonal[3], chicago, "2027-05-16T13:00:00-05:00", "America/Chicago");
const grouped = groupTimes(studio);
assert.deepEqual(grouped.dates, ["2027-03-07", "2027-03-14"]);
assert.deepEqual(grouped.soldOut, ["2027-03-07"]);
assert.equal(grouped.first, "2027-03-14");
assert.deepEqual(grouped.byDay.get(grouped.first), studio.slice(1));
assert.equal(groupTimes(studio.slice(0, 2)).first, "2027-03-07");
assert.equal(groupTimes([]).first, undefined);

// The same instant belongs to different dates in Eugene and on the online calendar.
const midnight = "2027-03-16T00:30:00-0500";
const localClass = activity(30, "Terrarium", { city: "eugene", calendarIds: [eugene],
  calendarSlots: [slot(midnight, 1, eugene), slot(midnight, 2, chicago)] });
const remoteClass = activity(31, "Online Terrarium", { city: "online", mode: "online", calendarIds: [online],
  calendarSlots: [slot("2027-03-21T20:00:00Z", 3, online), slot(midnight, 0, online),
    slot(midnight, 1, chicago), slot(midnight, -1, online), slot(checkedAt, 2, online)] });
const mixed = data(localClass, remoteClass);
const pacific = activityTimes(mixed, eugeneSources("terrarium", 30)[0], now);
assert.deepEqual(pacific.map(s => s.start), [1350]);
checkLink(pacific[0], eugene, "2027-03-15T22:30:00-07:00", "America/Los_Angeles");
const remoteSource = { city: "online" as const, offerings: [{ id: 31 }] };
const remote = activityTimes(mixed, remoteSource, now);
assert.deepEqual(remote.map(s => [s.start, s.spots]), [[30, 0], [900, 3]]);
checkLink(remote[0], online, "2027-03-16T00:30:00-05:00", "America/Chicago");
assert.equal(groupTimes(remote).first, "2027-03-21");

// A series is sold as one enrollment, never as a later individual lesson.
const series = data({ ...remoteClass, isSeries: true, calendarSlots: remoteClass.calendarSlots!.slice(0, 2) });
const enrollment = activityTimes(series, remoteSource, now);
assert.deepEqual(enrollment.map(s => [s.date, s.url]), [["2027-03-16", remoteClass.bookingUrl]]);
assert.deepEqual(activityTimes(series, remoteSource, Date.parse(midnight)), []);

// Direct entry must work before the calendar request and stay scoped after refresh.
assert.equal(directCalendarUrl(matchingActivities(catalog.activities, source)), source.fallback);
assert.equal(directCalendarUrl([localClass]), appointmentBookingUrl(30, eugene));
assert.equal(directCalendarUrl([remoteClass]), remoteClass.bookingUrl);
assert.equal(directCalendarUrl([]), undefined);
assert.equal(directCalendarUrl([{ ...terrarium, offeringState: "inactive" }]), undefined);
assert.equal(directCalendarUrl([{ ...terrarium, bookingUrl: null }]), undefined);
assert.equal(directCalendarUrl([{ ...terrarium, calendarIds: [eugene] }]), undefined);
assert.equal(directCalendarUrl([terrarium, localClass]), undefined);
const kit = activity(41, "Studio kit", { calendarIds: [STUDIO_KIT_CALENDARS.chicago] });
assert.equal(directCalendarUrl([kit]), appointmentBookingUrl(41, STUDIO_KIT_CALENDARS.chicago));
assert.equal(directCalendarUrl([terrarium, kit]), undefined);
const paintings = directCalendarUrl(matchingActivities(classes, activitySources("painting")[0]))!;
assert.deepEqual(bookingAppointmentIds(paintings), ["11", "12"]);
assert.equal(new URL(paintings).searchParams.get("calendarIds"), String(chicago));
const lamps = [95416771, 79374537, 95894050].map(id => activity(id, "Lamp"));
assert.deepEqual(bookingAppointmentIds(directCalendarUrl(lamps)!), lamps.map(a => String(a.appointmentTypeId)));
const watercolors = eugeneSources("paper-pigment", undefined,
  [{slug: "saturday-watercolor-club"}, {slug: "date-night-watercolor"}])[0];
assert.deepEqual(bookingAppointmentIds(watercolors.fallback!), ["99397491", "94932997"]);
assert.equal(new URL(watercolors.fallback!).searchParams.get("calendarIds"), String(eugene));

console.log("activity calendar: ok");
