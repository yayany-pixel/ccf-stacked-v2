import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { formatInTimeZone } from "date-fns-tz";
import { ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, Clock3, MapPin, Plus, UsersRound } from "lucide-react";
import type { HomepageActivity } from "@/lib/homepage/types";
import type { NormalizedEvent } from "@/lib/eventsAPI";
import { eventBookingUrl } from "@/lib/booking";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { formatWorkshopPrice } from "@/lib/workshopFilters";
import BookingLink from "@/components/BookingLink";
import Artwork from "./Artwork";
import ClassDates from "./ClassDates";
import ShareClass from "./ShareClass";
import s from "./Workshop.module.css";

const studio = STUDIO_LOCATIONS.chicago;
const name = "Van Gogh Visits Chicago";
const description = "Paint Chicago’s skyline under a swirling Starry Night sky at Color Cocktail Factory in Pilsen. See upcoming dates for this beginner-friendly BYOB paint and sip.";
const skyline = {
  url: "/images/van-gogh/chicago.webp", width: 1550, height: 873,
  alt: "Chicago’s skyline and lakefront painted in cobalt blue with swirling stars and a golden moon.",
};

export function workshopMetadata(url: string): Metadata {
  const title = name + " | BYOB Paint & Sip in Pilsen";
  return {
    title, description, alternates: { canonical: url },
    openGraph: { type: "website", title, description, url, siteName: "Color Cocktail Factory", images: [skyline] },
    twitter: { card: "summary_large_image", title, description, images: [skyline.url] },
  };
}

const formatter = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", {
  timeZone: studio.timeZone, ...options,
});
const weekday = formatter({ weekday: "long" });
const monthDay = formatter({ month: "long", day: "numeric" });
const year = formatter({ year: "numeric" });
const time = formatter({ hour: "numeric", minute: "2-digit" });
function hours(event: NormalizedEvent) {
  const start = time.format(new Date(event.startDate));
  const end = time.format(new Date(event.endDate));
  return (start.slice(-2) === end.slice(-2) ? start.slice(0, -3) : start) + "–" + end;
}

function Stars() {
  return <svg viewBox="0 0 94 68" fill="currentColor" aria-hidden="true" className={s.stars}>
    <path d="M31 1c1 19 4 23 23 25-18 3-21 5-24 29-2-20-4-25-26-27C23 25 27 22 31 1Z"/>
    <path d="M71 29q0 13 14 16-13 1-16 18-1-15-14-17 13-3 16-17ZM65 2q0 9 9 10-9 1-10 10-1-9-10-10 9-1 11-10Z"/>
  </svg>;
}

type Props = { activity: HomepageActivity; calendar: string; sessions: NormalizedEvent[]; url: string };

