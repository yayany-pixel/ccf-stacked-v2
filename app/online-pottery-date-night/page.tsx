import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, PackageOpen, Heart, RefreshCw } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import { upcomingPotteryDates, local, type PotterySession } from "@/lib/potteryDateSessions";
import { appointmentBookingUrl, STUDIO_KIT_CALENDARS } from "@/lib/booking";
import { potteryDateKit as kit } from "@/lib/potteryDateKit";
import s from "../online-terrarium-workshop/workshop.module.css";

const url = "https://colorcocktailfactory.com" + kit.path;
const title = "Pottery Wheel Date Night at Home for Two";
const description = "Join a live online pottery class from Chicago. We ship a mini electric wheel, air-dry clay and tools for two. You keep the wheel.";
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, images: [{ url: kit.photo.path, alt: kit.photo.alt }] },
  twitter: { card: "summary_large_image", title, description, images: [kit.photo.path] },
};

export const dynamic = "force-dynamic";

export default async function PotteryDateNight() {
  const calendarId = STUDIO_KIT_CALENDARS.chicago;
  const dates = await upcomingPotteryDates();
  const scheduled = dates.length > 0;
  const price = dates[0]?.price ?? 149;
  const duration = dates[0]?.duration ?? 90;
  const months = new Map<string, PotterySession[]>();
  for (const session of dates) {
    const month = local(session.start, "MMMM yyyy");
    months.set(month, [...(months.get(month) ?? []), session]);
  }
  return <main id="main-content" tabIndex={-1} className={s.page}>
    <header className={s.header}>
      <Link href="/" className={s.brand} aria-label="Color Cocktail Factory home">
        <BrandLogo /><span>Color Cocktail Factory</span>
      </Link>
      <nav aria-label="Workshop navigation">
        <Link href="/chicago">Chicago classes</Link>
        <Link href="/events?city=virtual">Online classes</Link>
      </nav>
    </header>
    <section className={s.hero} aria-labelledby="date-title">
      <div className={s.intro}>
        <div className={s.copy}>
          <p className={s.eyebrow}>Live online from Chicago · {duration} minutes</p>
          <h1 id="date-title" style={{ fontSize: "clamp(3rem, 6vw, 6.3rem)", lineHeight: 0.98 }}>Pottery Wheel<br />Date Night<br />at Home</h1>
          <p className={s.lead}>Clear a corner of the kitchen table. We’ll send you a mini pottery wheel and teach you both to make a ring dish for each other. The wheel is yours to keep.</p>
          <div className={s.action} style={{ flexWrap: "wrap" }}>
            <a href={scheduled ? appointmentBookingUrl(kit.id, calendarId) : kit.inquiry}>
              {scheduled ? "View dates in Calendar" : "Email us for dates"} <ArrowRight size={17} aria-hidden />
            </a>
            <span><strong>${price} for two</strong><br />Kit and shipping included</span>
          </div>
          {scheduled && <p className={s.studios}><a href="#dates">Browse individual dates and shipping deadlines ↓</a></p>}
          <p className={s.studios}>Choose quantity 1 for one couple. Book at least 14 days ahead for delivery to one address in the contiguous U.S.</p>
        </div>
      </div>
      <div className={s.cover}>
        <Image src={kit.photo.path} alt={kit.photo.alt} fill unoptimized priority />
      </div>
    </section>
    {scheduled && <section className={s.calendar} id="dates" aria-labelledby="dates-title">
      <div className={s.calendarHead}>
        <h2 id="dates-title">Choose your date night</h2>
        <p>Chicago time · Select a date for booking and shipping details</p>
      </div>
      <nav aria-label="Jump to a month" className="mt-5 flex flex-wrap gap-2">
        {Array.from(months, ([month, sessions]) =>
          <a key={month} className="rounded-full border border-current px-3 py-1 text-sm hover:underline" href={"#month-" + sessions[0].day.slice(0,7)}>{month.split(" ")[0]}</a>)}
      </nav>
      <div className={s.months} style={{ rowGap: "2rem" }}>
        {Array.from(months, ([month, sessions]) => <div key={month} id={"month-" + sessions[0].day.slice(0,7)}>
          <h3>{month}</h3>
          {sessions.map(session => <Link key={session.day} prefetch={false} href={session.href} className={s.dateLink}>
            <time dateTime={session.start}>{local(session.start, "EEEE, MMM d")}</time>
            <span>{local(session.start, "h:mm a")}</span>
            <ArrowRight aria-hidden size={18} />
          </Link>)}
        </div>)}
      </div>
    </section>}
    <section className={s.how} aria-labelledby="how-title">
      <h2 id="how-title">Your night in</h2>
      <div className={s.steps}>
        <div>
          <PackageOpen aria-hidden />
          <h3>Open your kit</h3>
          <p>Inside you’ll find a mini electric wheel, air-dry clay and shaping tools. Cover a sturdy table near an outlet and grab a towel and a small bowl of water. We’ll email your class link separately.</p>
        </div>
        <div>
          <RefreshCw aria-hidden />
          <h3>Take turns on the wheel</h3>
          <p>Your instructor will show you how to center the clay, press a hollow into it and lift the rim. While one of you throws, the other can sketch a design for the dish. Then swap places. First timers welcome.</p>
        </div>
        <div>
          <Heart aria-hidden />
          <h3>Leave a secret message</h3>
          <p>When the clay is firm enough to handle, add a date, a nickname or an inside joke to the underside. Let your dishes air-dry before you trade. They’re decorative keepsakes for rings and other small treasures. No kiln needed.</p>
        </div>
      </div>
      <p className={s.help}>Questions about shipping or class dates? <a href={kit.inquiry}>Email the studio</a></p>
    </section>
  </main>;
}
