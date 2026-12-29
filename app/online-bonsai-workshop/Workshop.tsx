import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowRight, PackageOpen, Mail, Scissors } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import { bonsaiPath, bonsaiDate, bonsaiCutoff, type BonsaiSession } from "@/lib/bonsaiSessions";
import OnlineWorkshopCalendar, { KitHeading } from "@/components/OnlineWorkshopCalendar";
import KitGallery from "./KitGallery";
import s from "../online-terrarium-workshop/workshop.module.css";
import b from "./workshop.module.css";

export default function Workshop({session}: {session?: BonsaiSession}) {
  const now = Date.now();
  const closed = !!session && bonsaiCutoff(session) <= now;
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
          <span>Complete kits from $175<br />Standard shipping included</span>
        </div>
        <p className={s.studios}>Join us in person in <Link href="/events?city=Chicago&q=bonsai+studio+kit">Chicago</Link> or <Link href="/events?city=Eugene&q=bonsai+studio+kit">Eugene</Link>. Book at least 14 days ahead and your tree will be waiting at the studio.</p>
      </div></div>
      <div className={s.cover}>
        <Image src="/images/online-bonsai/ficus-detail.jpg" alt="Sunlit oval leaves on a living Green Island Ficus tree" fill priority unoptimized />
        <svg className={s.spark} viewBox="0 0 110 140" aria-hidden="true"><path d="M55 3Q49 54 5 66Q50 73 54 128Q65 77 105 66Q62 57 55 3Z" /></svg>
        <a href="#kits" className={s.credit}>Live trees · Your own little landscape</a>
      </div>
    </section>

    <OnlineWorkshopCalendar kind="bonsai" now={now} initialStart={session?.start}>
      <section className={s.catalog} id="kits" aria-labelledby="tree-choices">
        <KitHeading id="tree-choices" />
        <p className={s.note}>All three tree options share one live class. Each ticket includes one complete kit and standard shipping to one address in the contiguous U.S. Green Island Ficus is not available for delivery to California.</p>
        <KitGallery />
      </section>
    </OnlineWorkshopCalendar>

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
