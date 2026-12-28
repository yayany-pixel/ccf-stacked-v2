import assert from "node:assert/strict";
import { GET } from "../app/api/homepage/route";
import { getBookableSlotsInRange } from "../lib/askccf/catalog";
import type { HomepageData } from "../lib/homepage/types";

async function check() {
  const realFetch = globalThis.fetch;
  const env = { ACUITY_USER_ID: process.env.ACUITY_USER_ID, ACUITY_API_KEY: process.env.ACUITY_API_KEY };
  const ranges: URLSearchParams[] = [];
  const slot = { appointmentTypeID: 101444273, calendarID: 14868019, slotsAvailable: 4, duration: 90,
    time: new Date(Date.now() + 36 * 3600000).toISOString() };
  let failRange = false;
  let soldOut = false;
  try {
    process.env.ACUITY_USER_ID = "test";
    process.env.ACUITY_API_KEY = "test";
    globalThis.fetch = async input => {
      const url = new URL(String(input));
      if (url.pathname.endsWith("/appointment-types")) {
        return Response.json([{ id: slot.appointmentTypeID, name: "Clay Bird House", category: "Eugene Classes",
          calendarIDs: [slot.calendarID], price: "55", active: true, description: "Clay for beginners." }]);
      }
      const query = url.searchParams;
      if (query.get("includeUnavailable") === "true") {
        return Response.json(soldOut ? [{ ...slot, slotsAvailable: 0 }] : []);
      }
      ranges.push(query);
      if (failRange && ranges.length === 2) return Response.json({}, {status: 503});
      return Response.json(ranges.length === 1 ? [slot] : []);
    };
    await getBookableSlotsInRange({minDate:"2028-02-22",maxDate:"2028-03-01"}, slot.calendarID);
    assert.deepEqual(ranges.map(q=>[q.get("minDate"), q.get("maxDate"), q.get("calendarID")]), [
      ["2028-02-22","2028-03-01","14868019"],["2028-03-01","2028-03-02","14868019"],
    ]);
    ranges.length = 0;
    failRange = true;
    const failed = await GET();
    assert.equal(failed.headers.get("Cache-Control"),"no-store");
    assert.equal((await failed.json()).availabilityState,"unavailable");
    failRange = false;
    ranges.length = 0;
    const good = await GET();
    assert.match(good.headers.get("Cache-Control")!,/s-maxage=120/);
    const data: HomepageData = await good.json();
    assert.equal(data.availabilityState, "verified");
    assert.deepEqual(data.activities[0].filterSessions, [slot.time]);
    assert.equal(ranges.length, 8);
    for (const [index, query] of ranges.entries()) {
      assert.equal(query.get("includePrivate"),"false");
      assert.equal(query.get("calendarID"),null);
      if (index) assert.equal(query.get("minDate"),ranges[index-1].get("maxDate"));
    }
    ranges.length = 0;
    soldOut = true;
    const unavailable: HomepageData = await (await GET()).json();
    assert.deepEqual(unavailable.activities[0].filterSessions, []);
    assert.equal(unavailable.activities[0].calendarSlots?.[0].spots, 0);
    console.log("Homepage schedule ranges, cache policy, recovery and sold-out precedence passed.");
  } finally {
    globalThis.fetch = realFetch;
    for (const [key, value] of Object.entries(env)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

check().catch(error => { console.error(error); process.exitCode = 1; });
