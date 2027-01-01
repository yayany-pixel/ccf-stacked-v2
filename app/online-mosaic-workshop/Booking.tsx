"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import ActivityMonth from "@/components/ActivityMonth";
import BookingLink from "@/components/BookingLink";
import { kits, photoPath, price, settings, support, quoteEmail, workshopPath, type Kit } from "./kits";
import { bookingLink, dayKey, dayLabel, deadline, deadlineLabel, localTimes, summary, timeLabel,
  type Session, type Schedule } from "./sessions";
import s from "../online-terrarium-workshop/workshop.module.css";
import c from "@/components/OnlineWorkshopCalendar.module.css";
import m from "./mosaic.module.css";

const all = "All " + kits.length + " designs";
const filters = [all, ...new Set(kits.map(kit => kit.group))];

function groupDays(sessions: Session[], now: number) {
  const days = new Map<string, Session[]>();
  for (const session of sessions) {
    if (deadline(session.start) <= now) continue;
    const date = dayKey(session.start);
    if (!days.has(date)) days.set(date, []);
    days.get(date)!.push(session);
  }
  const dates = [...days.keys()];
  const full = dates.filter(date => days.get(date)!.every(slot => slot.spots === 0));
  return { days, dates, full, first: dates.find(date => !full.includes(date)) ?? dates[0] };
}

