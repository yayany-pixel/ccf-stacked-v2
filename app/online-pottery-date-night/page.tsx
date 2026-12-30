import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, PackageOpen, Heart, RefreshCw } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import { getCatalog, getPublicClassSchedule } from "@/lib/askccf/catalog";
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
  const appointmentTypeId = String(kit.id);
  // A new Acuity group type has a direct URL before the scheduler accepts it.
  // Keep inquiries open until a Chicago kit session exists, even on API errors.
  const [catalog, sessions] = await Promise.all([
    getCatalog({ timeoutMs: 6000 }).catch(() => []),
    getPublicClassSchedule(90, true, { appointmentTypeId, calendarId, timeoutMs: 6000 }).catch(() => []),
  ]);
  const workshop = catalog.find(item => item.id === appointmentTypeId && item.location === "online");
  const scheduled = workshop && sessions.some(slot => Number(slot.appointmentTypeID) === kit.id &&
    Number(slot.calendarID) === calendarId && Date.parse(slot.time) > Date.now());
  const price = workshop?.pricing.price ?? 149;
  const duration = workshop?.durationMinutes ?? 90;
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
              {scheduled ? "View dates in Acuity" : "Email us for dates"} <ArrowRight size={17} aria-hidden />
            </a>
            <span><strong>${price} for two</strong><br />Kit and shipping included</span>
          </div>
          <p className={s.studios}>Choose quantity 1 for one couple. Book at least 14 days ahead for delivery to one address in the contiguous U.S.</p>
        </div>
      </div>
      <div className={s.cover}>
        <Image src={kit.photo.path} alt={kit.photo.alt} fill unoptimized priority />
      </div>
    </section>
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
