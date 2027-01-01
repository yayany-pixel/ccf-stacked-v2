import { NextResponse } from "next/server";
import { getCatalog } from "@/lib/askccf/catalog";
import { type AppointmentReference, cityBookingUrl, catalogBookingUrl, resolveCatalogAppointment, catalogAppointmentBookingUrl, appointmentGroupBookingUrl, STUDIO_BOOKING_CALENDARS } from "@/lib/booking";
import { ACTIVITY_MANIFEST } from "@/lib/homepage/manifest";
import { isPublicWorkshop } from "@/lib/homepage/data";
import { TURKISH_LAMP_OPTIONS } from "@/lib/pricing";
import { getBookingDestinations } from "@/lib/activityRegistry";
import { bookingRedirectUrl } from "@/lib/bookingReference.server";
import { EUGENE_WORKSHOPS } from "@/lib/eugeneWorkshopRoutes";
import { privacyStore } from "@/lib/privacy.server";

async function redirectBooking(request: Request, destination: string) {
  const href = await bookingRedirectUrl(request, destination,
    process.env.ACUITY_API_KEY, process.env.ACUITY_GA4_REFERENCE_FIELD_ID, id => privacyStore.read(id));
  return NextResponse.redirect(href, { status: 302,
    headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } });
}

export async function GET(request: Request, { params }: { params: { city: string; activity: string } }) {
  const local = (path: string) => NextResponse.redirect(new URL(path, request.url), {
    status: 302, headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" },
  });
  const { city, activity } = params;
  if (city !== "chicago" && city !== "eugene" && city !== "online") return local("/events?booking=unavailable");
  const studio = city === "online" ? "Virtual" : city === "eugene" ? "Eugene" : "Chicago";
  const unavailable = () => local(`/events?city=${studio}&booking=unavailable`);
  if (activity === "private-parties") return local("/private-events");
  if (activity === "gift-cards") return local(city === "eugene" ? "/eugene/gift-cards#buy" : "/gift-cards");
  if (city === "eugene" && (activity === "acuity-96478474" || activity === "watercolor")) {
    return local("/eugene/paper-pigment");
  }

  try {
    const catalog = (await getCatalog()).filter(item => isPublicWorkshop(item));
    // These old links have a local date-night offering. Show its terms before
    // checkout, and never substitute an at-home kit or a different studio.
    if (city === "eugene" && (activity === "terrarium" || activity === "bonsai")) {
      const workshop = EUGENE_WORKSHOPS[activity];
      const live = resolveCatalogAppointment(catalog, { appointmentTypeId: workshop.id, city });
      return live && workshop.title.test(live.title) && live.calendarIds?.includes(STUDIO_BOOKING_CALENDARS.eugene)
        ? local(`/eugene/${activity}`) : unavailable();
    }
    if (activity === "turkish-lamp" && city === "chicago") {
      const options = TURKISH_LAMP_OPTIONS.flatMap(opt => {
        const expected = ACTIVITY_MANIFEST.find(item => item.appointmentTypeId === opt.id);
        const live = resolveCatalogAppointment(catalog, { appointmentTypeId: opt.id, city, verifiedTitle: expected?.acuityTitle });
        return live ? [live] : [];
      });
      if (!options.length) return unavailable();
      return redirectBooking(request, appointmentGroupBookingUrl(options.map(item => item.id), STUDIO_BOOKING_CALENDARS.chicago));
    }
    const registry = getBookingDestinations(activity)?.[city];
    const definition = ACTIVITY_MANIFEST.find(item => item.city === city && (item.key === activity || item.detailUrl === "/activities/" + activity));
    const directId = activity.match(/^acuity-(\d+)$/)?.[1];
    const exact: AppointmentReference | null = directId ? { appointmentTypeId: Number(directId), city }
      : registry ? { appointmentTypeId: registry.appointmentTypeId, city, verifiedTitle: registry.verifiedTitle }
      : definition ? { appointmentTypeId: definition.appointmentTypeId, city, verifiedTitle: definition.acuityTitle } : null;
    const broad = ["handbuilding", "paper-pigment", "painting", "parent-and-me"].includes(activity);
    if (exact && !broad) {
      const live = resolveCatalogAppointment(catalog, exact);
      const url = live ? catalogAppointmentBookingUrl(live, city) : null;
      return url ? redirectBooking(request, url) : unavailable();
    }
    if (!broad && (registry || getBookingDestinations(activity) || /^acuity-/.test(activity))) return unavailable();
    const url = catalogBookingUrl(catalog, city, activity);
    return url === cityBookingUrl(city) ? unavailable() : redirectBooking(request, url);
  } catch {
    return unavailable();
  }
}
