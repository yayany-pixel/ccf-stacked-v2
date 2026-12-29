export const bonsaiPath = "/online-bonsai-workshop";
export const bonsaiOrigin = "https://colorcocktailfactory.com" + bonsaiPath;
export const bonsaiCalendar = 14907677;
export const bonsaiLead = 336 * 60 * 60 * 1000;

export const bonsaiSessions = [
  {start: "2027-02-07T11:00:00-06:00", slug: "february-7-2027"},
  {start: "2027-02-21T11:00:00-06:00", slug: "february-21-2027"},
  {start: "2027-03-07T11:00:00-06:00", slug: "march-7-2027"},
  {start: "2027-03-21T11:00:00-05:00", slug: "march-21-2027"},
  {start: "2027-04-04T11:00:00-05:00", slug: "april-4-2027"},
  {start: "2027-04-18T11:00:00-05:00", slug: "april-18-2027"},
];
export type BonsaiSession = typeof bonsaiSessions[number];
export const bonsaiDate = (session: BonsaiSession, year = false) =>
  new Date(session.start).toLocaleDateString("en-US", {
    timeZone: "America/Chicago", month: "long", day: "numeric", ...(year ? {year: "numeric"} : {}),
  });
export const bonsaiHref = (session: BonsaiSession) => bonsaiPath + "/" + session.slug;
export const bonsaiCutoff = (session: BonsaiSession) => Date.parse(session.start) - bonsaiLead;
export function bonsaiDeadline(session: BonsaiSession) {
  const d = new Date(bonsaiCutoff(session));
  const options = { timeZone: "America/Chicago" };
  return d.toLocaleDateString("en-US", {...options, month:"long", day:"numeric"}) + " at " +
    d.toLocaleTimeString("en-US", {...options, hour:"numeric", hour12:true}).replace(" AM"," a.m.").replace(" PM"," p.m.") + " CT";
}
export function bonsaiBooking(appointment: number, start?: string) {
  const url = new URL("https://colorcocktailfactory.as.me/");
  url.searchParams.set("appointmentType", String(appointment));
  if (start) {
    url.searchParams.set("calendarID", String(bonsaiCalendar));
    url.searchParams.set("datetime", start);
  }
  return url.toString();
}
export function ficusInquiry(session?: BonsaiSession) {
  const body = "I am interested in the Green Island Ficus online bonsai class." +
    (session ? "\nPreferred date: " + bonsaiDate(session, true) : "\nPreferred date: ") +
    "\nDelivery ZIP code: \nDelivery state: \nNumber of guests: \n\nPlease confirm the complete kit, shipping cost and arrival date before I book.";
  return "mailto:support@colorcocktailfactory.com?subject=" +
    encodeURIComponent("Green Island Ficus bonsai delivery quote") + "&body=" + encodeURIComponent(body);
}