export default function VanGoghWorkshop({ activity, calendar, sessions, url }: Props) {
  const next = sessions[0];
  const price = formatWorkshopPrice(activity.currentPrice, activity.priceUnit === "per ticket" ? "per person" : activity.priceUnit);
  const duration = activity.durationMinutes;
  const commonTime = next && sessions.every(event => hours(event) === hours(next)) ? hours(next) : null;
  const dates = sessions.map(event => {
    const date = new Date(event.startDate);
    const local = formatInTimeZone(date, studio.timeZone, "yyyy-MM-dd'T'HH:mm:ssXXX");
    const checkout = new URL(eventBookingUrl(event.appointmentTypeId, local, event.calendarId));
    checkout.searchParams.set("timezone", studio.timeZone);
    return {
      id: event.id, day: local.slice(0, 10), startDate: event.startDate, hours: hours(event),
      label: weekday.format(date) + ", " + monthDay.format(date) + ", " + year.format(date),
      availability: event.availability, href: event.availability === "bookable" ? checkout.href : calendar,
    };
  });
  const grouped = new Map<string, typeof dates>();
  for (const event of dates) {
    const key = event.day.slice(0, 4);
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(event);
  }
  const booking = {
    city: "chicago", classNameText: name, classId: activity.analyticsContentId || String(activity.appointmentTypeId),
    appointmentTypeId: String(activity.appointmentTypeId), classCategory: "Painting",
    displayedPrice: activity.currentPrice ?? undefined, target: "_self",
  };
  const schema = {
    "@context": "https://schema.org", "@type": "WebPage", name, url, description,
    image: new URL(skyline.url, url).href,
    mainEntity: sessions.length ? { "@type": "ItemList", name: name + " class dates",
      itemListElement: sessions.map((event, i) => ({ "@type": "ListItem", position: i + 1,
        name: name + " · " + monthDay.format(new Date(event.startDate)) + ", " + year.format(new Date(event.startDate)),
        url: new URL("/events/" + event.slug, url).href,
      })) } : undefined,
  };

  return <main className={s.page} id="main-content" tabIndex={-1}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <nav className={s.nav} aria-label="Workshop">
      <Link className={s.brand} href="/chicago">
        <Image src="/images/brand/color-cocktail-factory-logo.jpg" width={54} height={54} alt="" unoptimized />
        Color Cocktail Factory
      </Link>
      <a href="#painting">The painting</a>
      <a href="#story">The story</a>
      <a href="#visit">Plan your visit</a>
      <a className={s.navDates} href="#dates"><CalendarDays size={17} aria-hidden />Class dates</a>
    </nav>

    <header className={s.hero}>
      <div className={s.heroArt}>
        <Artwork painting={skyline} />
      </div>
      <div className={s.heroBody}>
        <p className={s.kicker}>BYOB paint &amp; sip <span>·</span> Pilsen, Chicago</p>
        <h1>Van Gogh<Stars /> <em>Visits Chicago</em></h1>
        <p className={s.intro}>Paint your own <i>Starry Night</i> over Chicago. A studio artist guides you from the first outline of the skyline to the last glowing window.</p>
        <div className={s.facts}>
          <strong>{price}</strong>
          {duration && <span>{duration % 60 === 0 ? duration / 60 + (duration === 60 ? " hour" : " hours") : duration + " min"}</span>}
          <span>Beginners welcome</span>
        </div>
        <div className={s.heroActions}>
          <a href="#dates" className={s.yellow}>Choose a date <ArrowDown size={19} aria-hidden /></a>
          {next && <p>Next class<time dateTime={next.startDate}>{weekday.format(new Date(next.startDate))}, {monthDay.format(new Date(next.startDate))}</time></p>}
        </div>
      </div>
    </header>

    <section className={s.schedule} id="dates" aria-labelledby="dates-title">
      <div className={s.scheduleHeading}>
        <h2 id="dates-title">Choose your night</h2>
        <ShareClass url={url + "#dates"} />
      </div>
      <div className={s.where}>
        {next && <p><Clock3 size={17} aria-hidden />{commonTime ? commonTime + " · Chicago time" : "All times in Chicago time"}</p>}
        <a href="#visit"><MapPin size={17} aria-hidden />{studio.streetAddress}, Pilsen</a>
      </div>
      {next ? <>
        <p className={s.hint}>For one seat, choose a date below to check availability in Acuity.</p>
        <div className={s.group}>
          <UsersRound size={22} aria-hidden />
          <p><strong>Two or more?</strong> <BookingLink {...booking} href={calendar} ctaLocation="Van Gogh group quantity">Set your quantity in Acuity <ArrowUpRight size={15} aria-hidden /></BookingLink> before choosing a date.</p>
        </div>
        <ClassDates sessions={dates} booking={booking} price={price}
          today={formatInTimeZone(new Date(), studio.timeZone, "yyyy-MM-dd")} />
        <details className={s.allDates}>
          <summary>Browse all class dates</summary>
        {Array.from(grouped, ([label, events]) => <div key={label} className={s.year}>
          <h3>{label}</h3>
          <ul className={s.dates}>
            {events.map(event => {
              const date = new Date(event.startDate);
              const direct = event.availability === "bookable";
              return <li key={event.id}>
                <BookingLink {...booking} href={event.href} ctaLocation="Van Gogh class dates"
                  ariaLabel={event.label + ", " + event.hours + " Chicago time. " +
                    (direct ? "Check date in Acuity" : "Check class calendar in Acuity")}>
                  <time dateTime={event.startDate}>
                    <span>{weekday.format(date)}{!commonTime && " · " + event.hours}</span>
                    <b>{monthDay.format(date)}</b>
                    {!direct && <span>{event.availability === "sold-out" ? "Sold out" : "Check calendar"}</span>}
                  </time>
                  <ArrowUpRight size={19} aria-hidden />
                </BookingLink>
              </li>;
            })}
          </ul>
        </div>)}
        </details>
      </> : <div className={s.fallback}>
        <p>For the latest dates and reservations, visit the class calendar.</p>
        <BookingLink {...booking} href={calendar} className={s.blue} ctaLocation="Van Gogh calendar">Check Acuity <ArrowUpRight size={18} aria-hidden /></BookingLink>
      </div>}
    </section>

    <section className={s.painting} id="painting" aria-labelledby="painting-title">
      <div className={s.pair}>
        <Image src="/images/van-gogh/pilsen-class.webp" alt="Painters at long tables in the Pilsen studio show their Chicago skylines beneath swirling blue skies." width={1448} height={1086} style={{ width: "100%", height: "auto", minWidth: 0 }} unoptimized />
        <div className={s.lesson}>
          <p className={s.kicker}>At the easel</p>
          <h2 id="painting-title">Same city.<br /><em>Different skies.</em></h2>
          <p>In April 2014, we wrote down an idea for a class. What if the John Hancock Center stood under Van Gogh’s <i>The Starry Night</i>?</p>
          <p>Start with the shape of the towers. Turn your brush in short arcs of blue to get the sky moving. Then switch on the city, one yellow window at a time.</p>
          <p>Look down the row of easels before you leave. Everyone painted Chicago. Nobody got the same sky.</p>
          <a href="#dates" className={s.textLink}>See class dates <ArrowRight size={18} aria-hidden /></a>
        </div>
      </div>
    </section>

    <article className={s.story} id="story" aria-labelledby="story-title">
      <div className={s.pair}>
        <Image src="/images/van-gogh/vincent.webp" width={820} height={1025} alt="Illustration of Vincent at his easel on a Pilsen rooftop, with the L passing behind him." unoptimized />
        <div className={s.tale}>
          <p className={s.kicker}>A little Chicago fiction</p>
          <h2 id="story-title">Starry Night Over Pilsen</h2>
          <p>After a few drinks at the Skylark, Vincent van Gogh found his way to the roof of an old warehouse in Pilsen and painted a sky that wouldn’t hold still.</p>
          <p>At dawn he took the painting to the Art Institute of Chicago.</p>
          <p>“Very recognizable,” the curator said. “Perhaps too recognizable.”</p>
          <p>“But I <i>am</i> Van Gogh.”</p>
          <p>“Of course you are. Try a beginner’s class.”</p>
          <p>Down the hall, his self-portrait looked on.</p>
          <p>That night, a Pilsen studio full of wine and strangers waved him in. Someone leaned over.</p>
          <p>“Can I borrow your yellow?”</p>
          <p className={s.last}>He gave her all of it.</p>
        </div>
      </div>
    </article>

    <section className={s.visit} id="visit" aria-labelledby="visit-title">
      <div>
        <p className={s.kicker}>Color Cocktail Factory</p>
        <h2 id="visit-title">Plan your visit</h2>
        <address>{studio.streetAddress}<br />Chicago, IL {studio.postalCode}</address>
        <a className={s.textLink} href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Color Cocktail Factory, " + studio.address)}>Get directions <ArrowUpRight size={17} aria-hidden /></a>
      </div>
      <div className={s.questions}>
        <details><summary>What if I’ve never painted before?<Plus aria-hidden /></summary>
          <p>You’re in good company. A CCF artist breaks the painting into small steps and shows you how to make each brushstroke. You choose the colors and how wild the sky gets.</p></details>
        <details><summary>Can I bring wine?<Plus aria-hidden /></summary>
          <p>Yes. Guests 21 and older may bring their own alcoholic drinks. You’re just as welcome to paint without a drink.</p></details>
        <details><summary>When can I take my painting home?<Plus aria-hidden /></summary>
          <p>That evening. Leave a little room on the trip home so nothing touches the freshly painted surface.</p></details>
        <details><summary>How do I book for two or more?<Plus aria-hidden /></summary>
          <p>Open the <BookingLink {...booking} href={calendar} ctaLocation="Van Gogh FAQ">Acuity class calendar</BookingLink>, change the quantity to your group size, then select your date and time. Complete checkout to reserve your seats.</p></details>
        <details><summary>Can we plan a private painting night?<Plus aria-hidden /></summary>
          <p>Send your ideal date and guest count through our <Link href="/private-events">private event form</Link>. Mention Van Gogh Visits Chicago so the team knows which painting you have in mind.</p></details>
      </div>
    </section>
    <div className={s.end}>
      <a className={s.blue} href="#dates">Choose a date <CalendarDays size={18} aria-hidden /></a>
      <Link className={s.textLink} href="/chicago/painting">More Chicago painting classes <ArrowRight size={18} aria-hidden /></Link>
    </div>
  </main>;
}
