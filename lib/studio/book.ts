import { ACUITY_BOOKING_URL, ACUITY_SCHEDULER_PATH } from "@/lib/booking";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { fullDay, local, priceOf, type Start, type StudioCity, type StudioClass } from "./schedule";

const two = (value: number) => String(value).padStart(2, "0");

/**
 * Acuity's own address for one class at one time. Same form as
 * lib/homepage/calendar, without a date library. A course is booked as a whole,
 * so its address names no time.
 */
export function bookingHref(start: Start, city: StudioCity, course = false): string {
  const path = `${ACUITY_SCHEDULER_PATH}appointment/${start.id}/calendar/${start.calendar}`;
  if (course) return new URL(path, ACUITY_BOOKING_URL).toString();
  const zone = STUDIO_LOCATIONS[city].timeZone;
  const { day, minutes } = local(start.ms, zone);
  const offset = Math.round((day * 86_400_000 + minutes * 60_000 - start.ms) / 60_000), size = Math.abs(offset);
  const at = `${new Date(day * 86_400_000).toISOString().slice(0, 10)}T${two(Math.floor(minutes / 60))}:${two(minutes % 60)}:00${offset < 0 ? "-" : "+"}${two(Math.floor(size / 60))}:${two(size % 60)}`;
  const url = new URL(`${path}/datetime/${encodeURIComponent(at)}`, ACUITY_BOOKING_URL);
  url.searchParams.set("appointmentTypeIds[]", String(start.id));
  url.searchParams.set("calendarIds", String(start.calendar));
  url.searchParams.set("timezone", zone);
  return url.toString();
}

/**
 * What a screen reader hears on a button that only shows a time. It begins with
 * the words that are on the button: somebody who tells the phone to tap
 * "7:30 PM" has to get the button that says so.
 */
export function bookingLabel(item: StudioClass, name: string, start: Start, city: StudioCity, seen: string): string {
  const { day } = local(start.ms, STUDIO_LOCATIONS[city].timeZone), { amount, covers } = priceOf(item);
  const series = start.label && !seen.includes(start.label) ? `, ${start.label}` : "";
  return `${seen}, ${seen.startsWith("Book") ? "" : "book "}${name}${series}, ${fullDay(day)}, ${amount} ${covers}`;
}
