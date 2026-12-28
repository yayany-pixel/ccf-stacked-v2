import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { normalize, type PublicClassSlot } from "../lib/askccf/catalog";
import { bookingAppointmentIds, REGISTRATION_REVIEW_IDS, STUDIO_BOOKING_CALENDARS } from "../lib/booking";
import { ACTIVITY_MANIFEST, APPROVED_PHOTOS } from "../lib/homepage/manifest";
import { ACTIVITY_REGISTRY } from "../lib/activityRegistry";
import { getActivityPhotoForCity, getClassPhotoUrl } from "../lib/classPhotos";
import { COLLECTIONS } from "../lib/collections";
import { DATE_NIGHT_PROFILE_PHOTOS, FIRST_POTTERY_PHOTOS } from "../lib/workshopPhotos";
import { homepageClockTime } from "../lib/homepage/clock";
import { activitiesForCity, buildHomepageData, formatNextSession, priceLabel, matchesHomepageFilter, filterHomepageActivities, HOMEPAGE_FILTERS } from "../lib/homepage/data";
import { workshopCover } from "../lib/homepage/photos";

const now = new Date("2026-10-05T12:00:00Z");
const dateNight = ACTIVITY_REGISTRY["date-night-wheel"];
const { chicago: chicagoCalendar, eugene: eugeneCalendar } = STUDIO_BOOKING_CALENDARS;
for (const city of ["chicago", "eugene"] as const) {
  const photo = DATE_NIGHT_PROFILE_PHOTOS.primary;
  assert.equal(getActivityPhotoForCity(dateNight, city).path, photo.path);
  assert.equal(getClassPhotoUrl(dateNight.destinations[city]!.appointmentTypeId), photo.path);
  assert.equal(getActivityPhotoForCity(ACTIVITY_REGISTRY["beginner-wheel"], city).path, FIRST_POTTERY_PHOTOS[city].path);
}
assert.notEqual(getClassPhotoUrl(94930972), DATE_NIGHT_PROFILE_PHOTOS.primary.path);
assert.equal(dateNight.secondaryImage?.path, DATE_NIGHT_PROFILE_PHOTOS.secondary.path);
assert.ok(existsSync(`public${DATE_NIGHT_PROFILE_PHOTOS.secondary.path}`));
for (const id of [96649100, 98845998]) {
  const listing = ACTIVITY_MANIFEST.find(item => item.appointmentTypeId === id)!;
  assert.equal(getClassPhotoUrl(id), "/images/cobalt-clay/charcuterie-divided-platter.webp");
  assert.equal(workshopCover(listing).path, getClassPhotoUrl(id));
}
assert.equal(getClassPhotoUrl(101142705), "/images/classes/spring-blossoms-chicago.webp");
for (const photo of [
  ...Object.values(ACTIVITY_REGISTRY).map(activity => activity.image),
  ...COLLECTIONS.map(collection => collection.coverPhoto),
]) {
  assert.ok(photo.alt && existsSync(`public${photo.path}`), photo.path);
}
const catalog = ACTIVITY_MANIFEST.map(activity => normalize({
  id: activity.appointmentTypeId,
  name: activity.acuityTitle,
  calendarIDs: activity.city === "chicago" || activity.city === "eugene"
    ? [STUDIO_BOOKING_CALENDARS[activity.city]] : activity.calendarIds,
  category: activity.city === "online" ? "Online" : activity.city === "eugene" ? "Eugene Classes" : "Chicago Classes",
  active: true,
  price: activity.city === "eugene" ? "50" : "55",
  description: activity.key.includes("date-night-wheel") ? "One ticket covers two people." : "",
}));
const slots: PublicClassSlot[] = [
  { appointmentTypeID: 95588506, calendarID: chicagoCalendar, time: "2026-10-06T18:00:00-0500", duration: 90, slotsAvailable: 5 },
  { appointmentTypeID: 96657402, calendarID: eugeneCalendar, time: "2026-10-07T18:00:00-0700", duration: 90, slotsAvailable: 3 },
  { appointmentTypeID: 95588506, calendarID: eugeneCalendar, time: "2026-10-05T13:00:00-0700", duration: 90, slotsAvailable: 3 },
  { appointmentTypeID: 95588506, calendarID: chicagoCalendar, time: "2026-10-05T13:00:00-0500", duration: 90, slotsAvailable: 0 },
  { appointmentTypeID: 95588506, calendarID: chicagoCalendar, time: "2026-10-04T18:00:00-0500", duration: 90, slotsAvailable: 5 },
];
const data = buildHomepageData(catalog, slots, now);
const chicago = activitiesForCity(data.activities, "chicago");
const eugene = activitiesForCity(data.activities, "eugene");
for (const [city, activities] of [["chicago", chicago], ["eugene", eugene]] as const) {
  const listing = activities.find(activity => activity.appointmentTypeId === dateNight.destinations[city]?.appointmentTypeId);
  assert.ok(listing, `Date Night on the Wheel must have a ${city} card`);
  assert.equal(workshopCover(listing).path, DATE_NIGHT_PROFILE_PHOTOS.primary.path);
  assert.equal(listing.secondaryImage?.path, DATE_NIGHT_PROFILE_PHOTOS.secondary.path);
}
const firstSpin = chicago.find(activity => activity.key === "chicago-kids-wheel-throwing");
assert.ok(firstSpin?.bookingUrl);
assert.match(new URL(firstSpin.bookingUrl).pathname, new RegExp(`/appointment/101143700/calendar/${chicagoCalendar}$`));
assert.equal(firstSpin?.detailUrl, "/workshops/chicago/first-spin");
assert.equal(getClassPhotoUrl(101143700), "/images/classes/chicago-kids-wheel-hands.webp");
assert.ok(!eugene.some(activity => activity.key === firstSpin?.key));
// Ordinary catalog prices must never create invented discounts or sale badges.
assert.ok(data.activities.every(activity => activity.formerPrice === null));
assert.ok(data.activities.every(activity => activity.flashSale === false && activity.flashSaleLabel === null));
assert.deepEqual(chicago.slice(0, 10).map(activity => activity.appointmentTypeId), [79006071, 79186725, 79181599, 95588506, 79006616, 94782793, 96649100, 98548612, 94782668, 79188019]);
assert.deepEqual(eugene.slice(0, 3).map(activity => activity.appointmentTypeId), [91935746, 90210750, 96657402]);
assert.ok(eugene.some(activity => activity.appointmentTypeId === 89287658));
const unverifiedEugeneClass = eugene.find(activity => activity.appointmentTypeId === 92719951);
assert.equal(unverifiedEugeneClass?.bookingUrl, null);
assert.equal(unverifiedEugeneClass?.availabilityState, "unavailable");
assert.ok(!eugene.some(activity => activity.city === "chicago"));
assert.ok(!chicago.some(activity => activity.appointmentTypeId === 96113161));
assert.equal(new Set(ACTIVITY_MANIFEST.map(activity => activity.key)).size, ACTIVITY_MANIFEST.length);
assert.equal(new Set(ACTIVITY_MANIFEST.map(activity => activity.appointmentTypeId)).size, ACTIVITY_MANIFEST.length);
assert.equal(APPROVED_PHOTOS.length, 50);
for (const photo of APPROVED_PHOTOS) {
  assert.ok(existsSync(`public${photo.path}`), photo.filename);
  assert.ok(photo.width > 0 && photo.height > 0 && photo.alt && photo.focalPosition && photo.driveFileId);
}
for (const activity of [...chicago, ...eugene]) {
  const id = String(activity.appointmentTypeId);
  if (REGISTRATION_REVIEW_IDS.has(id)) {
    assert.equal(activity.bookingUrl, null);
    continue;
  }
  assert.ok(activity.bookingUrl, `${activity.key} needs a verified booking link`);
  const destination = new URL(activity.bookingUrl);
  assert.equal(destination.hostname, "colorcocktailfactory.as.me");
  const calendar = activity.city === "chicago" || activity.city === "eugene" ? STUDIO_BOOKING_CALENDARS[activity.city] : undefined;
  if (activity.bookingVariantIds && activity.bookingVariantIds.length > 1) {
    assert.deepEqual(destination.searchParams.getAll("appointmentTypeIds[]"), activity.bookingVariantIds.map(String));
    assert.equal(destination.searchParams.get("calendarIds"), String(calendar));
  } else {
    const path = calendar ? `/appointment/${id}/calendar/${calendar}` : `/appointment/${id}`;
    assert.ok(destination.pathname.endsWith(path), `${activity.key} must book its own offering and studio`);
  }
  assert.ok(activity.calendarIds.length > 0);
  assert.ok(activity.formerPrice === null || (activity.formerPrice.amount > 0 && typeof activity.formerPrice.evidence === "string"));
}
assert.equal(priceLabel(chicago[4]), "$55 per ticket");
assert.equal(priceLabel(eugene[3]), "$50 per person");
assert.equal(priceLabel(chicago[0]), "$55 for two");
assert.equal(chicago[3].nextAvailability, "2026-10-06T18:00:00-0500");
assert.equal(eugene[2].nextAvailability, "2026-10-07T18:00:00-0700");
assert.match(formatNextSession(chicago[3], now), /Oct 6.*6:00 PM CDT/);
assert.match(formatNextSession(eugene[2], now), /Oct 7.*6:00 PM PDT/);
assert.match(formatNextSession({ ...chicago[0], nextAvailability: "2026-11-01T06:30:00Z" }, now), /1:30 AM CDT/);
assert.match(formatNextSession({ ...chicago[0], nextAvailability: "2026-11-01T07:30:00Z" }, now), /1:30 AM CST/);
assert.equal(formatNextSession(chicago[0], new Date("2026-10-20")), "View upcoming dates");
assert.equal(formatNextSession({ ...chicago[0], nextAvailability: "not-a-date" }, now), "View upcoming dates");
const offline = buildHomepageData(null, null, now);
assert.equal(activitiesForCity(offline.activities, "chicago")[0].bookingUrl, null);
assert.ok(offline.activities.every(activity => activity.currentPrice === null && activity.nextAvailability === null));
const unavailable = buildHomepageData(catalog, null, now);
assert.equal(unavailable.activities.find(activity => activity.appointmentTypeId === 95588506)?.availabilityState, "unavailable");
const empty = buildHomepageData(catalog, [], now);
assert.equal(empty.activities.find(activity => activity.appointmentTypeId === 95588506)?.availabilityState, "empty-window");
assert.equal(formatNextSession(empty.activities[0], now), "View upcoming dates");
const removed = buildHomepageData(catalog.filter(activity => activity.id !== "95588506"), slots, now);
assert.ok(!activitiesForCity(removed.activities, "chicago").some(activity => activity.appointmentTypeId === 95588506));
const wrongCity = buildHomepageData(catalog.map(activity => activity.id === "95588506" ? { ...activity, location: "eugene" as const } : activity), slots, now);
assert.ok(!activitiesForCity(wrongCity.activities, "chicago").some(activity => activity.appointmentTypeId === 95588506));

