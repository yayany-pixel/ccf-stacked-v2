import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Heart, PackageOpen, RefreshCw } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import MetaActivityView from "@/components/MetaActivityView";
import { potteryDateKit as kit } from "@/lib/potteryDateKit";
import { local, origin, potterySchedule, type PotterySession } from "@/lib/potteryDateSessions";
import s from "../../online-terrarium-workshop/workshop.module.css";

export const dynamic = "force-dynamic";
type Props = { params: { date: string } };
const calendar = kit.path + "#dates";
const photo = origin + kit.photo.path;

function details(session: PotterySession) {
  const day = local(session.start, "EEEE, MMMM d, yyyy");
  const time = local(session.start, "h:mm") + "–" + local(session.end, "h:mm a") + " Chicago time";
  const title = "Online Pottery Wheel Date Night | " + local(session.start, "MMM d, yyyy");
  const deadline = local(session.cutoff, "MMM d 'at' h:mm a");
  const description = "Make a pair of ring dishes together on " + local(session.start, "MMM d") +
    ", " + time + ". $" + session.price + " for two includes a wheel, clay and shipping. Book by " + deadline + " CT.";
  return { title, description, day, time, url: origin + session.href };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const session = (await potterySchedule()).find(item => item.day === params.date);
  if (!session) notFound();
  const { title, description, url } = details(session);
  return {
    title, description, alternates: { canonical: url },
    robots: { index: Date.parse(session.end) > Date.now(), follow: true },
    openGraph: { title, description, url, images: [{ url: photo, alt: kit.photo.alt }] },
    twitter: { card: "summary_large_image", title, description, images: [photo] },
  };
}

export default async function PotteryDate({ params }: Props) {
  const dates = await potterySchedule();
  const index = dates.findIndex(item => item.day === params.date);
  if (index < 0) notFound();
  const session = dates[index];
  const { day, time, url, description } = details(session);
  const now = Date.now();
  const beforeDeadline = now < Date.parse(session.cutoff);
  const ended = now >= Date.parse(session.end);
  const neighbors = [dates[index - 1], dates[index + 1]].filter(item => item && Date.parse(item.end) > now);
  const event = {
    "@context": "https://schema.org", "@type": "EducationEvent", "@id": url + "#event",
    name: "Pottery Wheel Date Night at Home for Two — " + day,
    url, description, image: [photo], startDate: session.start, endDate: session.end,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    location: { "@type": "VirtualLocation", url },
    organizer: { "@type": "Organization", name: "Color Cocktail Factory", url: origin },
    offers: beforeDeadline ? {
      "@type": "Offer", name: "One couple and one shipped wheel kit",
      price: session.price, priceCurrency: "USD", url: session.booking, validThrough: session.cutoff,
    } : undefined,
  };

  return <main id="main-content" tabIndex={-1} className={s.page}>
    {!ended && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(event).replace(/</g, "\\u003c") }} />}
    {beforeDeadline && <MetaActivityView id={"pottery-date-night-" + session.day} name={event.name} city="online" url={session.booking} price={session.price} />}
    <header className={s.header}>
      <Link href="/" className={s.brand} aria-label="Color Cocktail Factory home">
        <BrandLogo /><span>Color Cocktail Factory</span>
      </Link>
      <nav aria-label="Workshop navigation">
        <Link href="/events?city=virtual">Online classes</Link>
        <Link href={calendar}>All dates</Link>
      </nav>
    </header>
    <section className={s.hero} aria-labelledby="session-title">
      <div className={s.intro}>
        <div className={s.copy}>
          <p className={s.eyebrow}>Live online from Chicago · {session.duration} minutes</p>
          <h1 id="session-title" style={{ fontSize: "clamp(3rem, 5.8vw, 6rem)", lineHeight: .98 }}>
            Pottery Wheel<br />Date Night<br />at Home
            <time className={s.heroDate} dateTime={session.start}>{day}</time>
          </h1>
          <p className={s.lead}><strong>{time}</strong></p>
          <p className={s.studios}>{session.day.endsWith("-02-14") ? "Spend Valentine’s evening making each other a gift. " : ""}Take turns at a mini pottery wheel and shape a ring dish for each other. We’ll guide you live, right at your kitchen table. Beginners welcome.</p>
          <div className={s.action} style={{ flexWrap: "wrap" }}>
            {beforeDeadline
              ? <a href={session.booking}>Book {local(session.start, "MMM d")} for two <ArrowRight size={17} aria-hidden /></a>
              : <Link href={calendar}>Choose another date <ArrowRight size={17} aria-hidden /></Link>}
            <span><strong>&#36;{session.price} for two</strong><br />Kit and shipping included</span>
          </div>
          <p className={s.studios}>{beforeDeadline
            ? <>Choose quantity 1 for one couple. Book by <strong><time dateTime={session.cutoff}>{local(session.cutoff, "EEEE, MMMM d 'at' h:mm a")}</time> Chicago time</strong> so we can ship your kit.</>
            : ended ? "This date night has ended." : "The shipping deadline for this date has passed. Already booked? Check your email for your class link."}</p>
        </div>
      </div>
      <div className={s.cover}><Image src={kit.photo.path} alt={kit.photo.alt} fill unoptimized priority /></div>
    </section>
    <section className={s.how} aria-labelledby="plan">
      <h2 id="plan">Your night in</h2>
      <div className={s.steps}>
        <div>
          <PackageOpen aria-hidden />
          <h3>Before {local(session.start, "MMMM d")}</h3>
          <p>We ship one mini electric wheel, air-dry clay and tools for two to one address in the contiguous U.S. Standard shipping is included. Your class link arrives by email.</p>
        </div>
        <div>
          <RefreshCw aria-hidden />
          <h3>At {local(session.start, "h:mm a")} Central</h3>
          <p>Set out a towel and a small bowl of water near an outlet. Join us online to learn how to center the clay, open a hollow and lift the rim. Then switch places.</p>
        </div>
        <div>
          <Heart aria-hidden />
          <h3>A little secret</h3>
          <p>When the clay firms up, inscribe “{local(session.start, "MM.dd.yy")}” or an inside joke underneath. Let the dishes air-dry, then trade your decorative keepsakes. The wheel is yours to keep.</p>
        </div>
      </div>
      <p className={s.help}>Questions about your kit? <a href={kit.inquiry}>Email the studio</a></p>
    </section>
    <nav className={s.calendar} aria-label="More pottery date nights">
      <div className={s.calendarHead}><h2>Other date nights</h2><Link className={s.other} href={calendar}>All dates <ArrowRight size={17} aria-hidden /></Link></div>
      <div className="mt-6">
        {neighbors.map(item => <Link key={item.day} className={s.dateLink} href={item.href} prefetch={false}>
          <time dateTime={item.start}>{local(item.start, "EEEE, MMMM d")}</time>
          <span>{local(item.start, "h:mm a")} CT</span>
          <ArrowRight size={18} aria-hidden />
        </Link>)}
      </div>
    </nav>
  </main>;
}
