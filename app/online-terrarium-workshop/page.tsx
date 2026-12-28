import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowDown, CalendarDays, Clock3, Mail, PackageOpen, Sprout } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import KitGallery from "./KitGallery";
import { photoPath } from "./kits";
import s from "./workshop.module.css";

const title = "Online Terrarium Workshop with a Delivered Kit";
const description = "Choose from nine terrarium kits and join Color Cocktail Factory for a live 90-minute workshop. Plants, glassware and standard shipping to the contiguous U.S. included.";
const url = "https://colorcocktailfactory.com/online-terrarium-workshop";
const hero = photoPath + "Glasshouse-Open-Door.jpg";
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, type: "website", images: [{url: hero, alt: "Planting a glasshouse terrarium at a sunlit table"}] },
  twitter: { card: "summary_large_image", title, description, images: [hero] },
};

export const revalidate = 300;

const sessions = ["2027-02-07T15:00:00-06:00", "2027-02-21T15:00:00-06:00"];
const leadTime = 336 * 60 * 60 * 1000;
const centralDate = (time: number, full = false) => new Date(time).toLocaleDateString("en-US", {
  timeZone: "America/Chicago", month: "long", day: "numeric",
  ...(full ? {weekday: "short", year: "numeric"} : {}),
});

export default function OnlineTerrarium() {
  const dates = sessions.filter(start => Date.parse(start) - leadTime > Date.now());
  return (
    <main className={s.page} id="main-content" tabIndex={-1}>
      <header className={s.header}>
        <Link href="/" aria-label="Color Cocktail Factory home" className={s.brand}>
          <BrandLogo /><span>Color Cocktail Factory</span>
        </Link>
        <nav aria-label="Workshop navigation">
          <Link href="/events?city=virtual">Online classes</Link>
          <a href="#how">How it works</a>
          <a href="#kits">Choose a kit <ArrowDown size={15} aria-hidden="true" /></a>
        </nav>
      </header>

      <section className={s.hero} aria-labelledby="workshop-title">
        <div className={s.intro}>
          <div className={s.copy}>
            <p className={s.eyebrow}>Live online class &nbsp; / &nbsp; 90 minutes</p>
            <h1 id="workshop-title">Terrarium<br />workshop</h1>
            <p className={s.lead}>Build a tiny garden at your kitchen table. We’ll ship your kit, then plant alongside you on a live video call and show you how to care for your garden.</p>
            <div className={s.action}>
              <a href="#kits">Choose your kit <ArrowDown size={19} aria-hidden="true" /></a>
              <span>From $87.80<br />Shipping included</span>
            </div>
          </div>
        </div>
        <div className={s.cover}>
          <Image src={hero} fill unoptimized priority alt="A hand opening the door of a tiny glass garden surrounded by greenery" />
          <svg className={s.spark} viewBox="0 0 110 140" aria-hidden="true">
            <path d="M55 3Q49 54 5 66Q50 73 54 128Q65 77 105 66Q62 57 55 3Z" />
            <path d="M95 0Q93 17 80 20Q94 23 95 39Q98 23 109 20Q97 17 95 0Z" />
          </svg>
          <a href="#kits" className={s.credit}>Pictured · The Glasshouse</a>
        </div>
      </section>

      <section className={s.dates} aria-label="Class dates and registration deadlines" id="dates">
        <div className={s.schedule}>
          {dates.length > 0 ? <>
            <div><Clock3 aria-hidden="true" /><div><strong>3–4:30 p.m. Central</strong><p>1 p.m. Pacific · 4 p.m. Eastern</p></div></div>
            {dates.map(start => (
              <div key={start}><CalendarDays aria-hidden="true" /><div>
                <strong><time dateTime={start}>{centralDate(Date.parse(start), true)}</time></strong>
                <p>Book by {centralDate(Date.parse(start) - leadTime)} at 3 p.m. CT</p>
              </div></div>
            ))}
          </> : <p>Check each kit in Acuity for new dates. Registration closes 14 days before class.</p>}
        </div>
      </section>

      <section className={s.catalog} id="kits" aria-labelledby="kit-title">
        <h2 id="kit-title">Choose your kit</h2>
        <p className={s.note}>All nine designs share the same live class. Pick your favorite, then choose an available Sunday in Acuity. Each ticket covers one person, one kit and standard shipping within the contiguous U.S.</p>
        <KitGallery />
      </section>

      <section id="how" className={s.how} aria-labelledby="how-title">
        <h2 id="how-title">From box to garden</h2>
        <div className={s.steps}>
          <div><PackageOpen aria-hidden="true" /><h3>Book two weeks ahead</h3><p>Enter your delivery address in Acuity. For different kits or shipping addresses, book each person separately. Each trio comes with three vessels for one person at one address.</p></div>
          <div><Mail aria-hidden="true" /><h3>Watch your inbox</h3><p>We’ll email your joining link separately before class. Unpack your plants when they arrive and follow the care notes. Save the planting for our time together.</p></div>
          <div><Sprout aria-hidden="true" /><h3>Plant with us</h3><p>Clear a table, lay out your kit and keep a towel and some water handy. We’ll show you how to arrange your plants, add the finishing touches and care for your garden.</p></div>
        </div>
        <p className={s.help}>Questions about a kit or delivery? <a href="mailto:support@colorcocktailfactory.com">Email the studio</a></p>
      </section>
    </main>
  );
}