const terrariumCatalog = normalize({
  id: 79189013,
  name: "Terrarium Workshop",
  category: "Chicago Classes",
  calendarIDs: [chicagoCalendar, eugeneCalendar],
  active: true,
  price: "35.00",
});
const chicagoTerrariumSlot = { appointmentTypeID: 79189013, calendarID: chicagoCalendar, time: "2026-10-07T13:00:00-0500", duration: 90, slotsAvailable: 5 };
const eugeneTerrariumSlot = { ...chicagoTerrariumSlot, calendarID: eugeneCalendar, time: "2026-10-06T13:00:00-0700" };
const terrariumData = buildHomepageData([terrariumCatalog], [eugeneTerrariumSlot, chicagoTerrariumSlot], now);
const terrariumCard = filterHomepageActivities(activitiesForCity(terrariumData.activities, "chicago"), "Plants")
  .find(activity => activity.key === "chicago-terrarium");
assert.equal(terrariumCard?.offeringState, "active");
assert.equal(terrariumCard.currentPrice, 35);
assert.deepEqual(terrariumCard.upcomingSessions, [chicagoTerrariumSlot.time]);
assert.ok(terrariumCard.bookingUrl);
assert.ok(new URL(terrariumCard.bookingUrl).pathname.endsWith(`/appointment/79189013/calendar/${chicagoCalendar}`));

