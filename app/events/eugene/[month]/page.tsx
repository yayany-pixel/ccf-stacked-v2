import { guides } from "@/lib/visibility";
import { StudioGuide } from "@/components/StudioGuide";
import EventsPage from "@/components/studio/EventsPage";
import { notFound } from "next/navigation";
import { studioMonths } from "@/lib/chicagoDates";
import { studioMonthEvents } from "@/lib/eventsAPI";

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
  const title = new Date(range.minDate + "T12:00Z").toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "America/Los_Angeles" });
  return <EventsPage studio="eugene" title={`Eugene classes in ${title}.`} events={await studioMonthEvents("eugene", range)} now={new Date()} empty="No public sessions are listed for this month yet." />;
}
