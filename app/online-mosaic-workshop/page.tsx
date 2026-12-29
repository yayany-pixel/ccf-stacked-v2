import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, Clock3, Mail, PackageOpen } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import { kits, photoPath, price, settings, support, workshopPath, quoteEmail } from "./kits";
import { loadSchedule } from "./schedule.server";
import Booking from "./Booking";
import s from "../online-terrarium-workshop/workshop.module.css";
import m from "./mosaic.module.css";

const url = "https://colorcocktailfactory.com" + workshopPath;
const title = "Online Mosaic Trivet Class with a Delivered Kit";
const description = "Choose from " + kits.length + " mosaic designs and join a live online class to make a 6-inch ceramic trivet. We ship the kit to your U.S. address.";
const photo = photoPath + kits[1].image;
export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, images: [{ url: photo, alt: kits[1].alt }] },
  twitter: { card: "summary_large_image", title, description, images: [photo] },
};

// Acuity responses use the short cache in loadSchedule. Recalculate the shipping
// deadline on every visit, including when an open page crosses a cutoff.
export const dynamic = "force-dynamic";

export default async function MosaicWorkshop() {
  const schedule = await loadSchedule(Date.now());
  const now = Date.now();
  return <main id="main-content" tabIndex={-1} className={s.page + " " + m.page}>
    <header className={s.header}>
      <Link href="/" aria-label="Color Cocktail Factory home" className={s.brand}>
        <BrandLogo /><span>Color Cocktail Factory</span>
      </Link>
      <nav aria-label="Mosaic workshop navigation">
        <Link href="/online-mosaic-frame-workshop">Mosaic frames</Link>
        <a href="#how">How it works</a>
        <a href="#kits">See designs <ArrowDown aria-hidden size={15} /></a>
      </nav>
    </header>
    <section className={s.hero} aria-labelledby="mosaic-title">
      <div className={s.intro}>
        <div className={s.copy}>
          <p className={s.eyebrow}>Live online class · {settings.durationMinutes} minutes</p>
          <h1 id="mosaic-title">Mosaic<br />trivets</h1>
          <p className={s.lead}>A sunflower for your teapot, a little dragon for the kitchen shelf. Pick a pattern and we’ll send the tiles to your door. Join us online to piece it together.</p>
          <div className={s.action}>
            <a href="#dates">Choose a date <ArrowDown aria-hidden size={18} /></a>
            <span><strong>{price}</strong> per person<br />Includes shipping to {settings.deliveryZip}</span>
          </div>
          <p className={m.quote}>Other U.S. ZIP code? <a href={quoteEmail()}>Get a delivery quote before booking.</a></p>
        </div>
      </div>
      <div className={s.cover + " " + m.cover}>
        <div className={m.cluster}>
          {[kits[0], kits[2], kits[1]].map(kit => <div key={kit.name}>
            <Image src={photoPath + kit.image} alt={kit.alt} fill unoptimized priority={kit === kits[1]} />
          </div>)}
        </div>
        <svg className={s.spark} viewBox="0 0 90 90" aria-hidden>
          <path d="M32 0Q34 28 64 34Q37 37 32 69Q27 39 0 34Q27 29 32 0M72 49Q74 65 89 69Q75 71 72 88Q68 72 54 69Q68 66 72 49" />
        </svg>
        <a href="#kits" className={s.credit}>Browse all {kits.length} designs ↓</a>
      </div>
    </section>

    <Booking schedule={schedule} now={now} />

    <section className={s.how} id="how" aria-labelledby="how-title">
      <h2 id="how-title">From box to tabletop</h2>
      <div className={s.steps}>
        <div>
          <PackageOpen aria-hidden />
          <h3>Unpack your kit</h3>
          <p>Each ticket covers one person, live instruction and one kit shipped directly to the attendee. Inside you’ll find a 6 × 6 inch ceramic base, an iron display stand, precut tiles, adhesive, grout, gloves and small tools.</p>
        </div>
        <div>
          <Mail aria-hidden />
          <h3>Make it together</h3>
          <p>We’ll email your joining details separately before class. Set out a few bowls for sorting tiles and cover your work surface. We’ll help you lay out your pattern, adjust the spacing and glue the pieces in place.</p>
        </div>
        <div>
          <Clock3 aria-hidden />
          <h3>Finish at home</h3>
          <p>We’ll demonstrate grouting on a prepared sample. You may have a few more tiles to place after class. Let the glue dry for at least 12 hours before grouting, then give the grout 24 hours to cure before using your trivet.</p>
        </div>
      </div>
      <p className={s.help}>Questions about your kit? <a href={"mailto:" + support}>Email the studio</a></p>
    </section>
  </main>;
}
