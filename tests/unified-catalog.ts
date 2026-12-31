import { eugeneHomepageCards } from "../lib/homepage/eugene";
import { compareHomepagePopularity, homepageShelfCards } from "../lib/homepage/popularity";
import { ACTIVITY_MANIFEST } from "../lib/homepage/manifest";
import { workshopCover } from "../lib/homepage/photos";
import assert from "node:assert/strict";
import { getActivityDetailBySlug } from "../lib/activityRegistry";
import { normalize, type PublicClassSlot } from "../lib/askccf/catalog";
import { activitiesForCity, buildHomepageData, formatNextSession, isPublicWorkshop, priceLabel } from "../lib/homepage/data";
import { featuredClasses } from "../lib/homepage/featured";
import { narrowHomepageVariants } from "../lib/homepage/selection";
import { buildEventsFromCatalog, eventImageSchema } from "../lib/eventsAPI";
import { CAT_VASE_COVER, DATE_NIGHT_PROFILE_PHOTOS, WHEEL_VASE_PHOTOS } from "../lib/workshopPhotos";
import { bookingAppointmentIds, appointmentBookingUrl, appointmentGroupBookingUrl, resolveCatalogAppointment, catalogAppointmentBookingUrl, cityBookingUrl } from "../lib/booking";
const now = new Date("2026-12-06T18:00:00Z");
const item = (id: number, name: string, more: Record<string, unknown> = {}) => normalize({ id, name, active:true, type:"class", category:"Chicago Classes", calendarIDs:[12216179], price:"35", duration:90, description:"Make something with clay.", ...more });
const fresh = item(123456789, "Brand New Clay Project");
const unscheduled = item(123456790, "Brand New Glass Class", { image:"https://cdn-s.acuityscheduling.com/appointmentType-thumb-123456790.jpg", price:"49.50" });
const glass = item(79183146, "Glass Fusion - Chicago", { price:"55", description:"One ticket covers two people." });
const privateClass = item(123456791, "Private Sessions", { category:"Private Sessions" });
const privateEvent = item(123456792, "UIC Water Color Event");
const flash = item(96113161, "FLASH SALE BEGINNERS WHEEL THROWING", {price:"15"});
const renamed = item(94782668, "Wheel Throwing: New Cup Workshop", { price:"25" });
const kids = item(101143700, "First Spin | Kids' Wheel Throwing (Chicago)", { price:"45" });
const slots: PublicClassSlot[] = [
  { appointmentTypeID:123456789, calendarID:12216179, time:"2026-12-07T18:00:00-0600", duration:90, slotsAvailable:5 },
  { appointmentTypeID:123456789, calendarID:14868019, time:"2026-12-07T18:00:00-0800", duration:90, slotsAvailable:5 },
  { appointmentTypeID:123456790, calendarID:12216179, time:"2026-12-08T18:00:00-0600", duration:90, slotsAvailable:0 },
  { appointmentTypeID:79183146, calendarID:12216179, time:"2026-12-09T18:00:00-0600", duration:120, slotsAvailable:4 },
];
const catalog = [fresh, unscheduled, glass, privateClass, privateEvent, flash, renamed, kids, fresh];
const home = buildHomepageData(catalog, slots, now);
const cards = activitiesForCity(home.activities, "chicago");
const byId = new Map(cards.map(card => [card.appointmentTypeId, card]));
assert.equal(cards.length, 5);
assert.equal(byId.get(123456789)?.image?.path, "/images/workshop-placeholder.svg");
assert.equal(byId.get(123456789)?.bookingUrl, "https://colorcocktailfactory.as.me/schedule/a8dfb300/appointment/123456789/calendar/12216179");
assert.equal(byId.get(123456789)?.detailUrl, "/workshops/chicago/class-123456789");
assert.deepEqual(byId.get(123456789)?.upcomingSessions, ["2026-12-07T18:00:00-0600"]);
assert.equal(byId.get(123456790)?.availabilityState, "empty-window");
assert.equal(byId.get(123456790)?.currentPrice, 49.5);
assert.match(byId.get(123456790)?.image?.path ?? "", /appointmentType-thumb-123456790/);
assert.equal(byId.get(79183146)?.priceUnit, "per person");
assert.equal(byId.get(79183146)?.currentPrice, 55);
assert.doesNotMatch(byId.get(79183146)?.listingDescription ?? "", /covers two/i);
assert.equal(byId.get(94782668)?.title, "Wheel Throwing: New Cup Workshop");
assert.equal(byId.get(94782668)?.currentPrice, 25);
assert.equal(byId.get(101143700)?.kidsFamily, true);
assert.equal(byId.get(101143700)?.byob, false);
assert.ok(!isPublicWorkshop(privateEvent, now.getTime()));
assert.ok(!isPublicWorkshop(flash, now.getTime()));
const wheelClubName = "Wheel Club | Four-Week Kids’ Pottery Course (Chicago)";
const wheelClubData = buildHomepageData([
  item(101304441, `${wheelClubName} | March 2–23, 2027`, { price: "168" }),
  item(101304514, `${wheelClubName} | March 30–April 20, 2027`, { price: "168" }),
  { ...item(101143762, wheelClubName), isPrivateSession: true },
  kids,
], [], now);
const kidsCards = activitiesForCity(wheelClubData.activities, "chicago");
assert.equal(kidsCards.length, 2, "One family card for Wheel Club and one for First Spin");
const wheelClub = kidsCards.find(card => card.key === "chicago-wheel-club")!;
assert.ok(wheelClub.isSeries && wheelClub.kidsFamily && !wheelClub.byob);
assert.equal(priceLabel(wheelClub), "$168 per ticket");
assert.deepEqual(bookingAppointmentIds(wheelClub.bookingUrl!), ["101304441", "101304514"]);
assert.equal(new URL(wheelClub.bookingUrl!).searchParams.get("calendarIds"), "12216179");
const april = narrowHomepageVariants(wheelClub, "Kids & families", ["april"], now.getTime());
assert.deepEqual(bookingAppointmentIds(april?.bookingUrl ?? ""), ["101304514"]);
assert.ok(kidsCards.some(card => card.appointmentTypeId === Number(kids.id)));
assert.equal(activitiesForCity(wheelClubData.activities, "eugene").length, 0);
const events = buildEventsFromCatalog(catalog, slots, now);
assert.deepEqual(events.data.activities, home.activities);
assert.equal(events.events.length, 2);
for (const event of events.events) {
  const card = byId.get(event.appointmentTypeId!)!;
  assert.equal(event.price, card.currentPrice);
  assert.equal(event.ticketUnit, card.priceUnit);
  assert.equal(event.category, card.category);
  assert.equal(event.title, card.title);
  assert.equal(eventImageSchema(event), new URL(event.imageUrl!, "https://colorcocktailfactory.com").href);
}

