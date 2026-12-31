import assert from "node:assert/strict";
import { GET } from "../app/book/[city]/[activity]/route";
import { bookingAppointmentIds, STUDIO_BOOKING_CALENDARS } from "../lib/booking";

async function run() {
  const fetchBefore = globalThis.fetch;
  const env = { ...process.env };
  const home = "https://colorcocktailfactory.com";
  const { chicago, eugene } = STUDIO_BOOKING_CALENDARS;
  const group = (id: number, name: string, calendar: number) => ({
    id, name, category: calendar === eugene ? "Eugene Classes" : "Chicago Classes",
    calendarIDs: [calendar], type: "class", active: true, price: "50",
  });
  const classes = [
    group(89290193, "Eugene 🌿 Date Night Terrarium Workshop", eugene),
    group(94058299, "Date Night Bonsai VIP", eugene),
    group(95416771, "Turkish Mosaic Lamp - Chicago", chicago),
    group(79374537, "Hanging Turkish Mosaic Lamp - Chicago", chicago),
    group(95894050, "Date Night Turkish Mosaic Lamp - Chicago", chicago),
    group(92720069, "Mother's Day", eugene),
    { ...group(77777, "Studio pottery", eugene), private: true },
    { ...group(88888, "Eugene painting", eugene), active: false },
  ];
  async function check(city: string, activity: string) {
    const req = new Request(home + "/book/" + city + "/" + activity + "?ccf_booking_ref=discard-this");
    const res = await GET(req, { params: { city, activity } });
    assert.equal(res.status, 302);
    assert.equal(res.headers.get("cache-control"), "private, no-store");
    assert.equal(res.headers.get("referrer-policy"), "no-referrer");
    const target = res.headers.get("location")!;
    assert(!target.includes("discard-this"));
    return target;
  }
  try {
    process.env.ACUITY_USER_ID = "fixture";
    process.env.ACUITY_API_KEY = "fixture";
    globalThis.fetch = async () => Response.json(classes);
    const local = (slug: string) => check("eugene", slug);
    const recovery = home + "/events?city=Eugene&booking=unavailable";
    for (const slug of ["turkish-lamp","mosaic","glass-fusion","candle-making","acuity-92720069","acuity-77777","acuity-88888","acuity-95416771"]) {
      assert.equal(await local(slug), recovery, slug);
    }
    assert.equal(await local("terrarium"), home + "/eugene/terrarium");
    assert.equal(await local("bonsai"), home + "/eugene/bonsai");
    assert.equal(await local("acuity-96478474"), home + "/eugene/paper-pigment");
    assert.equal(await check("unknown", "turkish-lamp"), home + "/events?booking=unavailable");
    const lamps = await check("chicago", "turkish-lamp");
    assert.deepEqual(bookingAppointmentIds(lamps).sort(), ["79374537", "95416771", "95894050"]);
    assert.equal(new URL(lamps).searchParams.get("calendarIds"), String(chicago));
    classes[0].name = "Different class";
    classes[1].calendarIDs = [14910233];
    assert.equal(await local("terrarium"), recovery);
    assert.equal(await local("bonsai"), recovery);
    globalThis.fetch = async () => { throw new Error("temporary outage"); };
    assert.equal(await local("terrarium"), recovery);
    assert.equal(await local("gift-cards"), home + "/eugene/gift-cards#buy");
    assert.equal(await check("chicago", "private-parties"), home + "/private-events");
    assert.equal(await check("online", "pottery"), home + "/events?city=Virtual&booking=unavailable");
  } finally {
    globalThis.fetch = fetchBefore;
    for (const key of ["ACUITY_USER_ID", "ACUITY_API_KEY"]) {
      if (env[key] === undefined) delete process.env[key];
      else process.env[key] = env[key];
    }
  }
}
run().then(() => console.log("Booking recovery tests passed.")).catch(error => { console.error(error); process.exitCode = 1; });
