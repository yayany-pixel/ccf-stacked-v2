"use client";

import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, MapPin, Search } from "lucide-react";
import BookingLink from "@/components/BookingLink";
import { isKitCalendar, meetsBookingNotice } from "@/lib/booking";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { priceLabel, type HomepageFilter } from "@/lib/homepage/data";
import { workshopCategory } from "@/lib/homepage/artwork";
import {
  DAYS, LOW_SPOTS, TIME_BANDS, addDays, calendarSessions, clockLabel, daysToShow,
  fullDayLabel, matchesCalendarQuery, monthDays, parseDay, sessionBookingUrl,
  shiftMonth, studioClock, weekday, type CalendarSession,
} from "@/lib/homepage/calendar";
import { CLASS_FILTERS, isAdultOnly, matchesWorkshopDate } from "@/lib/workshopFilters";
import { trackEvent } from "@/lib/analytics";
import type { HomepageActivity, HomepageCity } from "@/lib/homepage/types";
import styles from "./MonthCalendar.module.css";

type Props = {
  activities: HomepageActivity[];
  city: HomepageCity;
  now: number;
  scheduleEnd: number;
  filter: HomepageFilter;
  search: string;
  hasSchedule: boolean;
  refreshing: boolean;
  pickedDate: string | null;
  onPickDate: (date: string | null) => void;
  dateWindow: string;
  filtered: boolean;
  onSearchChange: (value: string) => void;
  onFilterChange: (value: HomepageFilter) => void;
  onClearFilters: () => void;
};

const PAGE_SIZE = 12;
const monthFormatter = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const dayParts = [{ id: "all", name: "All day", from: 0, to: 1440 }, ...TIME_BANDS] as const;
type DayPart = (typeof dayParts)[number];
const fitsPart = (session: CalendarSession, part: DayPart) => session.start >= part.from && session.start < part.to;
const dateOffsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
const classCount = (count: number) => `${count} ${count === 1 ? "class" : "classes"}`;