const openStudioDescription = "Includes 5 lbs of clay. And two hours on the wheel. No instruction will be given. Previous wheel experience is required.";
const openStudio = item(95911163, "Open Studio Wheel throwing", { description: openStudioDescription, price: "25" });
const openStudioSlot: PublicClassSlot = { appointmentTypeID: 95911163, calendarID: 12216179, time: "2026-12-07T18:00:00-0600", duration: 90, slotsAvailable: 5 };
const openStudioListings = buildEventsFromCatalog([openStudio], [openStudioSlot], now);
const openStudioCard = openStudioListings.data.activities[0];
assert.equal(openStudioCard.beginnerFriendly, false);
assert.equal(openStudioCard.durationMinutes, 90);
assert.match(openStudioCard.listingDescription!, /5 lbs of clay\. No instruction/);
assert.doesNotMatch(openStudioCard.listingDescription!, /two hours/i);
assert.equal(openStudioListings.events[0].description, openStudioCard.listingDescription);
assert.equal(openStudioListings.events[0].endDate, "2026-12-08T01:30:00.000Z");
assert.equal(item(95911163, "Open Studio Wheel throwing", { duration: 120, description: openStudioDescription }).description, openStudioDescription);

const openStudioDetail = getActivityDetailBySlug("open-studio")!;
assert.equal(openStudioDetail.duration, "90 minutes");
assert.equal(openStudioDetail.beginnerFriendly, false);
assert.match(openStudioDetail.faqs[0].a, /self-directed.*no instruction/i);
assert.doesNotMatch(openStudioDetail.included.join(" "), /instruction/i);
const beginnerWheelDetail = getActivityDetailBySlug("beginner-wheel")!;
assert.equal(beginnerWheelDetail.beginnerFriendly, true);
assert.match(beginnerWheelDetail.included.join(" "), /instruction/i);
assert.equal(beginnerWheelDetail.finishingIncluded, undefined);

