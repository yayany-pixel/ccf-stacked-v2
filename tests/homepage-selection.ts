import assert from "node:assert/strict";
import { ACTIVITY_MANIFEST } from "../lib/homepage/manifest";
import { activitiesForCity, priceLabel } from "../lib/homepage/data";
import { narrowHomepageVariants } from "../lib/homepage/selection";
import type { HomepageActivity, TicketUnit } from "../lib/homepage/types";

const now = Date.parse("2026-12-04T20:00:00Z");
const at = (hours: number) => new Date(now + hours * 3600000).toISOString();
function variant(key: string, price: number | null, priceUnit: TicketUnit, hours: number[], durationMinutes = 90): HomepageActivity {
  const definition = ACTIVITY_MANIFEST.find(activity => activity.key === key);
  assert.ok(definition);
  return {
    ...definition,
    currentPrice: price,
    priceUnit,
    priceEvidence: price === null ? null : "Test catalog fixture",
    formerPrice: null,
    durationMinutes,
    upcomingSessions: hours.map(at),
    nextAvailability: hours.length ? at(hours[0]) : null,
    availabilityState: hours.length ? "available" : "empty-window",
    offeringState: "active",
  };
}

const standard = variant("chicago-turkish-lamp", 25, "per person", [2, 20, 30]);
const hanging = variant("chicago-hanging-turkish-lamp", 50, "per person", [8, 26, 100]);
const dateNight = variant("chicago-date-night-turkish-lamp", 90, "for two", [120, 144, 160], 120);
const group = activitiesForCity([standard, hanging, dateNight], "chicago")[0];
const original = JSON.stringify(group);
const within48Hours = (activity: HomepageActivity) => activity.upcomingSessions?.some(session => Date.parse(session) > now && Date.parse(session) <= now + 48 * 3600000) ?? false;

// A cheap standard ticket tomorrow must not advertise a date-night option
// as bookable tomorrow, or substitute its per-person price for a pair ticket.
assert.equal(within48Hours(group), true);
const forTwo = narrowHomepageVariants(group, "Date night", [], now);
assert.ok(forTwo);
assert.equal(forTwo.appointmentTypeId, dateNight.appointmentTypeId);
assert.equal(forTwo.title, dateNight.title);
assert.equal(forTwo.currentPrice, 90);
assert.equal(forTwo.priceUnit, "for two");
assert.equal(priceLabel(forTwo), "$90 for two");
assert.equal(forTwo.durationMinutes, 120);
assert.equal(forTwo.nextAvailability, at(120));
assert.equal(within48Hours(forTwo), false);
assert.equal(forTwo.bookingUrl, dateNight.bookingUrl);
assert.equal(forTwo.analyticsContentId, String(dateNight.appointmentTypeId));
assert.equal(forTwo.key, dateNight.key);
assert.equal(forTwo.detailUrl, group.detailUrl);
assert.equal(forTwo.bookingVariants, undefined);
assert.equal(forTwo.bookingVariantIds, undefined);

const searchedDateNight = narrowHomepageVariants(group, "All workshops", ["date", "night", "lamp"], now);
assert.equal(searchedDateNight?.appointmentTypeId, dateNight.appointmentTypeId);
assert.equal(searchedDateNight && within48Hours(searchedDateNight), false);
assert.equal(narrowHomepageVariants(group, "All workshops", ["hanging"], now)?.bookingUrl, hanging.bookingUrl);
assert.equal(narrowHomepageVariants(group, "Date night", ["hanging"], now), null);

// Generic queries keep the group; parent-only copy does not erase real options.
assert.equal(narrowHomepageVariants(group, "All workshops", ["mosaic", "lamp"], now), group);
assert.equal(narrowHomepageVariants(group, "All workshops", ["available"], now), group);
assert.equal(narrowHomepageVariants(group, "All workshops", ["unmatched-word"], now), group);
assert.equal(narrowHomepageVariants(standard, "Date night", ["hanging"], now), standard);
const noDateNight = activitiesForCity([standard, hanging], "chicago")[0];
assert.equal(narrowHomepageVariants(noDateNight, "Date night", [], now), null);

// 'Glass' appears in the standard and hanging variants' descriptions only.
// The subset carries only those booking IDs and merges their actual sessions.
const twoOptions = narrowHomepageVariants(group, "All workshops", ["glass"], now);
assert.ok(twoOptions);
assert.deepEqual(twoOptions.bookingVariantIds, [standard.appointmentTypeId, hanging.appointmentTypeId]);
assert.deepEqual(new URL(twoOptions.bookingUrl!).searchParams.getAll("appointmentTypeIds[]"), [String(standard.appointmentTypeId), String(hanging.appointmentTypeId)]);
assert.equal(new URL(twoOptions.bookingUrl!).searchParams.has("appointmentType"), false);
assert.deepEqual(twoOptions.upcomingSessions, [at(2), at(8), at(20)]);
assert.equal(twoOptions.currentPrice, 25);
assert.equal(priceLabel(twoOptions), "From $25");
assert.equal(twoOptions.durationMinutes, 90);
assert.equal(twoOptions.formerPrice, null);
assert.equal(twoOptions.flashSale, false);
assert.equal(twoOptions.description.includes(dateNight.title), false);

const pastFirst = { ...group, bookingVariants: [standard, { ...hanging, durationMinutes: 120 }, { ...dateNight, upcomingSessions: [at(-2), at(5), at(7)], nextAvailability: at(-2) }] };
assert.deepEqual(narrowHomepageVariants(pastFirst, "Date night", [], now)?.upcomingSessions, [at(5), at(7)]);
assert.equal(narrowHomepageVariants(pastFirst, "All workshops", ["glass"], now)?.durationMinutes, null);
const unknownPrices = { ...group, bookingVariants: [standard, hanging, dateNight].map(option => ({ ...option, currentPrice: null })) };
assert.equal(narrowHomepageVariants(unknownPrices, "All workshops", ["glass"], now)?.currentPrice, null);
assert.equal(narrowHomepageVariants(unknownPrices, "Date night", [], now)?.currentPrice, null);
assert.equal(JSON.stringify(group), original, "Selection must not mutate shared catalog data");

console.log("Homepage variant selection passed: exact tickets, date-night window isolation, search narrowing, grouped sessions, unknown prices, and immutable source data.");
