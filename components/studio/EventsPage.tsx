import Link from "next/link";
import type { ReactNode } from "react";
import { studioMonths, type Studio } from "@/lib/chicagoDates";
import type { NormalizedEvent } from "@/lib/eventsAPI";
import { formatListedEvent } from "@/lib/eventListing";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { nextValentine, valentinesPath } from "@/lib/valentines";
import { guides } from "@/lib/visibility";
import EventRows from "./EventRows";
import styles from "./EventsBoard.module.css";
import wall from "./Wall.module.css";

/** The two fields of colour every schedule page starts with. */
export const EventsTop = ({ title, line }: { title: string; line: ReactNode }) =>
  <div className={wall.top}><h1><strong>{title}</strong> <span>{line}</span></h1></div>;

/** Addresses for every day, kind and month that has a page, for people who plan ahead and for search engines. */
export function EventDates({ now, studios = ["chicago", "eugene"] }: { now: Date; studios?: Studio[] }) {
  return <nav className={styles.dates} aria-label="Classes by date">{studios.map(studio => <div key={studio}>
    <h2>{STUDIO_LOCATIONS[studio].label}</h2>
    <p>{studio === "chicago" && nextValentine(now).inSeason && <Link prefetch={false} href={valentinesPath}>Valentine’s Night</Link>}
      {Object.entries(guides).map(([key, label]) => <Link key={key} prefetch={false} href={`/events/${studio}/${key}`}>{label}</Link>)}</p>
    <p>{studioMonths(studio, now).map(({ month }) => <Link prefetch={false} key={month} href={`/events/${studio}/${month}`}>{new Date(`${month}-01T12:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })}</Link>)}</p>
  </div>)}</nav>;
}

const CLOSED = { "sold-out": "Booking closed", closed: "Registration closed" } as Record<string, string>;

/** One studio's sessions for a day, a month or a kind of class. */
export default function EventsPage({ studio, title, events, now, empty, more }: { studio: Studio; title: string; events: NormalizedEvent[] | null; now: Date; empty: string; more?: boolean }) {
  const site = STUDIO_LOCATIONS[studio];
  return <main id="main-content" tabIndex={-1}>
    <EventsTop title={title} line="Pick an hour." />
    <p className={wall.line}>{site.address}. Times are local. <Link href={`/events?city=${site.label}`}>Search and filter every class</Link></p>
    <div className={styles.board}>
      {!events ? <p className={styles.none}>We cannot reach the schedule just now. Please try again in a few minutes.</p>
        : !events.length ? <p className={styles.none}>{empty}</p>
        : <EventRows events={events.map(event => formatListedEvent(event, now))} action={event => event.availability === "bookable"
          ? <a className="book-button" href={event.bookingUrl} data-city={studio} data-class-name={event.title} aria-label={`Book ${event.name}, ${event.day} at ${event.clock}`}>Book</a>
          : <span className={styles.closed}>{CLOSED[event.availability] ?? "Ask us"}</span>} />}
      {more && <p className={styles.none}>Later dates are in the months below.</p>}
    </div>
    <EventDates now={now} studios={[studio]} />
  </main>;
}