const cauldronDetail = getActivityDetailBySlug("cauldron-pottery")!;
assert.equal(cauldronDetail.finishingIncluded, true);
assert.deepEqual(Object.keys(cauldronDetail.destinations).sort(), ["chicago", "eugene"]);
assert.match(cauldronDetail.included.join(" "), /food-safe clear glaze/i);
assert.match(cauldronDetail.practicalInfo.find(info => info.label === "Pickup")?.text ?? "", /30 days/);
const handbuiltVaseDetail = getActivityDetailBySlug("handbuilt-vase")!;
assert.equal(handbuiltVaseDetail.finishingIncluded, true);
assert.deepEqual(Object.keys(handbuiltVaseDetail.destinations), ["chicago"]);
assert.match(handbuiltVaseDetail.included.join(" "), /basic glaze/i);
assert.match(handbuiltVaseDetail.practicalInfo.find(info => info.label === "Pickup")?.text ?? "", /30 days/);
const chessDetail = getActivityDetailBySlug("ceramic-chess")!;
assert.equal(chessDetail.finishingIncluded, true);
assert.match(chessDetail.included.join(" "), /kiln firing.*every piece.*clear glazing.*pieces stay unglazed/i);
assert.match(chessDetail.faqs.find(faq => faq.q.includes("glazing"))?.a ?? "", /no glazing add-ons/i);

const dateNightCatalog = [
  item(79006071, "Date Night on the Pottery Wheel - Chicago"),
  item(91935746, "Eugene Date Night On The Wheel", { category: "Eugene Classes", calendarIDs: [14868019] }),
];
const dateNightSlots: PublicClassSlot[] = [
  { appointmentTypeID: 79006071, calendarID: 12216179, time: "2026-12-07T18:00:00-0600", duration: 90, slotsAvailable: 5 },
  { appointmentTypeID: 91935746, calendarID: 14868019, time: "2026-12-07T18:00:00-0800", duration: 90, slotsAvailable: 5 },
];
const dateNightEvents = buildEventsFromCatalog(dateNightCatalog, dateNightSlots, now).events;
const featuredData = buildHomepageData([...dateNightCatalog, item(97904101, "Date Night Chix Pottery for Two")], dateNightSlots, now);
const eugeneFeatured = featuredClasses(featuredData.activities, "eugene", now.getTime());
const chicagoFeatured = featuredClasses(featuredData.activities, "chicago", now.getTime());
assert.deepEqual(eugeneFeatured.map(({ activity }) => activity.appointmentTypeId), [91935746]);
assert.deepEqual(chicagoFeatured.map(({ activity }) => activity.appointmentTypeId), [79006071, 97904101]);
assert.match(formatNextSession(eugeneFeatured[0].activity, now), /6:00 PM PST/);
assert.match(formatNextSession(chicagoFeatured[0].activity, now), /6:00 PM CST/);
assert.equal(new URL(cityBookingUrl("chicago")).searchParams.get("calendarIds"), "12216179");
assert.equal(new URL(cityBookingUrl("eugene")).searchParams.get("calendarIds"), "14868019");
assert.equal(new URL(cityBookingUrl("eugene")).searchParams.get("categories[]"), "Eugene Classes");
assert.deepEqual(dateNightEvents.map(event => event.city), ["Chicago", "Eugene"]);
for (const event of dateNightEvents) {
  assert.deepEqual(eventImageSchema(event), [DATE_NIGHT_PROFILE_PHOTOS.primary, DATE_NIGHT_PROFILE_PHOTOS.secondary]
    .map(photo => `https://colorcocktailfactory.com${photo.path}`));
}
const vaseClasses = [
  item(94782880, "Wheel Throwing for Beginners -Vase Making"),
  item(79181599, "Cat Vase Making - Chicago"),
  item(101260263, "Cat Vase Making - Eugene", { category: "Eugene Classes", calendarIDs: [14868019] }),
  item(101410694, "Wheel Throwing for Beginners - Vase Making - Eugene", { category: "Eugene Classes", calendarIDs: [14868019] }),
];
const vaseSlots: PublicClassSlot[] = vaseClasses.map(vase => ({
  appointmentTypeID: Number(vase.id), calendarID: vase.location === "eugene" ? 14868019 : 12216179,
  time: vase.location === "eugene" ? "2026-12-12T18:00:00-0800" : "2026-12-12T18:00:00-0600",
  duration: 90, slotsAvailable: 5,
}));
const vaseEvents = buildEventsFromCatalog(vaseClasses, vaseSlots, now).events;
assert.deepEqual(vaseEvents.map(event => [event.appointmentTypeId, event.imageUrl]), [
  [79181599, CAT_VASE_COVER.path], [94782880, WHEEL_VASE_PHOTOS.primary.path],
  [101260263, CAT_VASE_COVER.path], [101410694, WHEEL_VASE_PHOTOS.primary.path],
]);
assert.deepEqual(eventImageSchema(vaseEvents[1]), [WHEEL_VASE_PHOTOS.primary, WHEEL_VASE_PHOTOS.secondary]
  .map(photo => `https://colorcocktailfactory.com${photo.path}`));
