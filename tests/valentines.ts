import assert from "node:assert/strict";
import { nextValentine, valentineSessions } from "../lib/valentines";

const now = new Date("2026-12-20T19:00:00Z");
const { date, label, inSeason } = nextValentine(now);
assert.equal(label, "Sunday, February 14, 2027");
assert.equal(inSeason, true);
assert.equal(nextValentine(new Date("2027-02-15T05:59:59Z")).date, date);
assert.equal(nextValentine(new Date("2027-02-15T06:00:00Z")).date, "2028-02-14");
assert.equal(nextValentine(new Date("2027-02-15T06:00:00Z")).inSeason, false);

const chess = {
  city: "Chicago", status: "scheduled", startDate: "2027-02-14T19:30:00Z", title: "Date Night Ceramic Chess",
  appointmentTypeId: 101260659, imageUrl: null, detailUrl: "/activities/ceramic-chess", category: "Handbuilding",
  formattedPrice: "$85 for two", bookingUrl: "https://colorcocktailfactory.as.me/fixture", slug: "chess",
} as const;
const chix = { ...chess, appointmentTypeId: 97904101, startDate: "2027-02-14T21:45:00Z",
  detailUrl: "/workshops/chicago/date-night-chix", slug: "chix", title: "Date Night Chix", formattedPrice: "$50 for two" };
const rows = valentineSessions([
  { ...chess, startDate: "2027-02-15T02:00:00Z" }, { ...chess, status: "cancelled" },
  { ...chess, startDate: "2027-02-14T05:59:00Z" }, { ...chess, startDate: "2027-02-15T06:00:00Z" },
  { ...chess, city: "Eugene" }, { ...chess, city: "Virtual" }, chix, chess,
  { ...chess, startDate: "2027-02-14T17:59:00Z" }, { ...chess, startDate: "2027-02-14T18:00:00Z" },
  { ...chess, startDate: "2027-02-14T23:00:00Z" },
], date, now);
assert.deepEqual(rows.map(s => s.period), ["Morning", "Afternoon", "Afternoon", "Afternoon", "Evening", "Evening"]);
assert.deepEqual(rows.map(s => s.time), ["11:59 AM","12:00 PM","1:30 PM","3:45 PM","5:00 PM","8:00 PM"]);
assert.equal(rows[2].detail, "/activities/ceramic-chess?city=chicago");
assert.equal(rows[3].detail, chix.detailUrl);
assert.equal(rows[2].price, "$85 for two");
assert.equal(rows[2].booking, chess.bookingUrl);
assert.equal(rows[3].dateNight, true);
assert.deepEqual(valentineSessions([chess], date, new Date(chess.startDate)), []);
console.log("Valentine’s Day schedule tests passed");