assert.notEqual(ACTIVITY_MANIFEST.find(activity => activity.key === "chicago-date-night-wheel")?.appointmentTypeId, ACTIVITY_MANIFEST.find(activity => activity.key === "chicago-date-night-handbuilding")?.appointmentTypeId);
assert.equal(ACTIVITY_MANIFEST.find(activity => activity.appointmentTypeId === 97020385)?.title, "VIP Date Night Painting");
assert.equal(chicago.find(activity => activity.mode === "online")?.appointmentTypeId, 98770334);
console.log("Homepage checks passed: complete image inventory, exact mappings, city isolation, ticket units, timezone/DST, inactive offerings, outages, and empty availability.");

const lamp = chicago.filter(activity => /Turkish.*Lamp/i.test(activity.title));
assert.equal(lamp.length, 1);
assert.deepEqual(lamp[0].bookingVariantIds, [95416771, 79374537, 95894050]);
assert.equal(lamp[0].analyticsContentId, "activity:turkish-lamp");
const varied = data.activities.map(activity => activity.appointmentTypeId === 95894050 ? { ...activity, currentPrice: 110, priceUnit: "for two" as const } : activity);
assert.equal(priceLabel(activitiesForCity(varied, "chicago").find(activity => activity.key === "chicago-turkish-lamp")!), "From $55");
const unpricedLamp = data.activities.map(activity => [95416771, 79374537, 95894050].includes(activity.appointmentTypeId) ? { ...activity, currentPrice: null } : activity);
assert.equal(priceLabel(activitiesForCity(unpricedLamp, "chicago").find(activity => activity.key === "chicago-turkish-lamp")!), "See price at checkout");
const remainingLamp = activitiesForCity(data.activities.map(activity => [95416771, 79374537].includes(activity.appointmentTypeId) ? { ...activity, offeringState: "inactive" as const } : activity), "chicago").find(activity => activity.key === "chicago-turkish-lamp")!;
assert.deepEqual(bookingAppointmentIds(remainingLamp.bookingUrl!), ["95894050"]);
assert.equal(remainingLamp.analyticsContentId, "95894050");
const fallbackLamps = activitiesForCity(offline.activities, "chicago").filter(activity => /Turkish.*Lamp/i.test(activity.title));
assert.ok(fallbackLamps.length > 0 && fallbackLamps.every(activity => !activity.bookingUrl));

