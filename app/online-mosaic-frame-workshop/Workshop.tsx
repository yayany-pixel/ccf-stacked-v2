import Link from "next/link";
import Image from "next/image";
import BrandLogo from "@/components/BrandLogo";
import {ArrowDown,PackageOpen,Mail,Clock3} from "lucide-react";
import { DeliveryChoice, FrameAction } from "./Delivery";
import OnlineWorkshopCalendar, { KitHeading } from "@/components/OnlineWorkshopCalendar";
import {framePath,frameDate,frameKits,frameMoney,framePrice,frameCutoff,type FrameSession} from "@/lib/mosaicFrameSessions";
import s from "../online-terrarium-workshop/workshop.module.css";
import b from "./workshop.module.css";
export default function Workshop({session}:{session?:FrameSession}){
 const now=Date.now();
 const closed=!!session&&frameCutoff(session)<=now;
 const inquiry="mailto:support@colorcocktailfactory.com?subject="+encodeURIComponent("Online mosaic frame class"+(session?" — "+frameDate(session,true):""));
 return <main className={s.page} id="main-content" tabIndex={-1}>
 <header className={s.header}><Link href="/" className={s.brand} aria-label="Color Cocktail Factory home"><BrandLogo/><span>Color Cocktail Factory</span></Link><nav aria-label="Mosaic frame class navigation"><Link href="/events?city=virtual">Online classes</Link><a href="#how">How it works</a><a href={closed ? framePath+"#dates" : "#kits"}>{closed ? "Other dates" : "Choose a frame"} <ArrowDown size={15}/></a></nav></header>
 <section className={s.hero} aria-labelledby="frame-title"><div className={s.intro}><div className={s.copy}>
 <p className={s.eyebrow}>Live online class / Two hours</p><h1 className={b.title} id="frame-title">Mosaic<br/>picture frames{session&&<span className={s.heroDate}><time dateTime={session.start}>Sunday, {frameDate(session,true)}</time></span>}</h1>
 <p className={s.lead}>A little color for a favorite memory. Choose your frame design, receive the kit at home and join us to arrange and glue your mosaic, one piece at a time.</p>
 <div className={s.action}><a href={closed ? framePath+"#dates" : session ? "#kits" : "#dates"}>{closed ? "Other dates" : session ? "Choose your frame" : "Choose a date"} <ArrowDown size={18}/></a><span>From $83.66 · Delivery to 60608<br/>Other ZIP codes quoted separately</span></div>
 </div></div><div className={s.cover}><Image src="/images/online-mosaic-frames/orange-layout.jpg" alt="Orange, gray and white mosaic frame kit ready to assemble" fill priority unoptimized style={{objectFit:"contain",background:"#d9d4c8"}}/><a className={s.credit} href="#how">Design together · Finish at home</a></div></section>
 <OnlineWorkshopCalendar kind="frame" now={now} initialStart={session?.start} notice={
   <p className={b.notice}>Book at least 14 days ahead. Listed ticket prices include delivery to Chicago ZIP 60608. For any other ZIP code, email the studio for a delivery quote before booking.</p>
 }>
   <section className={s.catalog} id="kits" aria-labelledby="frame-choices">
     <KitHeading id="frame-choices" />
     <p className={s.note}>All three designs share the same live class. Each kit makes one 6 × 8 inch frame with a 4 × 6 inch photo window. A photograph and display stand are not included.</p>
     <DeliveryChoice>
     <div className={s.grid}>
       {frameKits.map(k => <article className={s.kit} key={k.key}>
         {k.image
           ? <div className={s.image}><Image fill unoptimized src={"/images/online-mosaic-frames/"+k.image} alt={k.alt} style={{objectFit:"contain"}}/></div>
           : <div className={b.patternCard}><span>Red · Black · White</span><strong>Chevron<br/>picture frame</strong><p>Precut glass triangles<br/>6 × 8 inch frame</p></div>}
         <div className={s.caption}>
           <p className={s.eyebrow}>{k.key==="bubble"?"Ceramic circles":"Glass chevrons"}</p>
           <div className={s.heading}><h3>{k.name}</h3></div>
           <p className={s.description}>{k.description}</p>
           <p className={b.included}>Frame, precut tiles, template, instructions, adhesive, grout, gloves, paint and application tools.</p>
           <p className={b.pending}><strong>{frameMoney(framePrice(k.cost))}</strong><span>Class, kit &amp; delivery to ZIP 60608</span></p>
           <FrameAction quote={inquiry+encodeURIComponent(" — "+k.name+" delivery quote")+"&body=Delivery%20ZIP%3A%20"} appointment={k.appointment} name={k.name} className={s.book} />
         </div>
       </article>)}
     </div>
     </DeliveryChoice>
     <p className={s.note}>Original kit photos show the materials supplied. Finished designs will vary. For addresses outside 60608, confirm shipping cost and arrival with the studio before booking. Shipping costs vary by destination.</p>
   </section>
 </OnlineWorkshopCalendar>
 <section className={s.how} id="how" aria-labelledby="frame-how"><h2 id="frame-how">Make something worth keeping</h2><div className={s.steps}>
 <div><PackageOpen/><h3>Receive your kit</h3><p>Choose a design, book at least 14 days ahead and enter the recipient’s shipping address. For ZIP codes outside 60608, get a delivery quote before booking. We arrange direct delivery from our kit supplier. Each ticket covers one participant and one kit.</p></div>
 <div><Mail/><h3>Join us from home</h3><p>Joining details are emailed separately before class. Cover your table and keep water, paper towels and small sorting containers nearby. We guide your design, tile placement, spacing and gluing.</p></div>
 <div><Clock3/><h3>Let it dry, then grout</h3><p>We demonstrate grouting on a prepared sample during class. Let your own adhesive dry for at least 12 hours, following the kit instructions, before grouting after class. Allow the grout to dry for 24 hours before displaying your frame.</p></div>
 </div><p className={s.help}>Prefer a trivet? <Link href="/online-mosaic-workshop">Browse 11 mosaic trivet kits and live class times</Link></p><p className={s.help}>Questions about a kit or delivery? <a href={inquiry}>Email the studio</a></p></section>
 </main>;
}
