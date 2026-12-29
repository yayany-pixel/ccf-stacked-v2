import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowRight, Mail, PackageOpen, Sprout } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import { terrariumPath, terrariumSessions, type TerrariumSession, sessionDate, sessionHref, deadline, bookingDeadline } from "@/lib/terrariumSessions";
import OnlineWorkshopCalendar, { KitHeading } from "@/components/OnlineWorkshopCalendar";
import TerrariumArticles from "@/components/TerrariumArticles";
import KitGallery from "./KitGallery";
import { kits, photoPath, priceLabel } from "./kits";
import s from "./workshop.module.css";

const byPrice = [...kits].sort((a, b) => a.price - b.price);

function KitComparison() {
  return (
    <details className={s.comparison}>
      <summary>Compare all {kits.length} kits by price and project</summary>
      <table aria-label="Workshop kits from lowest to highest price">
        <thead>
          <tr><th scope="col">Kit</th><th scope="col">What you’ll make</th><th scope="col">Per person</th></tr>
        </thead>
        <tbody>
          {byPrice.map(kit => (
            <tr key={kit.appointment}>
              <th scope="row">{kit.name}<small>{kit.type}</small></th>
              <td>{kit.description}</td>
              <td>{priceLabel(kit.price)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

export default function Workshop({ session }: { session?: TerrariumSession }) {
  const now = Date.now();
  const next = !session && terrariumSessions.find(item => deadline(item) > now);
  const closed = !!session && deadline(session) <= now;
  const featured = kits.find(kit => kit.name === session?.featured);
  const [file, alt] = session?.slug && featured ? featured.photos[0] :
    ["Glasshouse-Open-Door.jpg", "A hand opening the door of a tiny glass garden surrounded by greenery"];
  const calendar = terrariumPath + "#dates";
  const target = closed ? calendar : session ? "#kits" : "#dates";
  const action = closed ? "Other dates" : session ? "Choose your kit" : "Choose a date";
  return (
    <main className={s.page} id="main-content" tabIndex={-1}>
      <header className={s.header}>
        <Link href="/" aria-label="Color Cocktail Factory home" className={s.brand}>
          <BrandLogo /><span>Color Cocktail Factory</span>
        </Link>
        <nav aria-label="Workshop navigation">
          {session ? <Link href={calendar}>All dates</Link> : <Link href="/events?city=virtual">Online classes</Link>}
          <a href="#how">How it works</a>
          <a href={closed ? calendar : "#kits"}>{closed ? "Other dates" : "Choose a kit"} <ArrowDown size={15} aria-hidden="true" /></a>
        </nav>
      </header>
      <section className={s.hero} aria-labelledby="workshop-title">
        <div className={s.intro}>
          <div className={s.copy}>
            <p className={s.eyebrow}>Live online class &nbsp; / &nbsp; 90 minutes</p>
            <h1 id="workshop-title">Terrarium<br />workshop{session && <span className={s.heroDate}><time dateTime={session.start}>Sunday, {sessionDate(session, true)}</time></span>}</h1>
            <p className={s.lead}>{session?.intro || "Choose one of nine terrarium kits and we’ll ship it to your door in the contiguous U.S. Join us live to plant your garden and learn how to care for it."}</p>
            <div className={s.action}>
              <a href={target}>{action} <ArrowDown size={19} aria-hidden="true" /></a>
              <span>From {priceLabel(byPrice[0].price)}<br />Shipping included</span>
            </div>
            {next && (
              <Link className={s.nextDate} href={sessionHref(next)}>
                <strong>Next class · <time dateTime={next.start}>Sunday, {sessionDate(next)}</time></strong>
                <span>Book by {bookingDeadline(next)} <ArrowRight size={16} aria-hidden="true" /></span>
              </Link>
            )}
          </div>
        </div>
        <div className={s.cover}>
          <Image src={photoPath + file} fill unoptimized priority alt={alt} />
          <svg className={s.spark} viewBox="0 0 110 140" aria-hidden="true">
            <path d="M55 3Q49 54 5 66Q50 73 54 128Q65 77 105 66Q62 57 55 3Z" />
            <path d="M95 0Q93 17 80 20Q94 23 95 39Q98 23 109 20Q97 17 95 0Z" />
          </svg>
          <a href={session?.tip ? "#design" : "#kits"} className={s.credit}>Pictured · {session?.featured || "The Glasshouse"}</a>
        </div>
      </section>

      <OnlineWorkshopCalendar kind="terrarium" now={now} initialStart={session?.start}>
        <section className={s.catalog} id="kits" aria-labelledby="kit-title">
          <KitHeading id="kit-title" />
          <p className={s.note}>All nine designs share the same live class. Choose a kit to check availability and book in Acuity. Each ticket covers one person, one kit and standard shipping within the contiguous U.S.</p>
          <KitComparison />
          <KitGallery />
        </section>
      </OnlineWorkshopCalendar>

      {session?.tip && featured && <aside className={s.idea} id="design">
        <div className={s.ideaPhoto}>
          <Image src={photoPath + (featured.photos[1] || featured.photos[0])[0]} alt={(featured.photos[1] || featured.photos[0])[1]} fill unoptimized />
        </div>
        <div><p className={s.eyebrow}>Design idea for {sessionDate(session)}</p><h2>{session.featured}</h2>
          <p>{session.tip}</p>
          <Link href={calendar} className={s.other}>Explore other dates <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </aside>}
      <section id="how" className={s.how} aria-labelledby="how-title">
        <h2 id="how-title">From box to garden</h2>
        <div className={s.steps}>
          <div><PackageOpen aria-hidden="true" /><h3>Book two weeks ahead</h3><p>Enter your delivery address in Acuity. For different kits or shipping addresses, book each person separately. Each trio comes with three vessels for one person at one address.</p></div>
          <div><Mail aria-hidden="true" /><h3>Watch your inbox</h3><p>We’ll email your joining link separately before class. Unpack your plants when they arrive and follow the care notes. Save the planting for our time together.</p></div>
          <div><Sprout aria-hidden="true" /><h3>Plant with us</h3><p>Clear a table, lay out your kit and keep a towel and some water handy. We’ll show you how to arrange your plants, add the finishing touches and care for your garden.</p></div>
        </div>
        <aside className={s.teams} aria-label="Team workshops">
          <h3>Plant together from different cities</h3>
          <p>Planning a team workshop? Tell us your group size, preferred dates and delivery states so we can check timing and kit options.</p>
          <a href="mailto:support@colorcocktailfactory.com?subject=Online%20terrarium%20team%20workshop&amp;body=Group%20size%3A%20%0D%0APreferred%20dates%3A%20%0D%0ADelivery%20states%3A%20">Ask about a team workshop</a>
        </aside>
        <p className={s.help}>Questions about a kit or delivery? <a href="mailto:support@colorcocktailfactory.com">Email the studio</a></p>
      </section>
      <TerrariumArticles />
    </main>
  );
}