// Enrichment uses verified catalog fields, keeps all-order intact, and filters groups.
const enriched = buildHomepageData(catalog.map(item => ({...item, durationMinutes: 90, description: 'Materials for this workshop are included.', pickupNotes: ['Collect fired pieces later.']})), slots, now);
assert.equal(enriched.activities[0].durationMinutes, 90);
assert.equal(enriched.activities[0].listingDescription, 'Materials for this workshop are included.');
assert.equal(offline.activities[0].listingDescription, null);
assert.deepEqual(offline.activities[0].upcomingSessions, []);
assert.deepEqual(enriched.activities[0].upcomingSessions, ['2026-10-06T18:00:00-0500']);
assert.equal(lamp[0].bookingVariants?.length, 3);
assert.equal(lamp[0].listingDescription, null);
assert.ok(matchesHomepageFilter(lamp[0], 'Date night'));
assert.ok(matchesHomepageFilter(lamp[0], 'Glass & lamps'));
assert.ok(!matchesHomepageFilter(lamp[0], 'Pottery'));
assert.ok(chicago.filter(activity => matchesHomepageFilter(activity, 'Online')).every(activity => activity.mode === 'online'));
assert.deepEqual(chicago.filter(activity => matchesHomepageFilter(activity, 'All workshops')), chicago);

