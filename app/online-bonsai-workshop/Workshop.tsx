import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowRight, Clock3, CalendarDays, PackageOpen, Mail, Scissors } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import { bonsaiPath, bonsaiSessions, bonsaiHref, bonsaiDate, bonsaiDeadline, bonsaiCutoff, type BonsaiSession } from "@/lib/bonsaiSessions";
import KitGallery from "./KitGallery";
import s from "../online-terrarium-workshop/workshop.module.css";
import b from "./workshop.module.css";

export default function Workshop({session}: {session?: BonsaiSession}) {
  const dates = bonsaiSessions.filter(item => bonsaiCutoff(item) > Date.now());
  const closed = !!session && bonsaiCutoff(session) <= Date.now();
  const calendar = bonsaiPath + "#dates";
  return <main className={s.page} id="main-content" tabIndex={-1}>
    <header className={s.header}>
      <Link href="/" className={s.brand} aria-label="Color Cocktail Factory home"><BrandLogo /><span>Color Cocktail Factory</span></Link>
      <nav aria-label="Bonsai workshop navigation">
        <Link href={session ? calendar : "/events?city=virtual"}>{session ? "All dates" : "Online classes"}</Link>
        <a href="#how">How it works</a><a href={closed ? calendar : "#kits"}>{closed ? "Other dates" : "Choose a tree"} <ArrowDown size={15} aria-hidden="true" /></a>
      </nav>
    </header>

    <section className={s.hero} aria-labelledby="bonsai-title">
      <div className={s.intro}><div className={s.copy}>
        <p className={s.eyebrow}>Live online class &nbsp; / &nbsp; 90 minutes</p>
        <h1 className={b.title} id="bonsai-title">Bonsai<br />workshop{session && <span className={s.heroDate}><time dateTime={session.start}>Sunday, {bonsaiDate(session, true)}</time></span>}</h1>
        <p className={s.lead}>Find the little tree in all those leaves. We’ll deliver a live bonsai kit and pruning shears, then guide you through potting, shaping and everyday care from home.</p>
        <div className={s.action}>
          <a href={closed ? calendar : session ? "#kits" : "#dates"}>{closed ? "Other dates" : session ? "Choose your tree" : "Choose a date"} <ArrowDown size={18} aria-hidden="true" /></a>
          <span>Complete kits from $245.80<br />Standard shipping included</span>
        </div>
      </div></div>
      <div className={s.cover}>
        <Image src="/images/online-bonsai/ficus-detail.jpg" alt="Sunlit oval leaves on a living Green Island Ficus tree" fill priority unoptimized />
        <svg className={s.spark} viewBox="0 0 110 140" aria-hidden="true"><path d="M55 3Q49 54 5 66Q50 73 54 128Q65 77 105 66Q62 57 55 3Z" /></svg>
        <a href="#kits" className={s.credit}>Live trees · Your own little landscape</a>
      </div>
    </section>

    {session ? <section className={s.dates} aria-label="Bonsai class time and registration deadline"><div className={s.schedule}>
      <div><Clock3 aria-hidden="true" /><div><strong>11 a.m.–12:30 p.m. Central</strong><p>9 a.m. Pacific · Noon Eastern</p></div></div>
      <div><CalendarDays aria-hidden="true" /><div><strong>{closed ? "Registration closed" : "Reserve your tree"}</strong><p>{closed ? "Please choose another Sunday." : "Book by " + bonsaiDeadline(session)}</p></div></div>
      <div><Link href={calendar} className={s.other}>All workshop dates <ArrowRight size={18} aria-hidden="true" /></Link></div>
    </div></section> : <section className={s.dates} id="dates" aria-labelledby="bonsai-calendar">
      <div className={s.calendar}>
        <div className={s.calendarHead}><h2 id="bonsai-calendar">Bonsai calendar</h2><p><Clock3 size={18} aria-hidden="true" /> First &amp; third Sundays</p></div>
        <p className={b.time}>11 a.m.–12:30 p.m. Central · 9 a.m. Pacific · Noon Eastern</p>
        <div className={s.months}>
          {[...new Set(dates.map(item=>item.start.slice(0,7)))].map(month=><div key={month}>
            <h3>{new Date(dates.find(item=>item.start.startsWith(month))!.start).toLocaleDateString("en-US",{timeZone:"America/Chicago",month:"long",year:"numeric"})}</h3>
            {dates.filter(item=>item.start.startsWith(month)).map(item=><Link className={s.dateLink} key={item.slug} href={bonsaiHref(item)}>
              <span><time dateTime={item.start}>Sunday, {bonsaiDate(item)}</time><small>Book by {bonsaiDeadline(item)}</small></span><ArrowRight size={20} aria-hidden="true" />
            </Link>)}
          </div>)}
        </div>
        {!dates.length && <p>Please check the kit booking links for new dates.</p>}
      </div>
    </section>}

    <section className={s.catalog} id="kits" aria-labelledby="tree-choices">
      <h2 id="tree-choices">{session && !closed ? "Your tree for " + bonsaiDate(session) : "Choose your tree"}</h2>
      <p className={s.note}>Hawaiian Umbrella and Dwarf Jade share one live class. Each ticket includes one complete kit and standard shipping to one address in the contiguous U.S. Ask us for a delivery quote before booking Green Island Ficus.</p>
      <KitGallery session={closed ? undefined : session} />
    </section>

    <section className={s.how} id="how" aria-labelledby="bonsai-how">
      <h2 id="bonsai-how">A tree you’ll keep growing</h2>
      <div className={s.steps}>
        <div><PackageOpen aria-hidden="true" /><h3>A complete kit at your door</h3><p>Book at least 14 days ahead and enter your shipping address in Acuity. Your live tree, ceramic pot, soil, wire and pruning shears ship directly to you. For different addresses, book each guest separately.</p></div>
        <div><Mail aria-hidden="true" /><h3>Unpack, then join us</h3><p>Unpack the tree as soon as it arrives and follow its care notes. We’ll email your joining link separately before class. Cover a table and keep a towel and water nearby.</p></div>
        <div><Scissors aria-hidden="true" /><h3>Pot, shape and care</h3><p>Study the branches, choose the front of your tree and learn where to trim. We’ll guide the potting process and explain the light and watering needs of your chosen species. Give your tree a bright window or grow light at home.</p></div>
      </div>
      <p className={s.help}>Questions about delivery or your tree? <a href="mailto:support@colorcocktailfactory.com">Email the studio</a></p>
    </section>

    <section className={b.more} aria-labelledby="plant-class-title">
      <h2 id="plant-class-title">More to grow at home</h2><p>Prefer a garden under glass? Our online terrarium workshop includes nine kit designs.</p>
      <Link href="/online-terrarium-workshop">Explore terrarium classes <ArrowRight size={18} aria-hidden="true" /></Link>
    </section>
  </main>;
}