export default function Booking({ schedule, now }: { schedule: Schedule; now: number }) {
  const [clock, setClock] = useState(now);
  const [picked, pick] = useState(() => schedule.sessions.find(t => t.spots !== 0 && deadline(t.start) > now)?.start);
  const [elsewhere, setElsewhere] = useState(false);
  const { days, dates, full, first } = useMemo(() => groupDays(schedule.sessions, clock), [schedule, clock]);
  const selectedDay = picked && days.has(dayKey(picked)) ? dayKey(picked) : first;
  const times = days.get(selectedDay) ?? [];
  const session = times.find(t => t.start === picked && t.spots !== 0);

  useEffect(() => {
    const refresh = () => setClock(Math.max(now, Date.now()));
    refresh();
    const interval = window.setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [now]);

  function selectDate(date: string) {
    const choices = days.get(date);
    if (choices?.length) pick((choices.find(t => t.spots !== 0) ?? choices[0]).start);
  }

  return <>
    <section className={c.section} id="dates" aria-labelledby="calendar-heading">
      <div className={c.container}>
        <h2 id="calendar-heading">Choose a date and time</h2>
        <p className={m.intro}>All times are Central. Registration closes 14 days before class to allow time for delivery. Acuity confirms remaining seats at checkout.</p>
        {dates.length ? <div className={c.layout}>
          <ActivityMonth dates={dates} today={dayKey(clock)} soldOut={full} selected={selectedDay} onSelect={selectDate} />
          <div className={c.selection}>
            <p className={c.tag}>Live online · Central Time</p>
            <h3 aria-live="polite"><time dateTime={selectedDay}>{dayLabel(times[0].start)}</time></h3>
            <div className={m.times} role="group" aria-label="Class start times in Central Time">
              {times.map(t => <button key={t.start} type="button" disabled={t.spots === 0}
                aria-pressed={t.start === session?.start} onClick={() => pick(t.start)}>
                {timeLabel(t.start)}{t.spots === 0 && " · Sold out"}
              </button>)}
            </div>
            <div aria-live="polite">
              {session ? <>
                <p>{localTimes(session.start)}</p>
                <p className={m.deadline}>Book by <strong>{deadlineLabel(session.start)}</strong>.</p>
                <div className={c.actions}><a href="#kits">Choose a design <ArrowDown size={17} aria-hidden /></a></div>
              </> : <p>{full.includes(selectedDay) ? "This day is sold out. Choose another date." : "That time has closed. Please choose a new start time."}</p>}
            </div>
          </div>
        </div> : <p role="status" className={m.notice}>
          {schedule.unavailable ? <>We couldn’t confirm class times. <a href={workshopPath + "#dates"}>Check again</a> or </> :
            "There are no upcoming sessions open for registration. You can "}
          <a href={"mailto:" + support + "?subject=Online%20mosaic%20trivet%20dates"}>email the studio about upcoming dates</a>.
        </p>}
      </div>
    </section>
    <section className={s.catalog} id="kits" aria-labelledby="kit-title">
      <h2 id="kit-title">Choose your trivet</h2>
      <p className={s.note}>Every design is available in the same live class. Your {price} ticket includes instruction, one 6 × 6 inch trivet kit, a display stand and delivery to ZIP {settings.deliveryZip}.</p>
      <div className={m.details}>
        <div>
          <strong>{session ? dayLabel(session.start) : "Pick a class time"}</strong>
          {session && <span>{timeLabel(session.start)} Central · {settings.durationMinutes} min</span>}
          <a href="#dates">{session ? "Change date or time" : "View calendar"}</a>
        </div>
        <div>
          <label htmlFor="mosaic-shipping">Where should we ship your kit?</label>
          <select id="mosaic-shipping" value={elsewhere ? "other" : "included"} onChange={event => setElsewhere(event.target.value === "other")}>
            <option value="included">Chicago, IL {settings.deliveryZip} · Included</option>
            <option value="other">Another U.S. ZIP · Request a quote</option>
          </select>
          <span>U.S. delivery only. <a href={quoteEmail(undefined, session && summary(session.start))}>Get a quote</a> before booking outside {settings.deliveryZip}.</span>
        </div>
      </div>
      <Gallery session={session} elsewhere={elsewhere} clock={clock} />
    </section>
  </>;
}

function Gallery({ session, elsewhere, clock }: { session?: Session; elsewhere: boolean; clock: number }) {
  const [lastDesign, setLastDesign] = useState("");
  const [filter, setFilter] = useState(all);
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const choices = kits.filter(kit => filter === all || kit.group === filter);
  const selected = choices[index] ?? choices[0];
  const move = (step: number) => setIndex(i => (i + step + choices.length) % choices.length);
  const close = () => dialog.current?.close();

  function action(kit: Kit) {
    if (elsewhere) return <a className={s.book} href={quoteEmail(kit.name, session && summary(session.start))}>
      Request a delivery quote <ArrowUpRight size={17} aria-hidden /></a>;
    const url = bookingLink(kit, session, clock);
    if (!url || !session) return <a className={s.book} href="#dates" onClick={close}>Check dates <ArrowRight size={17} aria-hidden /></a>;
    return <BookingLink className={s.book} href={url} city="online" classNameText={kit.name}
      classId="online-mosaic-workshop" appointmentTypeId={String(settings.appointmentId)}
      displayedPrice={settings.ticketCents / 100} ctaLocation="Online mosaic designs"
      ariaLabel={"Book " + kit.name + " on " + dayLabel(session.start) + " at " + timeLabel(session.start) + " Central in Acuity (opens in a new tab)"}
      onClick={event => {
        if (deadline(session.start) <= Date.now()) {
          event.preventDefault();
          close();
          window.location.hash = "dates";
          return;
        }
        setLastDesign(kit.name);
      }}>
      Book {summary(session.start)} <ArrowUpRight size={16} aria-hidden />
    </BookingLink>;
  }

  return <>
    <div className={s.filters} role="group" aria-label="Filter designs">
      {filters.map(category => <button key={category} type="button" aria-pressed={filter === category}
        onClick={() => { setIndex(0); setFilter(category); }}>{category}</button>)}
    </div>
    <span role="status" className="sr-only">{choices.length} designs shown</span>
    <div className={s.grid}>
      {choices.map((kit, i) => <article key={kit.name} className={s.kit}>
        <button type="button" className={s.image + " " + m.image} aria-label={"Enlarge " + kit.name} aria-haspopup="dialog"
          onClick={() => { setIndex(i); dialog.current?.showModal(); }}>
          <Image fill unoptimized src={photoPath + kit.image} alt={kit.alt} />
          <span><Expand size={16} aria-hidden /></span>
        </button>
        <div className={s.caption}>
          <div className={s.heading}><h3>{kit.name}</h3><strong>{price}</strong></div>
          <p className={s.description}>{kit.description}</p>
          {session && !elsewhere && <p className={m.reminder} data-chosen={lastDesign === kit.name}>
            At checkout, choose <strong>{kit.name}</strong> again under Design and Delivery. Your choice does not transfer automatically.
          </p>}
          {action(kit)}
        </div>
      </article>)}
      {filter === all && <aside className={m.frames}>
        <p className={s.eyebrow}>Another mosaic class</p>
        <h3>Frame a favorite photo</h3>
        <p>Prefer a picture frame? Explore our separate two-hour mosaic workshop with a kit delivered to your door.</p>
        <Link href="/online-mosaic-frame-workshop">Explore mosaic frames <ArrowRight size={18} aria-hidden /></Link>
      </aside>}
    </div>
    <dialog ref={dialog} className={s.viewer + " " + m.viewer} aria-labelledby="mosaic-view-title"
      onKeyDown={event => {
        if (event.key === "ArrowRight") move(1);
        if (event.key === "ArrowLeft") move(-1);
      }}>
      <div className={s.inside}>
        <div className={s.viewerTop}>
          <h3 id="mosaic-view-title" aria-live="polite">{selected.name}</h3>
          <button type="button" onClick={close} aria-label="Close photo"><X size={22} aria-hidden /></button>
        </div>
        <div className={s.fullImage}>
          <Image unoptimized fill src={photoPath + selected.image} alt={selected.alt} style={{ objectFit: "contain" }} />
          <button type="button" aria-label="Previous design" onClick={() => move(-1)}><ChevronLeft aria-hidden /></button>
          <button type="button" aria-label="Next design" onClick={() => move(1)}><ChevronRight aria-hidden /></button>
        </div>
        <div className={s.viewerBottom}><strong>{price}</strong>{action(selected)}</div>
        <p className={m.dialogNote}>{elsewhere ? "Get a shipping quote before booking." : "Choose “" + selected.name + "” again under Design and Delivery at checkout. Delivery to " + settings.deliveryZip + " included."}
          {" "}<a href="#kits" onClick={close}>Change delivery ZIP</a></p>
      </div>
    </dialog>
  </>;
}