// Under $40 filter ranks valid ticket prices below $40 ascending, and 21+ Adults Only filters age-restricted workshops.
assert.ok(HOMEPAGE_FILTERS.includes('Under $40'));
assert.ok(HOMEPAGE_FILTERS.includes('21+ Adults Only'));
const priced = chicago.slice(0, 9).map((activity, index) => ({ ...activity, currentPrice: [90, null, 0, 30, 15, 20, 10, NaN, -5][index] }));
const originalKeys = priced.map(activity => activity.key);
assert.deepEqual(filterHomepageActivities(priced, 'Under $40').map(activity => activity.currentPrice), [0, 10, 15, 20, 30]);
assert.deepEqual(priced.map(activity => activity.key), originalKeys);
assert.deepEqual(filterHomepageActivities(priced, 'All workshops'), priced);
assert.deepEqual(filterHomepageActivities(activitiesForCity(offline.activities, 'chicago'), 'Under $40'), []);
assert.equal(filterHomepageActivities(priced.slice(3, 5), 'Under $40').length, 2);
const cheapLamp = { ...lamp[0], currentPrice: 5 };
assert.equal(filterHomepageActivities([...priced, cheapLamp], 'Under $40')[1].key, cheapLamp.key);
assert.ok(filterHomepageActivities(eugene, 'Under $40').every(activity => activity.city === 'eugene' || activity.city === 'online'));

// 21+ Adults Only filter test
const adultWorkshop = { ...chicago[0], minimumAge: 21, adultThemed: true };
const allAgesWorkshop = { ...chicago[1], minimumAge: undefined, adultThemed: false };
const adultFiltered = filterHomepageActivities([adultWorkshop, allAgesWorkshop], '21+ Adults Only');
assert.equal(adultFiltered.length, 1);
assert.equal(adultFiltered[0].key, adultWorkshop.key);

console.log('Under $40 and 21+ filter checks passed: prices under $40 ascending, grouped workshops, 21+ restriction, city isolation, and catalog order.');

// Device wall-clock errors must not move verified sessions outside date windows.
const checkedAt = "2026-12-04T22:40:00Z";
const serverTime = Date.parse(checkedAt);
const nextClass = serverTime + 2 * 3600000;
for (const deviceTime of [Date.parse("2026-10-01T00:00:00Z"), Date.parse("2027-01-01T00:00:00Z")]) {
  const anchoredTime = homepageClockTime(checkedAt, 60000, deviceTime);
  assert.equal(anchoredTime, serverTime + 60000);
  assert.ok(nextClass > anchoredTime && nextClass <= anchoredTime + 48 * 3600000);
  assert.match(formatNextSession({ ...chicago[0], nextAvailability: new Date(nextClass).toISOString() }, new Date(anchoredTime)), /Dec 4/);
}
assert.ok(nextClass <= homepageClockTime(checkedAt, 3 * 3600000, 0));
assert.equal(homepageClockTime("invalid", 60000, 123456789), 123456789);
assert.equal(homepageClockTime(checkedAt, -60000, 0), serverTime);
assert.equal(homepageClockTime("2026-12-04T23:00:00Z", 0, 0), Date.parse("2026-12-04T23:00:00Z"));
console.log("Homepage clock checks passed: wrong device clocks, elapsed sessions, refreshed anchor, and invalid timestamp fallback.");
