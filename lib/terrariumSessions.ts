import { eventBookingUrl } from "./booking";

export const terrariumPath = "/online-terrarium-workshop";
export const terrariumOrigin = "https://colorcocktailfactory.com" + terrariumPath;
export const terrariumLead = 336 * 60 * 60 * 1000;

export const springSessions = [
  {
    start: "2027-03-07T15:00:00-06:00",
    slug: "march-7-2027",
    featured: "Desert Garden",
    intro: "Start March with a windowsill garden. Choose a bowl of succulents, a hanging garden or another of our nine kits and plant along with us from home.",
    tip: "Try arranging your three succulents before adding soil. Set the tallest one near the back of the bowl and let the trailing one spill toward the opening. Turn the bowl to see where a sliver of quartz catches the light.",
  },
  {
    start: "2027-03-21T15:00:00-05:00",
    slug: "march-21-2027",
    featured: "Rainforest in a Jar",
    intro: "Spend the first Sunday of spring planting a miniature rainforest. Prefer a dry garden or air plants? All nine kits join this same live workshop.",
    tip: "Look straight through the side of your jar as you lay out the moss. Leave a small clearing around the tropical plant so you can see where the stems meet the soil. A few white stones make the clearing stand out.",
  },
  {
    start: "2027-04-04T15:00:00-05:00",
    slug: "april-4-2027",
    featured: "The Glasshouse",
    intro: "Turn a glass case into a miniature conservatory on the first Sunday in April. You can also join with any of the other eight designs, from a hanging capsule to a trio of bottle gardens.",
    tip: "Place the tallest foliage by the back pane and leave room for the door to swing shut. Before winding the lights into place, close the door and check the view from the front. A low patch of moss keeps the whole scene visible.",
  },
  {
    start: "2027-04-18T15:00:00-05:00",
    slug: "april-18-2027",
    featured: "Little Forest Trio",
    intro: "Plant a set of three small forests or choose a single garden for your desk. On April 18, we’ll work together in one live class, whichever of the nine kits you pick.",
    tip: "Line up the three bottles before you start. Imagine a single pebble path winding from the shortest bottle to the tallest. Repeat one color of stone in every bottle so the gardens look connected when grouped on a shelf.",
  },
];

export const terrariumSessions = [
  {start: "2027-02-07T15:00:00-06:00", slug: "", featured: "The Glasshouse", intro: "", tip: ""},
  {start: "2027-02-21T15:00:00-06:00", slug: "", featured: "The Glasshouse", intro: "", tip: ""},
  ...springSessions,
];

export type TerrariumSession = typeof terrariumSessions[number];
export const sessionHref = (session: TerrariumSession) => terrariumPath +
  (session.slug ? "/" + session.slug : "?date=" + session.start.slice(0, 10));
export const deadline = (session: TerrariumSession) => Date.parse(session.start) - terrariumLead;

export function sessionDate(session: TerrariumSession, year = false) {
  return new Date(session.start).toLocaleDateString("en-US", {
    timeZone: "America/Chicago", month: "long", day: "numeric", ...(year && { year: "numeric" }),
  });
}

export function bookingDeadline(session: TerrariumSession) {
  // Acuity measures the cutoff in hours, including the spring clock change.
  const when = new Date(deadline(session));
  const options = { timeZone: "America/Chicago" };
  const date = when.toLocaleDateString("en-US", { ...options, month: "long", day: "numeric" });
  const hour = when.toLocaleTimeString("en-US", { ...options, hour: "numeric", hour12: true });
  return date + " at " + hour.replace(" PM", " p.m.") + " CT";
}

export function terrariumBooking(appointment: number, start?: string) {
  if (!start) return "https://colorcocktailfactory.as.me/?appointmentType=" + appointment;
  const url = new URL(eventBookingUrl(appointment, start, 14907211));
  url.searchParams.set("timezone", "America/Chicago");
  return url.toString();
}
