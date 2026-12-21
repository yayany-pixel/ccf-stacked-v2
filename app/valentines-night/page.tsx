import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";
import { cityBookingUrl, STUDIO_BOOKING_CALENDARS } from "@/lib/booking";
import { getPublicEventInventory } from "@/lib/eventsAPI";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { nextValentine, valentineSessions, valentinesPath } from "@/lib/valentines";
import Schedule from "./Schedule";
import styles from "./valentine.module.css";

export const dynamic = "force-dynamic";

const studio = STUDIO_LOCATIONS.chicago;
const url = "https://colorcocktailfactory.com" + valentinesPath;
const portrait = "/images/classes/couple-at-the-pottery-wheel-4c62f9bae544.webp";
const alt = "Two guests smiling over a clay cup at the pottery wheel";
const picks = [
  { id: 101260659, title: "Ceramic Chess Set", copy: "Sculpt your own chess pieces together. Loser buys dinner." },
  { id: 97904101, title: "Chix Pottery", copy: "Each of you shapes and paints a little clay hen to hold rings or keys." },
];

export function generateMetadata(): Metadata {
  const { label } = nextValentine();
  const title = "Valentine’s Night in Chicago • February 14 Classes";
  const description = "Plan a date in Pilsen on " + label + ". Explore pottery, painting and more at Color Cocktail Factory. See the full day’s schedule, prices and booking links.";
  return { title, description, alternates: { canonical: url },
    openGraph: { title, description, type: "website", url, images: [{ url: portrait, alt }] },
    twitter: { title, description, card: "summary_large_image", images: [portrait] } };
}

async function daySchedule(date: string) {
  try {
    const inventory = await getPublicEventInventory(undefined, { minDate: date, maxDate: date }, STUDIO_BOOKING_CALENDARS.chicago);
    if (!inventory.catalog || !inventory.hasSchedule) return null;
    return valentineSessions(inventory.events, date, new Date());
  } catch (error) {
    console.error("Could not load the Chicago Valentine’s schedule", error);
    return null;
  }
}

export default async function ValentinesNight() {
  const { date, label } = nextValentine();
  const sessions = await daySchedule(date);
  const evening = sessions?.some(s => s.period === "Evening");
  const selected = picks.flatMap(pick => {
    const session = sessions?.find(s => s.id === pick.id);
    return session ? [{ ...pick, session }] : [];
  });
  const schema = { "@context": "https://schema.org", "@type": "CollectionPage", url,
    name: "Valentine’s Night in Chicago • " + label,
    mainEntity: { "@type": "ItemList", itemListElement: sessions?.map((s,i) => ({
      "@type": "ListItem", position: i + 1, name: s.title + " · " + s.time,
      url: "https://colorcocktailfactory.com/events/" + s.slug,
    })) } };
  return <main id="main-content" tabIndex={-1} className={styles.page}>
    {!!sessions?.length && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />}
    <div className={styles.cover}>
      <nav className={styles.mast} aria-label="Studio navigation">
        <Link href="/chicago" className={styles.brand}>Color Cocktail Factory</Link>
        <Link href="/events?city=chicago" prefetch={false}>All Chicago classes <ArrowUpRight size={16}/></Link>
      </nav>
      <header className={styles.hero}>
        <div className={styles.intro}>
          <p className={styles.eyebrow}><time dateTime={date}>{label}</time></p>
          <h1>Valentine’s<br/><em>Night</em>
            <svg aria-hidden="true" viewBox="0 0 108 90" className={styles.heart} fill="none" stroke="currentColor" strokeLinecap="round">
              <path d="M47 81C33 62 -9 38 9 17C18 7 40 15 45 39C55 8 82 -4 94 11C112 33 64 67 46 82C62 60 99 32 89 15C81 3 59 16 46 42C37 22 21 12 13 21C-1 37 32 60 53 84" strokeWidth="3.5"/>
            </svg>
          </h1>
          <p className={styles.lede}>Make a mug for your favorite person. If it leans a little, tell them it’s reaching for theirs.</p>
          {date === "2027-02-14" && <a className={styles.specials} href="/valentines-night/specials">
            <span aria-hidden="true">♥</span> 9 Valentine’s specials · Join the waitlist
          </a>}
          <div className={styles.actions}>
            <a className={styles.primary} href="#schedule">See the full day <ArrowDown size={17}/></a>
            {evening && <a className={styles.secondary} href="#evening">Evening classes <ArrowDown size={16}/></a>}
          </div>
        </div>
        <figure className={styles.photo}>
          <Image src={portrait} alt={alt} width={1080} height={1440} priority sizes="(max-width: 720px) 82vw, 425px"/>
          <div aria-hidden="true" className={styles.stamp}>
            <span>Pilsen, IL</span><strong>FEB 14</strong><span>{date.slice(0,4)}</span>
            <svg viewBox="0 0 86 35" fill="none" stroke="currentColor" strokeWidth="2">
              {[0,10,20].map(y => <path key={y} transform={"translate(0 "+y+")"} d="M1 9 C23 -10 55 25 85 4"/>)}
            </svg>
          </div>
        </figure>
      </header>
    </div>
    <div className={styles.where}>
      <a href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(studio.address)} target="_blank" rel="noopener noreferrer">
        <MapPin size={17} aria-hidden="true"/> Pilsen, Chicago <span>·</span> {studio.streetAddress} <ArrowUpRight size={15}/>
      </a>
    </div>
    {!!selected.length && <section aria-label="Featured pottery dates" className={styles.picks}>
      {selected.map(({ id, title, copy, session }) => <article key={id}>
        {session.photo && <Image src={session.photo} alt="" width={168} height={168} sizes="(max-width: 720px) 110px, 168px"/>}
        <div>
          <h2><Link href={session.detail} prefetch={false}>{title} <ArrowUpRight size={18}/></Link></h2>
          <p>{copy}</p>
          <a href={session.booking} aria-label={"Check " + title + " at " + session.time + " in Acuity"}>
            <time dateTime={session.start}>{session.time}</time>{session.price && " · " + session.price} <ArrowUpRight size={15}/>
          </a>
        </div>
      </article>)}
    </section>}
    <section id="schedule" tabIndex={-1} className={styles.schedule} aria-labelledby="times">
      <p className={styles.eyebrow}>{label} · Central time</p>
      <h2 id="times">The full day in Pilsen</h2>
      {sessions?.length ? <Schedule sessions={sessions}/> : <div className={styles.empty}>
        <p>{sessions === null ? "We couldn’t load the class schedule. Check the Chicago calendar in Acuity for February 14."
          : "No upcoming classes are listed for February 14. Explore other dates in Chicago."}</p>
        <a className={styles.primary} href={cityBookingUrl("chicago")}>Chicago calendar <ArrowUpRight size={17}/></a>
      </div>}
    </section>
    <aside className={styles.visit}>
      <h2>Meet us in Pilsen</h2><p>{studio.address}</p>
      <Link href="/events/chicago/date-night" prefetch={false}>Find another date night <ArrowUpRight size={16}/></Link>
    </aside>
  </main>;
}
