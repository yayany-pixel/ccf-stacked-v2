import { guides } from "@/lib/visibility";
import { StudioGuide } from "@/components/StudioGuide";
import Link from "next/link";
import { notFound } from "next/navigation";
import { studioMonths } from "@/lib/chicagoDates";
import { studioMonthEvents } from "@/lib/eventsAPI";
import { formatClassTime } from "@/lib/askccf/schedule";

export const dynamic = "force-dynamic";

type Props = { params: { month: string } };
export function generateMetadata({ params }: Props) {
  const label = Object.hasOwn(guides,params.month) ? guides[params.month as keyof typeof guides] : params.month;
  return {title: "Eugene workshops | "+label, alternates:{canonical:"https://colorcocktailfactory.com/events/eugene/"+params.month}};
}

export default async function EugeneMonth({ params }: Props) {
  if (Object.hasOwn(guides,params.month)) return <StudioGuide city="eugene" view={params.month as keyof typeof guides}/>;
  const range = studioMonths("eugene").find(item => item.month === params.month);
  if (!range) notFound();
  const events = await studioMonthEvents("eugene", range);
  const title = new Date(range.minDate + "T12:00Z").toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "America/Los_Angeles" });
  return <main id="main-content" tabIndex={-1} className="mx-auto max-w-4xl px-5 py-12">
    <Link className="underline" href="/events">All upcoming events</Link>
    <h1 className="my-5 font-serif text-4xl text-accent">Eugene workshops in {title}</h1>
    <p>3295 Cross Street, Eugene, OR 97402 · All times are local to Eugene.</p>
    {!events ? <p className="my-6">The schedule is temporarily unavailable. Please try again shortly.</p>
      : !events.length ? <p className="my-6">No upcoming public sessions are listed for this month yet.</p>
      : <ul className="mt-6 divide-y divide-border">{events.map(event =>
        <li key={event.slug} className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div><time dateTime={event.startDate} className="text-sm">{formatClassTime(event.startDate, "eugene")}</time>
            <h2 className="text-lg font-semibold"><Link prefetch={false} href={"/events/" + event.slug} className="underline">{event.title}</Link></h2>
            {event.formattedPrice}</div>
          {event.availability === "bookable" ? <a className="rounded-full border px-5 py-2" href={event.bookingUrl}>Book this session</a>
            : <span>{event.availability === "sold-out" ? "Sold out" : event.availability === "closed" ? "Registration closed" : "Check availability"}</span>}
        </li>)}</ul>}
  </main>;
}
