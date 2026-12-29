import Link from "next/link";
import Image from "next/image";
import BrandLogo from "@/components/BrandLogo";
import {ArrowDown,ArrowRight,PackageOpen,Mail,Clock3} from "lucide-react";
import {frameSessions,frameDate,frameHref,frameKits,frameMoney,framePrice,frameBooking,frameCutoff,frameDeadline,type FrameSession} from "@/lib/mosaicFrameSessions";
import s from "../online-terrarium-workshop/workshop.module.css";
import b from "./workshop.module.css";
export default function Workshop({session}:{session?:FrameSession}){
 const dates=frameSessions.filter(d=>frameCutoff(d)>Date.now());
 const closed=!!session&&frameCutoff(session)<=Date.now();
 const inquiry="mailto:support@colorcocktailfactory.com?subject="+encodeURIComponent("Online mosaic frame class"+(session?" — "+frameDate(session,true):""));
 return <main className={s.page} id="main-content" tabIndex={-1}>
 <header className={s.header}><Link href="/" className={s.brand} aria-label="Color Cocktail Factory home"><BrandLogo/><span>Color Cocktail Factory</span></Link><nav aria-label="Mosaic frame class navigation"><Link href="/events?city=virtual">Online classes</Link><a href="#how">How it works</a><a href="#kits">Choose a frame <ArrowDown size={15}/></a></nav></header>
 <section className={s.hero} aria-labelledby="frame-title"><div className={s.intro}><div className={s.copy}>
 <p className={s.eyebrow}>Live online class / Two hours</p><h1 className={b.title} id="frame-title">Mosaic<br/>picture frames{session&&<span className={s.heroDate}><time dateTime={session.start}>Sunday, {frameDate(session,true)}</time></span>}</h1>
 <p className={s.lead}>A little color for a favorite memory. Choose your frame design, receive the kit at home and join us to arrange and glue your mosaic, one piece at a time.</p>
 <div className={s.action}><a href="#kits">Explore the frames <ArrowDown size={18}/></a><span>From $83.66 · Delivery to 60608<br/>Other ZIP codes quoted separately</span></div>
 </div></div><div className={s.cover}><Image src="/images/online-mosaic-frames/orange-layout.jpg" alt="Orange, gray and white mosaic frame kit ready to assemble" fill priority unoptimized style={{objectFit:"contain",background:"#d9d4c8"}}/><a className={s.credit} href="#how">Design together · Finish at home</a></div></section>
 <section className={s.dates} id="dates" aria-labelledby="frame-calendar"><div className={s.calendar}>
 <div className={s.calendarHead}><h2 id="frame-calendar">{session?frameDate(session,true):"Mosaic frame calendar"}</h2><p><Clock3 size={18}/> Second &amp; fourth Sundays</p></div>
 <p className={b.time}>3–5 p.m. Central · 1–3 p.m. Pacific · 4–6 p.m. Eastern</p>
 <p className={b.notice}>Book at least 14 days ahead. Listed ticket prices include delivery to Chicago ZIP 60608. For any other ZIP code, email the studio for a delivery quote before booking.</p>
 {session&&<p className={b.notice}>{closed?"Registration for this date has closed.":"Book by "+frameDeadline(session)+"."}</p>}
 {session?<Link className={s.other} href="/online-mosaic-frame-workshop#dates">See all workshop dates <ArrowRight size={18}/></Link>:<div className={s.months}>{[...new Set(dates.map(d=>d.start.slice(0,7)))].map(month=><div key={month}><h3>{new Date(dates.find(d=>d.start.startsWith(month))!.start).toLocaleDateString("en-US",{month:"long",year:"numeric",timeZone:"America/Chicago"})}</h3>{dates.filter(d=>d.start.startsWith(month)).map(d=><Link className={s.dateLink} key={d.slug} href={frameHref(d)}><span><time dateTime={d.start}>Sunday, {frameDate(d)}</time><small>Book by {frameDeadline(d)}</small></span><ArrowRight size={20}/></Link>)}</div>)}</div>}
 </div></section>
 <section className={s.catalog} id="kits" aria-labelledby="frame-choices"><h2 id="frame-choices">Choose your frame</h2><p className={s.note}>All three designs share the same live class. Each kit makes one 6 × 8 inch frame with a 4 × 6 inch photo window. A photograph and display stand are not included.</p>
 <div className={s.grid}>{frameKits.map(k=><article className={s.kit} key={k.key}>{k.image?<div className={s.image}><Image fill unoptimized src={"/images/online-mosaic-frames/"+k.image} alt={k.alt} style={{objectFit:"contain"}}/></div>:<div className={b.patternCard}><span>Red · Black · White</span><strong>Chevron<br/>picture frame</strong><p>Precut glass triangles<br/>6 × 8 inch frame</p></div>}<div className={s.caption}><p className={s.eyebrow}>{k.key==="bubble"?"Ceramic circles":"Glass chevrons"}</p><div className={s.heading}><h3>{k.name}</h3></div><p className={s.description}>{k.description}</p><p className={b.included}>Frame, precut tiles, template, instructions, adhesive, grout, gloves, paint and application tools.</p><p className={b.pending}><strong>{frameMoney(framePrice(k.cost))}</strong><span>Class, kit &amp; delivery to ZIP 60608</span></p><p className={b.included}>Different ZIP code? <a href={inquiry+encodeURIComponent(" — "+k.name+" delivery quote")}>Request a delivery quote before booking.</a></p>{closed?<Link className={s.book} href="/online-mosaic-frame-workshop#dates">Choose another date <ArrowRight size={17}/></Link>:<a className={s.book} href={frameBooking(k.appointment,session?.start)} target="_blank" rel="noopener noreferrer" aria-label={"Book "+k.name+(session?" for "+frameDate(session):"")+" in Acuity (opens in a new tab)"}>{session?"Book "+frameDate(session):"See dates & book"} <ArrowRight size={17}/></a>}</div></article>)}</div>
 <p className={s.note}>Original kit photos show the materials supplied. Finished designs will vary. For addresses outside 60608, confirm shipping cost and arrival with the studio before booking. Shipping costs vary by destination.</p></section>
 <section className={s.how} id="how" aria-labelledby="frame-how"><h2 id="frame-how">Make something worth keeping</h2><div className={s.steps}>
 <div><PackageOpen/><h3>Receive your kit</h3><p>Choose a design, book at least 14 days ahead and enter the recipient’s shipping address. For ZIP codes outside 60608, get a delivery quote before booking. We arrange direct delivery from our kit supplier. Each ticket covers one participant and one kit.</p></div>
 <div><Mail/><h3>Join us from home</h3><p>Joining details are emailed separately before class. Cover your table and keep water, paper towels and small sorting containers nearby. We guide your design, tile placement, spacing and gluing.</p></div>
 <div><Clock3/><h3>Let it dry, then grout</h3><p>We demonstrate grouting on a prepared sample during class. Let your own adhesive dry for at least 12 hours, following the kit instructions, before grouting after class. Allow the grout to dry for 24 hours before displaying your frame.</p></div>
 </div><p className={s.help}>Questions about a kit or delivery? <a href={inquiry}>Email the studio</a></p></section>
 </main>;
}
