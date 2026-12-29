"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Clock3 } from "lucide-react";
import ActivityMonth from "@/components/ActivityMonth";
import { terrariumPath, terrariumSessions, sessionHref, sessionDate, deadline, bookingDeadline, terrariumBooking } from "@/lib/terrariumSessions";
import { bonsaiPath, bonsaiSessions, bonsaiHref, bonsaiDate, bonsaiCutoff, bonsaiDeadline, bonsaiBooking } from "@/lib/bonsaiSessions";
import { framePath, frameSessions, frameHref, frameDate, frameCutoff, frameDeadline, frameBooking } from "@/lib/mosaicFrameSessions";
import s from "./OnlineWorkshopCalendar.module.css";

const workshops = {
  terrarium: {
    path: terrariumPath, title: "Terrarium", item: "kit", booking: terrariumBooking,
    time: "3–4:30 p.m. Central", otherZones: "1 p.m. Pacific · 4 p.m. Eastern",
    sessions: terrariumSessions.map(d => ({
      start: d.start, href: sessionHref(d), label: sessionDate(d), cutoff: deadline(d), bookBy: bookingDeadline(d),
    })),
  },
  bonsai: {
    path: bonsaiPath, title: "Bonsai", item: "tree", booking: bonsaiBooking,
    time: "11 a.m.–12:30 p.m. Central", otherZones: "9 a.m. Pacific · Noon Eastern",
    sessions: bonsaiSessions.map(d => ({
      start: d.start, href: bonsaiHref(d), label: bonsaiDate(d), cutoff: bonsaiCutoff(d), bookBy: bonsaiDeadline(d),
    })),
  },
  frame: {
    path: framePath, title: "Mosaic frame", item: "frame", booking: frameBooking,
    time: "3–5 p.m. Central", otherZones: "1 p.m. Pacific · 4 p.m. Eastern",
    sessions: frameSessions.map(d => ({
      start: d.start, href: frameHref(d), label: frameDate(d), cutoff: frameCutoff(d), bookBy: frameDeadline(d),
    })),
  },
};

type Workshop = typeof workshops[keyof typeof workshops];
type Session = Workshop["sessions"][number];
type Selection = { workshop: Workshop; session?: Session; closed: boolean };
const SelectionContext = createContext<Selection | null>(null);

function useSelection() {
  const value = useContext(SelectionContext);
  if (!value) throw new Error("A kit must belong to a workshop calendar.");
  return value;
}

const dateKey = (session: Session) => session.start.slice(0, 10);
const chicagoDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Chicago" });

type Props = {
  kind: keyof typeof workshops;
  now: number;
  initialStart?: string;
  notice?: ReactNode;
  children: ReactNode;
};

export default function OnlineWorkshopCalendar({kind, initialStart, now, notice, children}: Props) {
  const router = useRouter();
  const workshop = workshops[kind];
  const [clock, setClock] = useState(now);
  const [picked, setPicked] = useState<string>();
  const open = workshop.sessions.filter(d => d.cutoff > clock);
  const requested = initialStart ?? picked;
  const session = requested ? open.find(d => d.start === requested) : open[0];
  const closed = Boolean(requested && !session);
  const today = chicagoDay.format(clock);
  const calendarHref = workshop.path + "#dates";

  // Render the server's snapshot first, then retire dates even on an open tab.
  useEffect(() => {
    const refresh = () => setClock(Math.max(now, Date.now()));
    refresh();
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [now]);

  function selectDay(date: string) {
    const next = open.find(d => dateKey(d) === date);
    if (!next || next.cutoff <= Date.now()) return;
    // Dated pages have their own hero, tips and structured data.
    if (initialStart && next.start !== initialStart) router.push(next.href + "#dates");
    else setPicked(next.start);
  }

  return <SelectionContext.Provider value={{workshop, session, closed}}>
    <section className={s.section} id="dates" aria-labelledby="online-calendar-heading">
      <div className={s.container}>
        <h2 id="online-calendar-heading">{workshop.title} workshop calendar</h2>
        {notice}
        {closed && <p className={s.notice} role="status">Registration for this date has closed. {open.length > 0 && "Choose another Sunday below."}</p>}
        {open.length > 0 ? <>
          <div className={s.layout}>
            <ActivityMonth dates={open.map(dateKey)} today={today}
              selected={dateKey(session ?? open[0])} onSelect={selectDay} />
            <div className={s.selection} aria-live="polite" aria-atomic="true">
              {session ? <>
                <p className={s.tag}>Live online class</p>
                <h3><time dateTime={session.start}>Sunday, {session.label}, {dateKey(session).slice(0, 4)}</time></h3>
                <p className={s.time}><Clock3 aria-hidden="true" size={18} />{workshop.time}</p>
                <p>{workshop.otherZones}</p>
                <p className={s.deadline}>Book by <strong>{session.bookBy}</strong> to allow time for delivery.</p>
                <div className={s.actions}>
                  <a href="#kits">Choose your {workshop.item} <ArrowDown size={17} aria-hidden="true" /></a>
                  {initialStart
                    ? <Link href={calendarHref}>All workshop dates</Link>
                    : <Link href={session.href}>Date details <ArrowRight size={16} aria-hidden="true" /></Link>}
                </div>
              </> : <Link className={s.otherDate} href={calendarHref} onClick={() => setPicked(undefined)}>See available dates</Link>}
            </div>
          </div>
          <details className={s.allDates}>
            <summary>View all dates and booking deadlines</summary>
            <div>{open.map(d => <Link key={d.start} href={d.href}>
              <time dateTime={d.start}>Sunday, {d.label}</time><span>Book by {d.bookBy}</span>
            </Link>)}</div>
          </details>
        </> : <p className={s.notice}>There are no upcoming dates open for registration. Check Acuity for new dates.</p>}
      </div>
    </section>
    {children}
  </SelectionContext.Provider>;
}

export function KitHeading({id}: {id: string}) {
  const {workshop, session} = useSelection();
  return <>
    <h2 id={id}>Choose your {workshop.item}{session && " for " + session.label}</h2>
    {session && <a className={s.change} href="#dates">Change date</a>}
  </>;
}

export function KitBooking({appointment, name, className}: {appointment: number; name: string; className: string}) {
  const {workshop, session, closed} = useSelection();
  if (closed) return <Link className={className} href={workshop.path + "#dates"}>Choose another date <ArrowRight size={17} aria-hidden="true" /></Link>;
  return <a className={className} href={workshop.booking(appointment, session?.start)}
    target="_blank" rel="noopener noreferrer" data-city="online" data-class-name={name}
    onClick={event => {
      if (session && session.cutoff <= Date.now()) {
        event.preventDefault();
        window.location.assign(workshop.path + "#dates");
      }
    }}
    aria-label={"Book " + name + (session ? " for " + session.label : "") + " in Acuity (opens in a new tab)"}>
    {session ? "Book " + session.label : "See dates & book"} <ArrowUpRight size={18} aria-hidden="true" />
  </a>;
}