assert.deepEqual(eventImageSchema(vaseEvents[3]), eventImageSchema(vaseEvents[1]));
const outage = buildHomepageData([fresh], null, now);
assert.equal(outage.activities[0].availabilityState, "unavailable");
assert.equal(buildHomepageData([], slots, now).activities.length, 0);
const fat = item(96474464, "Wheel Throwing for Beginners - Fat Belly Mugs");
const replacement = item(123456799, "First Spin | Kids’ Wheel Throwing (Chicago)");
assert.equal(resolveCatalogAppointment([fat, kids], { appointmentTypeId: 96474464, city:"chicago", verifiedTitle:kids.title })?.id, kids.id);
assert.equal(resolveCatalogAppointment([fat, replacement], { appointmentTypeId: 101143700, city:"chicago", verifiedTitle:kids.title })?.id, replacement.id);
assert.equal(resolveCatalogAppointment([fat], { appointmentTypeId:101143700, city:"chicago", verifiedTitle:kids.title }), null);
assert.equal(resolveCatalogAppointment([replacement, item(123456798, kids.title)], { appointmentTypeId:101143700, city:"chicago", verifiedTitle:kids.title }), null);
const conflict = item(98334198, "Eugene Duck Soap holder", { category:"Eugene Classes", calendarIDs:[12216179] });
assert.equal(catalogAppointmentBookingUrl(conflict), null);
assert.equal(catalogAppointmentBookingUrl({ ...conflict, calendarIds: [] }), null);
// The shelf ranks the actual bookable offerings, independent of feed order.
const chicagoCatalog = buildHomepageData([
  ...ACTIVITY_MANIFEST.filter(a => a.city === "chicago").map(a => item(a.appointmentTypeId, a.acuityTitle)),
  item(101260659, "Chicago Date Night: Make Your Own Ceramic Chess Set"),
  item(100467655, "Chicago Date Night - Face Mugs"),
  item(100738872, "Chicago Ceramic Planter"),
  fresh,
], [], now);
const ranked = homepageShelfCards([...chicagoCatalog.activities].reverse(), "chicago").sort(compareHomepagePopularity);
assert.deepEqual(ranked.slice(0, 12).map(a => a.appointmentTypeId), [
  79006616, 79006071, 94930972, 79183668, 79186725, 79186927,
  95416771, 79182319, 79374537, 94782668, 95415406, 94782793,
]);
assert.deepEqual(ranked.filter(a => [101260659, 100467655, 100738872, 98323116, 123456789].includes(a.appointmentTypeId))
  .map(a => a.appointmentTypeId), [101260659, 100467655, 100738872, 98323116, 123456789]);
