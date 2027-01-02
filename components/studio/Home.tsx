import Image from "next/image";
import Link from "next/link";
import PartyRequest from "@/components/homepage/PartyRequest";
import { PRICING } from "@/lib/constants";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { potteryDateKit } from "@/lib/potteryDateKit";
import { menuFor } from "@/lib/studio/menu";
import { GOOGLE_REVIEWS, GUEST_WORDS, STUDIO_EMAIL, STUDIO_PHONE } from "@/lib/studio/proof";
import type { IconName } from "@/lib/studio/pixels";
import type { PackedClass, StudioCity, StudioSchedule } from "@/lib/studio/schedule";
import Answers from "./Answers";
import Board from "./Board";
import ClaySection from "./ClaySection";
import Header from "./Header";
import { Icon, Logo } from "./Logo";
import { ScheduleProvider } from "./Schedule";
import SiteFooter from "./SiteFooter";
import You from "./You";
import styles from "./studio.module.css";

const HERO = {
  chicago: { src: "/images/classes/pottery-date-night-shared-wheel-chicago.webp", w: 1440, h: 1080, pos: "46% 50%", alt: "Two guests at one pottery wheel, four hands on the same clay" },
  eugene: { src: "/images/classes/in-session/eugene-wheel.webp", w: 591, h: 1050, pos: "50% 34%", alt: "Two guests laughing at one pottery wheel, hands covered in clay" },
} as const;

const VALENTINES_OVER = Date.parse("2027-02-15T06:00:00Z");

type Door = { href: string; icon: IconName; title: string; text: string };
function doorsFor(city: StudioCity, now: number): Door[] {
  if (city === "eugene") return [
    { href: "/eugene/gift-cards", icon: "gift", title: "Gift cards", text: "They choose the class and the night." },
    { href: "/eugene/kids-pottery-classes", icon: "kids", title: "Kids pottery", text: "Classes for younger makers." },
    { href: "/eugene/date-night", icon: "date", title: "Date night", text: "Every Eugene class made for two." },
    { href: "/eugene/visit", icon: "pin", title: "Pottery pickup", text: "When and how to collect fired pieces." },
  ];
  return [
    ...(now < VALENTINES_OVER ? [{ href: "/valentines-night/specials", icon: "date" as const, title: "Valentine’s Night", text: "February 14, in the studio." }] : []),
    { href: "/gift-cards?city=chicago", icon: "gift", title: "Gift cards", text: "They choose the class and the night." },
    { href: "/kids", icon: "kids", title: "Kids and birthdays", text: "Classes and parties for small hands." },
    { href: potteryDateKit.path, icon: "wheel", title: "Date night at home", text: "A live online class and a mini wheel you keep." },
    { href: "/special-occasions", icon: "series", title: "Special occasions", text: "Themed nights through the year." },
    { href: "/wheel-throwing-series", icon: "pottery", title: "Keep going", text: "Wheel courses over several weeks." },
  ];
}

const CRAFT_ORDER = ["Wheel throwing", "Handbuilding", "Pottery painting", "Glass & lamps", "Candles", "Plants", "Painting", "Soap & bath", "Creative workshop"];