export default function MonthCalendar({
  activities, city, now, scheduleEnd, filter, search, hasSchedule, refreshing, dateWindow, filtered, pickedDate, onPickDate,
  onSearchChange, onFilterChange, onClearFilters,
}: Props) {
  const studio = STUDIO_LOCATIONS[city];
  const today = studioClock(now, studio.timeZone).date;
  const grid = useRef<HTMLDivElement>(null);
  const all = useMemo(() => calendarSessions(activities, city), [activities, city]);
  const byDate = useMemo(() => {
    const days = new Map<string, CalendarSession[]>();
    if (!hasSchedule) return days;
    const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const classes = new Map<HomepageActivity, boolean>();
    for (const session of all) {
      if (!meetsBookingNotice(session.calendarId, session.ms, now)) continue;
      if (!classes.has(session.activity)) {
        classes.set(session.activity, matchesCalendarQuery(session.activity, filter, words));
      }
      if (!classes.get(session.activity)) continue;
      const sessions = days.get(session.date);
      if (sessions) sessions.push(session);
      else days.set(session.date, [session]);
    }
    return days;
  }, [all, filter, search, now, hasSchedule]);

  const last = hasSchedule && scheduleEnd > now ? studioClock(scheduleEnd, studio.timeZone).date : today;
  // The finder chooses where to start. The grid always shows all dates so
  // another selection can replace that window without hiding valid classes.
  const target = dateWindow === "tomorrow" ? addDays(today, 1)
    : dateWindow === "weekend" ? addDays(today, Math.max(0, 6 - weekday(today)))
    : dateWindow === "today" ? today : pickedDate;
  const manual = target && target >= today && target <= last ? target : null;
  const selected = manual ?? today;
  const month = selected.slice(0, 7);
  const days = monthDays(month);
  const agendaDates = daysToShow(byDate, today, manual).filter((date, index) =>
    index === 0 || (byDate.get(date) ?? []).some(session => matchesWorkshopDate(session.iso, dateWindow, now, studio.timeZone))
  );

  function selectDate(date: string | null, source: string) {
    onPickDate(date);
    trackEvent("homepage_calendar_date_selected", { city, class_date: date ?? today, selection_source: source });
  }

  function browseMonth(offset: number) {
    const date = shiftMonth(month, offset) + "-01";
    if (date < today) selectDate(today, "month");
    else if (date <= last) selectDate(date, "month");
  }

  function moveDate(event: KeyboardEvent<HTMLButtonElement>, current: string) {
    const offset = dateOffsets[event.key];
    if (!offset) return;
    event.preventDefault();
    const next = addDays(current, offset);
    if (next < today || next > last) return;
    selectDate(next, "keyboard");
    requestAnimationFrame(() => grid.current?.querySelector<HTMLButtonElement>(`[data-date="${next}"]`)?.focus());
  }

  return (
    <section id="class-calendar" tabIndex={-1} className={styles.calendar} aria-labelledby="calendar-title" data-click-section="class-calendar">
      <header className={styles.header}>
        <h2 id="calendar-title">{studio.label} class calendar</h2>
        <div className={styles.location}>
          <MapPin size={15} aria-hidden="true" />
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(studio.address)}`}>
            {studio.streetAddress}, {studio.label}
          </a>
          <span aria-hidden="true">·</span>
          <span>{studio.timeZoneLabel}</span>
        </div>
      </header>

      <div className={styles.toolbar} role="group" aria-label="Filter the calendar">
        <label className={styles.search}>
          <Search size={16} aria-hidden="true" />
          <span className="sr-only">Search calendar classes</span>
          <input type="search" placeholder="Find a class…" value={search} onChange={event => onSearchChange(event.target.value)} />
        </label>
        <label className={styles.category}>
          <span className="sr-only">Calendar class type</span>
          <select value={filter} onChange={event => onFilterChange(event.target.value as HomepageFilter)}>
            {CLASS_FILTERS.map(label => <option key={label} value={label === "All classes" ? "All workshops" : label}>{label === "All classes" ? "All class types" : label}</option>)}
          </select>
          <ChevronDown size={15} aria-hidden="true" />
        </label>
        {filtered && <button className={styles.textButton} type="button" onClick={onClearFilters}>Clear filters</button>}
      </div>

      <div className={styles.layout}>
        <div className={styles.monthColumn}>
          <div className={styles.monthCard}>
            <div className={styles.monthHeader}>
              <h3 id="calendar-month">{monthFormatter.format(parseDay(days[0]))}</h3>
              <div className={styles.arrows}>
                <button type="button" aria-label="Previous month" disabled={month <= today.slice(0, 7)} onClick={() => browseMonth(-1)}><ChevronLeft size={18} aria-hidden="true" /></button>
                <button type="button" aria-label="Next month" disabled={month >= last.slice(0, 7)} onClick={() => browseMonth(1)}><ChevronRight size={18} aria-hidden="true" /></button>
              </div>
            </div>
            <div className={styles.monthGrid} role="group" aria-labelledby="calendar-month" ref={grid}>
              {DAYS.map(day => <span className={styles.weekday} key={day} aria-hidden="true">{day.slice(0, 2)}</span>)}
              {Array.from({ length: weekday(days[0]) - 1 }, (_, i) => <span key={i} aria-hidden="true" />)}
              {days.map(date => {
                const count = byDate.get(date)?.length ?? 0;
                const active = date === selected;
                const current = date === today;
                const disabled = date < today || date > last;
                return (
                  <button type="button" key={date} data-date={date} data-has-classes={count > 0 || undefined}
                    className={styles.day} aria-pressed={active} aria-current={current ? "date" : undefined}
                    aria-label={`${current ? "Today, " : ""}${fullDayLabel(date)}${hasSchedule && !disabled ? ", " + classCount(count) : ""}`}
                    disabled={disabled} tabIndex={active ? 0 : -1}
                    onClick={() => selectDate(date, "calendar")} onKeyDown={event => moveDate(event, date)}>
                    {Number(date.slice(-2))}
                    <small aria-hidden="true">{count || "–"}</small>
                  </button>
                );
              })}
            </div>
            <div className={styles.monthFooter}>
              <span>Numbers show classes</span>
              <button type="button" className={styles.textButton} onClick={() => selectDate(null, "today")}>Back to today</button>
            </div>
          </div>
        </div>

        <div className={styles.agenda}>
          <div className={styles.agendaHeading}>
            <div>
              {selected === today && <span className={styles.today}>Today</span>}
              <h3 id="calendar-agenda-date"><time dateTime={selected}>{fullDayLabel(selected)}</time></h3>
            </div>
            {hasSchedule && <span className={styles.count} role="status">{classCount(byDate.get(selected)?.length ?? 0)}</span>}
          </div>

          {hasSchedule && refreshing && (
            <p className={styles.refreshNotice} role="status">Showing the last schedule while we refresh. Check prices and availability in Acuity.</p>
          )}
          {!hasSchedule ? (
            <div className={styles.empty}><p>Class times are temporarily unavailable.</p><Link href={`/events?city=${city}`} prefetch={false}>Browse {studio.label} classes</Link></div>
          ) : agendaDates.map((day, index) => (
            <DayAgenda key={`${day}:${filter}:${search}:${dateWindow}:${filtered}`}
              day={day} city={city} refreshing={refreshing} sessions={byDate.get(day) ?? []}
              suggested={index > 0} filtered={filtered} today={day === today} />
          ))}
        </div>
      </div>
    </section>
  );
}

function DayAgenda({ day, city, sessions, suggested, filtered, today, refreshing }: {
  refreshing: boolean;
  day: string;
  city: HomepageCity;
  sessions: CalendarSession[];
  suggested: boolean;
  filtered: boolean;
  today: boolean;
}) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [part, setPart] = useState<DayPart>(dayParts[0]);
  const showBands = sessions.length > 3;
  const matching = showBands ? sessions.filter(session => fitsPart(session, part)) : sessions;
  const visible = matching.slice(0, limit);
  const showMore = () => setLimit(n => n + PAGE_SIZE);

  return (
    <div className={suggested ? styles.suggested : undefined}>
      {suggested && (
        <div className={styles.agendaHeading}>
          <div><span className={styles.today}>{refreshing ? "Next scheduled day" : "Next available day"}</span><h3><time dateTime={day}>{fullDayLabel(day)}</time></h3></div>
          <span className={styles.count}>{classCount(sessions.length)}</span>
        </div>
      )}
      {showBands && (
        <div className={styles.dayparts} role="group" aria-label={`Time of day on ${fullDayLabel(day)}`}>
          {dayParts.map(band => (
            <button type="button" key={band.id} aria-pressed={band.id === part.id}
              onClick={() => { setPart(band); setLimit(PAGE_SIZE); }}>
              {band.name} <span>{sessions.filter(session => fitsPart(session, band)).length}</span>
            </button>
          ))}
        </div>
      )}
      {visible.length ? (
        <ul className={styles.rows} aria-label={`Classes on ${fullDayLabel(day)}`}>
          {visible.map(session => <ClassRow key={session.id} session={session} city={city} refreshing={refreshing} />)}
        </ul>
      ) : (
        <div className={styles.empty}>
          <p>{sessions.length ? "No classes at this time of day."
            : filtered ? "No classes match these filters."
            : today ? "No more classes today." : "No classes scheduled for this day."}</p>
        </div>
      )}
      {matching.length > PAGE_SIZE && (
        <>
          {visible.length < matching.length && <button className={styles.more} type="button" onClick={showMore}>Show more classes <ChevronDown size={15} aria-hidden="true" /></button>}
          <p className={styles.results} role="status">Showing {visible.length} of {matching.length} classes</p>
        </>
      )}
    </div>
  );
}

function ClassRow({ session, city, refreshing }: { session: CalendarSession; city: HomepageCity; refreshing: boolean }) {
  const { activity, start, date, ms } = session;
  const spots = refreshing ? null : session.spots;
  const [expanded, setExpanded] = useState(false);
  const detailId = useId();
  const zone = STUDIO_LOCATIONS[city].timeZone;
  const end = activity.durationMinutes ? studioClock(ms + activity.durationMinutes * 60000, zone).minutes : null;
  const category = workshopCategory(activity);
  const startLabel = clockLabel(start, true);
  const detailUrl = activity.detailUrl;
  const detailHref = detailUrl?.startsWith("/activities/") ? `${detailUrl}?city=${city}` : detailUrl;
  const adult = isAdultOnly(activity);
  const allowance = adult ? "Adults only" : activity.byob ? "BYOB · Alcohol 21+" : null;
  const description = activity.listingDescription || activity.description;

  function toggleDetails() {
    if (!expanded) {
      trackEvent("homepage_calendar_class_open", {
        city, class_name: activity.title, appointment_type_id: String(activity.appointmentTypeId), class_category: category, class_date: date,
      });
    }
    setExpanded(!expanded);
  }

  return (
    <li className={styles.row} data-appointment-id={activity.appointmentTypeId}>
      <div className={styles.rowMain}>
        <div className={styles.time}>
          <time dateTime={new Date(ms).toISOString()}>{startLabel}</time>
          {end !== null && <small>to {clockLabel(end, true)}</small>}
        </div>
        <div className={styles.classInfo}>
          <h4>{activity.title}</h4>
          <div className={styles.meta}>
            <strong>{refreshing ? "See price in Acuity" : priceLabel(activity)}</strong>
            <span>{activity.isSeries ? "Series starts" : category}</span>
            {isKitCalendar(session.calendarId) && <span>Book at least 14 days ahead</span>}
            {spots !== null && spots > 0 && spots <= LOW_SPOTS && <span className={styles.low}>{spots} {spots === 1 ? "spot" : "spots"} left</span>}
          </div>
        </div>
        <div className={styles.actions}>
          {spots === 0 ? <span className={styles.soldOut}>Sold out</span> : (
            <BookingLink href={sessionBookingUrl(session, city)} target="_self" className={styles.book}
              ariaLabel={`${refreshing ? "Check availability for" : "Book"} ${activity.title} on ${fullDayLabel(date)} at ${startLabel}`}
              city={city} classNameText={activity.title} classCategory={category}
              classId={activity.analyticsContentId ?? String(activity.appointmentTypeId)}
              appointmentTypeId={String(activity.appointmentTypeId)}
              displayedPrice={refreshing ? undefined : activity.currentPrice ?? undefined} ctaLocation="Homepage class calendar">
              {refreshing ? "Check" : spots === null ? "Check dates" : "Book"} <ArrowRight size={13} aria-hidden="true" />
            </BookingLink>
          )}
          <button type="button" className={styles.detailsButton} data-click-id="calendar-class"
            aria-expanded={expanded} aria-controls={detailId}
            aria-label={`Details for ${activity.title} at ${startLabel}`} onClick={toggleDetails}>
            <ChevronDown size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className={styles.details} id={detailId} hidden={!expanded}>
        {expanded && <>
          {allowance && <p className={styles.allowance}>{allowance}</p>}
          {description && <p>{description}</p>}
          {detailHref && <Link href={detailHref} prefetch={false}>View class details <ArrowRight size={13} aria-hidden="true" /></Link>}
        </>}
      </div>
    </li>
  );
}
