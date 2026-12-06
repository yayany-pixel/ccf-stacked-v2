import { NextResponse } from "next/server";
import { getCatalog } from "@/lib/askccf/catalog";
import { catalogBookingUrl, resolveCatalogAppointment, catalogAppointmentBookingUrl, appointmentGroupBookingUrl } from "@/lib/booking";
import { ACTIVITY_MANIFEST } from "@/lib/homepage/manifest";
import { isPublicWorkshop } from "@/lib/homepage/data";
import { TURKISH_LAMP_OPTIONS } from "@/lib/pricing";
import { getBookingDestinations } from "@/lib/activityRegistry";
import { bookingRedirectUrl } from "@/lib/bookingReference.server";
import { privacyStore } from "@/lib/privacy.server";

async function redirectBooking(request: Request, destination: string) {
  const href = await bookingRedirectUrl(request, destination,
    process.env.ACUITY_API_KEY, process.env.ACUITY_GA4_REFERENCE_FIELD_ID, id => privacyStore.read(id));
  return NextResponse.redirect(href, { status: 302,
    headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } });
}

export async function GET(request: Request, { params }: { params: { city: string; activity: string } }) {
  const city = ["chicago", "eugene", "online"].includes(params.city)
    ? (params.city as "chicago" | "eugene" | "online")
    : "chicago";

  const unavailable = () => new NextResponse(
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Workshop booking unavailable | Color Cocktail Factory</title></head><body style="font-family:system-ui;max-width:42rem;margin:4rem auto;padding:1.5rem"><h1>Workshop booking is not available right now</h1><p>We could not verify the registration link for this studio. Please browse current classes or contact us for help.</p><p><a href="/events">Browse current workshops</a> · <a href="mailto:support@colorcocktailfactory.com">Contact the studio</a></p></body></html>',
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }
  );
  try {
    const catalog = (await getCatalog()).filter(item => isPublicWorkshop(item));
    const activity = params.activity;
    if (activity === "turkish-lamp" && city === "chicago") {
      const options = TURKISH_LAMP_OPTIONS.flatMap(opt => {
        const expected = ACTIVITY_MANIFEST.find(item => item.appointmentTypeId === opt.id);
        const live = resolveCatalogAppointment(catalog, { appointmentTypeId: opt.id, city, verifiedTitle: expected?.acuityTitle });
        return live ? [live] : [];
      });
      if (!options.length) return unavailable();
      return redirectBooking(request, options.length === 1 ? catalogAppointmentBookingUrl(options[0], city)! : appointmentGroupBookingUrl(options.map(item => item.id)));
    }
    if (activity === "private-parties") return NextResponse.redirect(new URL("/private-events", request.url));
    if (activity === "gift-cards") return NextResponse.redirect(new URL("/gift-cards", request.url));
    const registry = getBookingDestinations(activity)?.[city];
    const definition = ACTIVITY_MANIFEST.find(item => item.city === city && (item.key === activity || item.detailUrl === "/activities/" + activity));
    const directId = activity.match(/^acuity-(\d+)$/)?.[1];
    const exact = directId ? { appointmentTypeId: Number(directId), city }
      : registry ? { appointmentTypeId: registry.appointmentTypeId, city, verifiedTitle: registry.verifiedTitle }
      : definition ? { appointmentTypeId: definition.appointmentTypeId, city, verifiedTitle: definition.acuityTitle } : null;
    const broad = ["handbuilding", "paper-pigment", "painting", "parent-and-me"].includes(activity);
    if (exact && !broad) {
      const live = resolveCatalogAppointment(catalog, exact);
      const url = live ? catalogAppointmentBookingUrl(live, city) : null;
      return url ? redirectBooking(request, url) : unavailable();
    }
    if (!broad && (registry || getBookingDestinations(activity) || /^acuity-/.test(activity))) return unavailable();
    return redirectBooking(request, catalogBookingUrl(catalog, city, activity));
  } catch {
    return unavailable();
  }
}