for (const id of [95416771, 79374537, 95894050]) {
  const lamps = ranked.filter(a => a.appointmentTypeId === id);
  assert.equal(lamps.length, 1);
  assert.deepEqual(bookingAppointmentIds(lamps[0].bookingUrl!), [String(id)]);
}
assert.equal(homepageShelfCards(wheelClubData.activities, "chicago").filter(a => a.key === "chicago-wheel-club").length, 1);

// The homepage can be curated without deleting unscheduled workshops from Events.
const eugeneItem = (id: number, name: string) => item(id, name, { category: "Eugene Classes", calendarIDs: [14868019] });
const localWorkshops = buildHomepageData([
  eugeneItem(98845998, "Eugene Charcuterie Board"),
  eugeneItem(100953364, "Baby Plates"),
  eugeneItem(91935746, "Eugene Date Night on the Wheel"),
  eugeneItem(93539343, "Eugene Cup Creations"),
], [], now);
assert.deepEqual(homepageShelfCards(localWorkshops.activities, "eugene").sort(compareHomepagePopularity)
  .map(a => a.appointmentTypeId), [91935746, 100953364, 98845998, 93539343]);
const eugeneSelection = buildHomepageData([
  eugeneItem(92719840, "Mothers Day Wheel Share"),
  eugeneItem(92719951, "Mothers Day Wheel Throwing for Beginners"),
  eugeneItem(92720069, "Eugene: Mothers Day Pottery Hand-building"),
  eugeneItem(98908868, "Oogie Boogie Candle Holder"),
  eugeneItem(93539343, "Eugene Wheel Throwing for Beginners: Cup creations"),
  eugeneItem(101260263, "Cat Vase Making - Eugene"),
  eugeneItem(123456795, "New Eugene workshop"),
  glass,
], [93539343, 101260263, 123456795, 98908868, 92720069].map(id => ({
  appointmentTypeID: id, calendarID: 14868019, time: "2026-12-09T18:00:00-0800",
  duration: 90, slotsAvailable: id === 98908868 ? 0 : 5,
})), now);
const liveCards = eugeneHomepageCards(eugeneSelection, now.getTime()).sort(compareHomepagePopularity);
assert.deepEqual(liveCards.map(a => a.appointmentTypeId), [93539343, 101260263, 123456795]);
assert.deepEqual(eugeneHomepageCards(eugeneSelection, Date.parse("2026-12-10T03:00:00Z")), []);
assert.equal(activitiesForCity(eugeneSelection.activities, "eugene").length, 7);
const backup = eugeneHomepageCards({ ...eugeneSelection, availabilityState: "unavailable" }, now.getTime());
assert.deepEqual(backup.map(a => a.appointmentTypeId).sort(), [101260263, 93539343]);
const offlinePicks = eugeneHomepageCards(buildHomepageData(null, null, now), now.getTime());
assert.ok(offlinePicks.length && offlinePicks.every(a => !/mother|oogie/i.test(a.title) && !a.bookingUrl));
const holiday = eugeneSelection.activities.filter(a => /mothers day/i.test(a.title));
assert.equal(holiday.length, 3);
assert.ok(holiday.every(a => !a.bookingUrl && a.image?.path === workshopCover(a).path));
assert.deepEqual(holiday.map(a => workshopCover(a).filename), ["eugene-wheel.webp", "wheel-bowl.webp", "mug-bowl-creative-inspiration.webp"]);

