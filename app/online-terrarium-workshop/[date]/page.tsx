import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { springSessions, terrariumOrigin, sessionDate, bookingDeadline, terrariumBooking, deadline } from "@/lib/terrariumSessions";
import { kits, photoPath } from "../kits";
import Workshop from "../Workshop";

export const revalidate = 300;
export const dynamicParams = false;
export const generateStaticParams = () => springSessions.map(session => ({ date: session.slug }));
type Props = {params: {date: string}};

function sessionDetails(slug: string) {
  const session = springSessions.find(item => item.slug === slug);
  if (!session) notFound();
  const url = terrariumOrigin + "/" + slug;
  const featured = kits.find(kit => kit.name === session.featured)!;
  const [file, alt] = featured.photos[0];
  const image = "https://colorcocktailfactory.com" + photoPath + file;
  const title = "Online Terrarium Workshop | " + sessionDate(session, true);
  const description = "Join us " + sessionDate(session, true) + " at 3 p.m. Central. Make " + session.featured +
    " or pick another kit. Standard shipping included. Book by " + bookingDeadline(session) + ".";
  return {session, url, image, alt, title, description};
}

export function generateMetadata({params}: Props): Metadata {
  const {session, url, image, alt, title, description} = sessionDetails(params.date);
  return {
    title, description, alternates: {canonical: url},
    robots: {index: Date.parse(session.start) + 90 * 60000 > Date.now(), follow: true},
    openGraph: {title, description, url, type: "website", images: [{url: image, alt}]},
    twitter: {card: "summary_large_image", title, description, images: [image]},
  };
}

export default function WorkshopDate({params}: Props) {
  const {session, url, image, title, description} = sessionDetails(params.date);
  const course = {
    "@context": "https://schema.org", "@type": "Course", url, image, name: title, description,
    provider: {"@type": "Organization", name: "Color Cocktail Factory", url: "https://colorcocktailfactory.com/"},
    hasCourseInstance: {
      "@type": "CourseInstance", courseMode: "online", startDate: session.start,
      endDate: session.start.replace("T15:00:", "T16:30:"), duration: "PT90M",
      offers: kits.map(kit => ({
        "@type": "Offer", name: kit.name, price: kit.price, priceCurrency: "USD",
        url: terrariumBooking(kit.appointment, session.start),
        validThrough: new Date(deadline(session)).toISOString(),
      })),
    },
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(course).replace(/</g, "\\u003c")}} />
    <Workshop session={session} />
  </>;
}