export default function Home({ schedule }: { schedule: StudioSchedule }) {
  const { city } = schedule, studio = STUDIO_LOCATIONS[city], hero = HERO[city], reviews = GOOGLE_REVIEWS[city], guest = GUEST_WORDS[city];
  const links = menuFor(city, true), doors = doorsFor(city, Date.parse(schedule.checkedAt));
  const crafts = new Map<string, PackedClass[]>();
  for (const item of schedule.classes) if (item.href) crafts.set(item.craft, [...(crafts.get(item.craft) ?? []), item]);
  const partyHref = city === "eugene" ? "/eugene/private-parties" : "/private-events?city=chicago";

  return (
    <div className={styles.studio} data-design="short-arms">
      <ScheduleProvider initial={schedule}>
        <Header city={city} links={links} home />
        <main id="main-content" tabIndex={-1}>
          <section className={styles.hero} data-city={city} aria-label="Welcome">
            <h1 className={styles.headline}><strong className={styles.heroTitle}>Pottery classes in {studio.label}.</strong>{" "}<span>Wobbly pots welcome.</span></h1>
            <div className={styles.heroPhoto}><Image src={hero.src} alt={hero.alt} width={hero.w} height={hero.h} priority sizes="(min-width: 1000px) 62vw, 68vw" style={{ objectPosition: hero.pos }} /></div>
            <div className={styles.pair}><Logo square={2} className={styles.pairLogo} /></div>
          </section>
          <Answers />
          <p className={styles.many}><Link href={partyHref} prefetch={false}>Eight or more? Plan a party.</Link></p>
          <Board />
          <div className={styles.party}><PartyRequest city={studio.label} href={partyHref} /></div>
          <section className={styles.proof} aria-labelledby="proof-title" data-click-section="proof">
            <Image src="/images/classes/wheel-throwing-for-beginners-f3b6679a8587.jpeg" alt="A guest at the wheel, hands covered in clay, shouting with joy in front of a wall of clay handprints" width={1440} height={1800} sizes="(min-width: 1000px) 50vw, 100vw" />
            <div>
              <You titleId="proof-title" />
              <figure><blockquote cite={guest.url}>“{guest.text}”</blockquote><figcaption><a href={guest.url} target="_blank" rel="noopener noreferrer">{guest.name}, five stars on Google</a></figcaption></figure>
              <p><a href={reviews.url} target="_blank" rel="noopener noreferrer"><strong>{reviews.rating}</strong> on Google, from {reviews.reviews} reviews.</a>{city === "chicago" && " The thing people mention most is their instructor."}</p>
            </div>
          </section>
          <ClaySection />
          <section className={styles.real} aria-labelledby="real-title" data-click-section="wobbly-pot">
            <Image src="/images/classes/handbuilt-vase-making-eugene-cover.webp" alt="An unglazed handbuilt vase that leans to one side, with a folded rim and a small clay heart on its belly" width={696} height={700} sizes="50vw" />
            <div>
              <h2 id="real-title">A wobbly pot, for example.</h2>
              <p>Built by hand for our vase class. It leans, and it has a heart.</p>
              <p><Link href={`/activities/handbuilt-vase?city=${city}`} prefetch={false}>Make a vase</Link></p>
            </div>
          </section>
          <section className={styles.doors} aria-label="More ways to come" data-click-section="doors">
            <ul>{doors.map(door => <li key={door.href}><Link href={door.href} prefetch={false}><Icon name={door.icon} size={48} /><b>{door.title}</b><span>{door.text}</span></Link></li>)}</ul>
          </section>
          {crafts.size > 0 && <section className={styles.index} aria-labelledby="index-title" data-click-section="class-index">
            <h2 id="index-title">Everything you can make here</h2>
            {CRAFT_ORDER.filter(craft => crafts.has(craft)).map(craft => <details key={craft}><summary>{craft === "Creative workshop" ? "And the rest" : craft}</summary>
              <ul>{crafts.get(craft)!.map(item => <li key={item.key}><Link href={item.href!} prefetch={false}>{item.title}</Link></li>)}</ul></details>)}
          </section>}
          <section id="our-studios" className={styles.visit} aria-labelledby="visit-title" data-click-section="visit">
            <h2 id="visit-title">Come over</h2>
            <address>
              <p><b>{studio.streetAddress}</b><br />{city === "chicago" ? "Pilsen, " : ""}{studio.addressLocality}, {studio.addressRegion} {studio.postalCode}</p>
              <p><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(studio.address)}`} target="_blank" rel="noopener noreferrer"><Icon name="pin" /> Directions</a>
                <a href={STUDIO_PHONE.href}><Icon name="phone" /> {STUDIO_PHONE.shown}</a>
                <a href={`mailto:${STUDIO_EMAIL}`}><Icon name="send" /> {STUDIO_EMAIL}</a></p>
            </address>
            <p>Bring your own bottle if you are 21 or over. Firing starts at ${PRICING.finishing.bisque} a piece and glaze at ${PRICING.finishing.glazeSolid}. You decide after you have made it, and collect it later.</p>
            <p>{city === "chicago" ? <>We also have a studio in Oregon. <a href="/eugene">Pottery classes in Eugene</a></> : <>We also have a studio in Illinois. <a href="/">Pottery classes in Chicago</a></>}</p>
          </section>
        </main>
        <SiteFooter />
      </ScheduleProvider>
    </div>
  );
}