const noRegistration = item(96478474, "Water Color for beginners", { category:"Eugene Classes", calendarIDs:[14868019] });
assert.equal(catalogAppointmentBookingUrl(noRegistration), null);
assert.equal(buildHomepageData([noRegistration], [], now).activities[0].bookingUrl, null);
const blocked = buildHomepageData([conflict], [], now).activities[0];
assert.equal(blocked.bookingUrl, null);
assert.equal(blocked.availabilityState, "unavailable");
assert.equal(activitiesForCity([blocked], "eugene").length, 1);
assert.equal(resolveCatalogAppointment([conflict], {appointmentTypeId:98334198, city:"eugene", verifiedTitle:conflict.title}), null);
const moved = buildHomepageData([conflict], [
  { appointmentTypeID: 98334198, calendarID: 12216179, time: "2026-12-13T15:00:00-0600", duration: 90, slotsAvailable: 10 },
  { appointmentTypeID: 98334198, calendarID: 13582962, time: "2027-01-09T13:00:00-0800", duration: 90, slotsAvailable: 10 },
  { appointmentTypeID: 98334198, calendarID: 14868019, time: "2027-01-10T13:00:00-0800", duration: 90, slotsAvailable: 10 },
], now).activities[0];
assert.equal(moved.bookingUrl, appointmentBookingUrl(98334198, 14868019));
assert.deepEqual(moved.upcomingSessions, ["2027-01-10T13:00:00-0800"]);
for (const card of home.activities) if (card.bookingUrl) assert.deepEqual(bookingAppointmentIds(card.bookingUrl), [String(card.appointmentTypeId)]);
for (const event of events.events) assert.deepEqual(bookingAppointmentIds(event.bookingUrl), [String(event.appointmentTypeId)]);
assert.deepEqual(bookingAppointmentIds(appointmentGroupBookingUrl([95416771,79374537,95894050])), ["95416771","79374537","95894050"]);
assert.deepEqual(bookingAppointmentIds(appointmentBookingUrl(101143700,12216179)), ["101143700"]);
assert.deepEqual(bookingAppointmentIds("https://example.com/schedule/a8dfb300/appointment/101143700"), []);
assert.equal(buildHomepageData(null,null,now).activities.every(card => !card.bookingUrl), true);
const mug = item(96474464, "Wheel Throwing for Beginners - Fat Belly Mugs", {
  price: "45", duration: 90,
  description: "Learn to form a small bowl on the pottery wheel. Finished bowls are not guaranteed. Unfired greenware is fragile and decorat",
});
const mugSlots: PublicClassSlot[] = [{ appointmentTypeID: 96474464, calendarID: 12216179, time: "2026-12-09T19:30:00-0600", duration: 90, slotsAvailable: 5 }];
const mugData = buildEventsFromCatalog([mug], mugSlots, now);
const mugCard = activitiesForCity(mugData.data.activities, "chicago")[0];
assert.ok(mugCard);
assert.equal(mugCard.bookingUrl, "https://colorcocktailfactory.as.me/schedule/a8dfb300/appointment/96474464/calendar/12216179");
assert.equal(mugCard.detailUrl, "/workshops/chicago/fat-belly-mugs");
assert.equal(mugCard.currentPrice, 45);
assert.equal(mugCard.priceUnit, "per person");
assert.equal(mugCard.durationMinutes, 90);
assert.match(mugCard.description, /round-bellied clay mug/i);
assert.match(mugCard.listingDescription ?? "", /round-bellied mug/i);
assert.doesNotMatch(mugCard.listingDescription ?? "", /\bbowls?\b/i);
assert.match(mugCard.listingDescription ?? "", /decorative only\./);
assert.equal(mugCard.image?.path, "/images/classes/fat-belly-mugs-card.svg");
assert.equal(mugData.events[0]?.imageUrl, workshopCover(mugCard).path);
assert.doesNotMatch(mugData.events[0]?.description ?? "", /\bbowls?\b/i);
assert.equal(mugData.events[0]?.price, mugCard.currentPrice);
assert.equal(mugData.events[0]?.ticketUnit, mugCard.priceUnit);
assert.equal(Date.parse(mugData.events[0]!.endDate) - Date.parse(mugData.events[0]!.startDate), 90 * 60 * 1000);
assert.ok(!activitiesForCity(mugData.data.activities, "eugene").some(card => card.appointmentTypeId === 96474464));
const other = item(123456792, "Bowl making", { description: "Learn to form a small bowl on the pottery wheel." });
assert.match(other.description, /small bowl/);
console.log("Unified Acuity catalog, registration links, and Fat Belly Mugs checks passed.");
