"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock3, Heart, X } from "lucide-react";
import BookingLink from "@/components/BookingLink";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { priceLabel, type HomepageFilter } from "@/lib/homepage/data";
import { workshopCategory } from "@/lib/homepage/artwork";
import {
  CRAFT_GLAZE, DAYS, LOW_SPOTS, MONTHS, TIME_BANDS, addDays, calendarSessions, clockLabel, craftGlaze, dayLabel,
  groupForBand, matchesCalendarQuery, mondayOf, parseDay, sessionBookingUrl, studioClock, tilePrice, tileTitle, weekRange,
  type CalendarSession,
} from "@/lib/homepage/calendar";
import { isAdultOnly, matchesClassFilter, matchesWorkshopDate } from "@/lib/workshopFilters";
import { trackEvent } from "@/lib/analytics";
import type { HomepageActivity, HomepageCity } from "@/lib/homepage/types";
import styles from "./WeekCalendar.module.css";

type Props = {
  activities: HomepageActivity[];
  city: HomepageCity;
  now: number;
  filter: HomepageFilter;
  search: string;
  liveAvailable?: boolean;
  dateWindow?: string;
  onCounts?: (counts: Record<string, number>) => void;
  categories?: readonly { value: string }[];
  onClearFilters: () => void;
};

const TABS_AHEAD = 4;
const isDateNight = (activity: HomepageActivity) => matchesClassFilter(activity, "Date night");
const spotsText = (spots: number | null) => spots === 0 ? "Sold out" : spots === null ? "Check availability" : spots <= LOW_SPOTS ? `${spots} ${spots === 1 ? "spot" : "spots"} left` : `${spots} open`;

export default function WeekCalendar({ activities, city, now, filter, search, liveAvailable = true, dateWindow = "any", onCounts, categories, onClearFilters }: Props) {
  const studio = STUDIO_LOCATIONS[city];
  const today = studioClock(now, studio.timeZone);
  const currentMonday = mondayOf(today.date);

  const all = useMemo(() => calendarSessions(activities, city), [activities, city]);
  const words = useMemo(() => search.trim().toLowerCase().split(/\s+/).filter(Boolean), [search]);
  const live = useMemo(() => all.filter(session => session.ms > now), [all, now]);
  const matched = useMemo(() => live.filter(session => matchesCalendarQuery(session.activity, filter, words) && matchesWorkshopDate(session.iso, dateWindow, now, studio.timeZone)), [live, filter, words, dateWindow, now, studio.timeZone]);
  const lastMonday = useMemo(() => {
    const last = all.length ? all[all.length - 1].date : addDays(today.date, 56);
    return last > currentMonday ? mondayOf(last) : currentMonday;
  }, [all, today.date, currentMonday]);

  const [week, setWeek] = useState(currentMonday);
  const [openPast, setOpenPast] = useState<Set<string>>(() => new Set());
  const [monthOpen, setMonthOpen] = useState(false);
  const [popMonth, setPopMonth] = useState(currentMonday.slice(0, 7));
  const [sheet, setSheet] = useState<{ id: number; date: string; from: HTMLElement | null } | null>(null);
  const [picked, setPicked] = useState<string | null>(null);

  const scroller = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  // A new studio, or a week that has slipped into the past, starts on this week.
  useEffect(() => { setWeek(currentMonday); setOpenPast(new Set()); }, [city]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (week < currentMonday) setWeek(currentMonday); }, [week, currentMonday]);

  const shownWeek = week < currentMonday ? currentMonday : week > lastMonday ? lastMonday : week;
  const weekEnd = addDays(shownWeek, 6);
  const inWeek = useMemo(() => matched.filter(session => session.date >= shownWeek && session.date <= weekEnd), [matched, shownWeek, weekEnd]);
  const byDay = useMemo(() => {
    const map = new Map<string, CalendarSession[]>();
    for (const session of inWeek) map.set(session.date, [...(map.get(session.date) ?? []), session]);
    return map;
  }, [inWeek]);

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(shownWeek, index);
    const past = date < today.date;
    return { date, index, past, today: date === today.date, collapsed: past && !openPast.has(date) };
  });
  const columns = days.map(day => day.collapsed ? "var(--past-column)" : "minmax(var(--day-column), 1fr)").join(" ");
  const bands = TIME_BANDS;

  useEffect(() => {
    if (!onCounts || !categories) return;
    const weekSessions = live.filter(s => s.date >= shownWeek && s.date <= weekEnd && s.spots !== 0);
    onCounts(Object.fromEntries(categories.map(category => [category.value, weekSessions.filter(s => matchesCalendarQuery(s.activity, category.value, words)).length])));
  }, [live, shownWeek, weekEnd, words, onCounts, categories]);

  const filtered = filter !== "All workshops" || words.length > 0;
  const filterName = words.length ? `“${search.trim()}”` : filter === "Date night" ? "date night" : filter.toLowerCase();
  const weekWord = shownWeek === currentMonday ? "This week" : shownWeek === addDays(currentMonday, 7) ? "Next week" : `The week of ${weekRange(shownWeek)}`;

  /* ---------- scrolling ---------- */
  const syncHead = useCallback(() => {
    if (head.current && scroller.current) head.current.style.transform = `translateX(${-scroller.current.scrollLeft}px)`;
  }, []);
  const scrollToDay = useCallback((index: number, smooth: boolean) => {
    const cell = head.current?.children[index] as HTMLElement | undefined;
    scroller.current?.scrollTo({ left: Math.max(0, (cell?.offsetLeft ?? 0) - 4), behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" });
  }, []);
  useEffect(() => {
    const node = scroller.current;
    if (!node) return;
    if (node.scrollWidth > node.clientWidth + 2 && shownWeek === currentMonday) {
      const index = days.findIndex(day => day.today);
      scrollToDay(Math.max(0, index - 1), false);
    } else node.scrollLeft = 0;
    syncHead();
    const active = tabs.current?.querySelector<HTMLElement>("[aria-selected='true']");
    if (active && tabs.current) tabs.current.scrollLeft = active.offsetLeft - tabs.current.offsetLeft - 8;
  }, [shownWeek, city]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { addEventListener("resize", syncHead); return () => removeEventListener("resize", syncHead); }, [syncHead]);

  const chooseWeek = (next: string, source: string) => {
    const clamped = next < currentMonday ? currentMonday : next > lastMonday ? lastMonday : next;
    setMonthOpen(false);
    if (clamped === shownWeek) return;
    setWeek(clamped); setOpenPast(new Set());
    trackEvent("homepage_calendar_week_selected", { city, week_start: clamped, selection_source: source });
    const top = anchor.current?.getBoundingClientRect().top ?? 0;
    const offset = parseFloat(getComputedStyle(anchor.current!).scrollMarginTop) || 0;
    if (top < offset) scrollTo({ top: scrollY + top - offset });
  };

  /* ---------- month picker ---------- */
  useEffect(() => {
    if (!monthOpen) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !(event.target as HTMLElement).closest(`.${styles.monthArea}`)) setMonthOpen(false);
    };
    document.addEventListener("mousedown", close); document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, [monthOpen]);
  const perDay = useMemo(() => {
    const counts = new Map<string, number>();
    for (const session of matched) counts.set(session.date, (counts.get(session.date) ?? 0) + 1);
    return counts;
  }, [matched]);

  /* ---------- class panel ---------- */
  const sheetSessions = useMemo(() => !sheet ? [] : live.filter(session =>
    session.activity.appointmentTypeId === sheet.id && session.date >= shownWeek && session.date <= addDays(shownWeek, 13)), [sheet, live, shownWeek]);
  const sheetActivity = sheetSessions[0]?.activity ?? all.find(session => session.activity.appointmentTypeId === sheet?.id)?.activity;
  const openSheet = (activity: HomepageActivity, date: string, from: HTMLElement) => {
    const pool = live.filter(session => session.activity.appointmentTypeId === activity.appointmentTypeId && session.date >= shownWeek && session.date <= addDays(shownWeek, 13));
    setPicked((pool.find(session => session.date === date && session.spots !== 0) ?? pool.find(session => session.spots !== 0))?.id ?? null);
    setSheet({ id: activity.appointmentTypeId, date, from });
    trackEvent("homepage_calendar_class_open", { city, class_name: activity.title, appointment_type_id: String(activity.appointmentTypeId), class_category: workshopCategory(activity), class_date: date });
  };
  useEffect(() => { setSheet(null); setPicked(null); }, [city]);
  const closeSheet = useCallback(() => setSheet(null), []);
  useEffect(() => {
    if (!sheet) return;
    const html = document.documentElement, previous = html.style.overflow, from = sheet.from;
    html.style.overflow = "hidden";
    closeButton.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeSheet();
      if (event.key === "Tab") {
        const nodes = Array.from(document.querySelectorAll<HTMLElement>('[aria-labelledby="calendar-sheet-title"] button:not(:disabled), [aria-labelledby="calendar-sheet-title"] a[href]'));
        const first = nodes[0], last = nodes[nodes.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { html.style.overflow = previous; document.removeEventListener("keydown", onKey); if (from && document.contains(from)) from.focus(); };
  }, [sheet, closeSheet]);

  /* ---------- pieces ---------- */
  const tile = (group: { activity: HomepageActivity; sessions: CalendarSession[] }) => {
    const { activity, sessions } = group;
    const glaze = craftGlaze(activity);
    const price = tilePrice(activity);
    const label = `${activity.title}${price ? ", " + price : ""}, ${sessions.map(s => `${clockLabel(s.start, true)} ${spotsText(s.spots)}`).join(", ")}`;
    return <button key={activity.appointmentTypeId} type="button" className={styles.tile} aria-label={label}
      style={{ "--glaze": glaze.tint, "--glaze-edge": glaze.edge, "--glaze-dot": glaze.dot } as CSSProperties}
      data-click-id="calendar-class" data-appointment-id={activity.appointmentTypeId}
      onClick={event => openSheet(activity, sessions[0].date, event.currentTarget)}>
      <span className={styles.tileName}>{isDateNight(activity) && <Heart size={12} aria-hidden="true" />}{tileTitle(activity)}</span>
      <span className={styles.tileRow}>
        <span className={styles.times}>{sessions.map(s => <span key={s.id} className={styles.time} data-out={s.spots === 0 || undefined} data-low={s.spots !== null && s.spots > 0 && s.spots <= LOW_SPOTS || undefined}>{clockLabel(s.start)}</span>)}</span>
        {price && <span className={styles.tilePrice}>{price}</span>}
      </span>
    </button>;
  };

  const nextMatch = inWeek.length ? null : matched.find(session => session.date > weekEnd);
  const totalLeft = inWeek.filter(session => session.spots !== 0).length;
  const nextWeek = addDays(shownWeek, 7);

  return <section id="class-calendar" className={styles.calendar} aria-labelledby="calendar-title" data-click-section="class-calendar">
    <div className={styles.heading}>
      <div>
        <p className={styles.eyebrow}>CLASS CALENDAR · {studio.timeZoneLabel.toUpperCase()}</p>
        <h2 id="calendar-title">{weekWord} in {studio.label}</h2>
      </div>
      <p className={styles.summary} role="status">
        {totalLeft} {filtered ? filterName + " " : ""}{totalLeft === 1 ? "class" : "classes"}{shownWeek === currentMonday ? " left to book" : ""}
        {filtered && <button type="button" className={styles.clear} onClick={onClearFilters} data-click-id="calendar-clear-filters">Show all <X size={13} aria-hidden="true" /></button>}
      </p>
    </div>

    <div ref={anchor} className={styles.anchor} />
    <div className={styles.bar}>
      <div className={styles.weeks}>
        <div className={styles.monthArea}>
          <button type="button" className={styles.monthButton} aria-haspopup="dialog" aria-expanded={monthOpen} data-click-id="calendar-month"
            onClick={() => { setPopMonth((shownWeek < currentMonday ? currentMonday : addDays(shownWeek, 3)).slice(0, 7)); setMonthOpen(open => !open); }}>
            <CalendarDays size={16} aria-hidden="true" />
            <span className={styles.monthLong}>{MONTHS[parseDay(addDays(shownWeek, 3)).getUTCMonth()]} {parseDay(addDays(shownWeek, 3)).getUTCFullYear()}</span>
            <span className={styles.monthShort}>{MONTHS[parseDay(addDays(shownWeek, 3)).getUTCMonth()].slice(0, 3)}</span>
            <ChevronDown size={14} aria-hidden="true" />
          </button>
          {monthOpen && <MonthPicker month={popMonth} setMonth={setPopMonth} week={shownWeek} first={currentMonday} last={lastMonday} today={today.date} counts={perDay} onPick={monday => chooseWeek(monday, "month_picker")} />}
        </div>
        <button type="button" className={styles.arrow} aria-label="Previous week" disabled={shownWeek <= currentMonday} onClick={() => chooseWeek(addDays(shownWeek, -7), "arrow")}><ChevronLeft size={19} aria-hidden="true" /></button>
        <div ref={tabs} className={styles.tabs} role="tablist" aria-label="Weeks">
          {[...Array.from({ length: TABS_AHEAD }, (_, i) => addDays(currentMonday, 7 * i)).filter(monday => monday <= lastMonday), ...(shownWeek >= addDays(currentMonday, 7 * TABS_AHEAD) ? [shownWeek] : [])].map(monday =>
            <button key={monday} type="button" role="tab" className={styles.tab} aria-selected={monday === shownWeek} onClick={() => chooseWeek(monday, "tab")}>
              {monday === currentMonday ? "This week" : monday === addDays(currentMonday, 7) ? "Next week" : weekRange(monday)}
            </button>)}
        </div>
        <button type="button" className={styles.arrow} aria-label="Next week" disabled={shownWeek >= lastMonday} onClick={() => chooseWeek(nextWeek, "arrow")}><ChevronRight size={19} aria-hidden="true" /></button>
      </div>
      <div className={styles.headView}>
        <div ref={head} className={styles.head} style={{ gridTemplateColumns: columns }}>
          {days.map(day => {
            const list = (byDay.get(day.date) ?? []).filter(s => s.spots !== 0);
            const date = parseDay(day.date).getUTCDate();
            if (day.collapsed) return <button key={day.date} type="button" className={`${styles.day} ${styles.dayCollapsed}`} aria-label={`Show ${dayLabel(day.date)} (past)`} onClick={() => setOpenPast(open => new Set(open).add(day.date))}>
              <span className={styles.dayName}>{DAYS[day.index].slice(0, 2)}</span><span className={styles.dayNumber}>{date}</span>
            </button>;
            return <button key={day.date} type="button" className={styles.day} data-today={day.today || undefined} data-past={day.past || undefined}
              aria-label={day.past ? `Hide ${dayLabel(day.date)}` : `${dayLabel(day.date)}, ${list.length} ${list.length === 1 ? "class" : "classes"}`}
              onClick={() => day.past ? setOpenPast(open => { const next = new Set(open); next.delete(day.date); return next; }) : scrollToDay(day.index, true)}>
              <span className={styles.dayName}>{DAYS[day.index]}{day.today && <span className={styles.todayPill}>Today</span>}</span>
              <span className={styles.dayNumber}>{date}</span>
              <span className={styles.dayCount}>{day.past ? "Hide" : `${list.length} ${day.today ? "left today" : list.length === 1 ? "class" : "classes"}`}</span>
            </button>;
          })}
        </div>
      </div>
    </div>

    <div ref={scroller} className={styles.scroller} onScroll={syncHead}>
      {inWeek.length ? <div className={styles.grid} style={{ gridTemplateColumns: columns, gridTemplateRows: `repeat(${bands.length * 2}, auto)` }}>
        {bands.map((band, index) => <div key={band.id} className={styles.bandLabel} style={{ gridRow: index * 2 + 1 }}><span><b>{band.name}</b><small>{band.hint}</small></span></div>)}
        {days.map(day => {
          const place = { gridColumn: day.index + 1, gridRow: `1 / span ${bands.length * 2}` };
          if (day.collapsed) return <div key={day.date} className={`${styles.column} ${styles.columnCollapsed}`} style={place} />;
          const list = byDay.get(day.date) ?? [];
          return <div key={day.date} className={styles.column} data-today={day.today || undefined} data-past={day.past || undefined} style={place}>
            {bands.map(band => {
              const groups = groupForBand(list, band);
              return <Fragment key={band.id}>
                <p className={styles.columnBand} data-empty={!groups.length || undefined}>{band.name}</p>
                <div className={styles.cell}>{groups.map(tile)}</div>
              </Fragment>;
            })}
            {!list.length && <p className={styles.none}>{day.past ? "" : "No classes"}</p>}
          </div>;
        })}
      </div> : <div className={styles.empty}>
        <h3>{!liveAvailable ? "Live class times are temporarily unavailable" : filtered ? `No ${filterName} classes ${shownWeek === currentMonday ? "left this week" : "this week"}` : shownWeek === currentMonday ? "No more classes this week" : "No classes this week"}</h3>
        {!liveAvailable && <p>Please try again shortly. Class times will appear when live availability returns.</p>}
        {nextMatch ? <>
          <p>The next one is {tileTitle(nextMatch.activity)} on {dayLabel(nextMatch.date)} at {clockLabel(nextMatch.start, true)}.</p>
          <button type="button" className={styles.primary} onClick={() => chooseWeek(mondayOf(nextMatch.date), "empty_state")}>Show the week of {weekRange(mondayOf(nextMatch.date))} <ArrowRight size={16} aria-hidden="true" /></button>
        </> : filtered ? <button type="button" className={styles.primary} onClick={onClearFilters}>See every class <ArrowRight size={16} aria-hidden="true" /></button> : null}
      </div>}
    </div>

    <div className={styles.footer}>
      {nextWeek <= lastMonday && inWeek.length > 0 && <button type="button" className={styles.nextWeek} data-click-id="calendar-next-week" onClick={() => chooseWeek(nextWeek, "next_week_button")}>Next week, {weekRange(nextWeek)} <ChevronRight size={16} aria-hidden="true" /></button>}
      <ul className={styles.legend} aria-label="Colours and marks">
        {Object.entries(CRAFT_GLAZE).filter(([craft]) => inWeek.some(s => workshopCategory(s.activity) === craft)).map(([craft, glaze]) =>
          <li key={craft}><i style={{ background: glaze.dot }} />{glaze.name}</li>)}
        <li><span className={styles.time} data-low="true">6:30</span>3 or fewer spots left</li>
      </ul>
    </div>

    {sheet && sheetActivity && <ClassPanel activity={sheetActivity} sessions={sheetSessions} date={sheet.date} picked={picked} onPick={setPicked}
      city={city} closeRef={closeButton} onClose={closeSheet} rangeLabel={`${weekRange(shownWeek)} and ${weekRange(addDays(shownWeek, 7))}`} />}
  </section>;
}

function MonthPicker({ month, setMonth, week, first, last, today, counts, onPick }: {
  month: string; setMonth: (month: string) => void; week: string; first: string; last: string; today: string;
  counts: Map<string, number>; onPick: (monday: string) => void;
}) {
  const [y, m] = month.split("-").map(Number);
  const start = `${month}-01`;
  const end = addDays(`${y + (m === 12 ? 1 : 0)}-${String(m === 12 ? 1 : m + 1).padStart(2, "0")}-01`, -1);
  const shift = (n: number) => { const d = parseDay(start); d.setUTCMonth(d.getUTCMonth() + n); setMonth(d.toISOString().slice(0, 7)); };
  const weeks: string[] = [];
  for (let monday = mondayOf(start); monday <= end; monday = addDays(monday, 7)) weeks.push(monday);
  return <div className={styles.monthPop} role="dialog" aria-label="Choose a week">
    <div className={styles.monthHead}>
      <button type="button" className={styles.arrow} aria-label="Previous month" disabled={addDays(start, -1) < first} onClick={() => shift(-1)}><ChevronLeft size={18} aria-hidden="true" /></button>
      <b>{MONTHS[m - 1]} {y}</b>
      <button type="button" className={styles.arrow} aria-label="Next month" disabled={addDays(end, 1) > addDays(last, 6)} onClick={() => shift(1)}><ChevronRight size={18} aria-hidden="true" /></button>
    </div>
    <div className={styles.monthDays}>{DAYS.map(day => <span key={day}>{day.slice(0, 2)}</span>)}</div>
    {weeks.map(monday => <button key={monday} type="button" className={styles.monthWeek} disabled={monday < first || monday > last} aria-current={monday === week} aria-label={`Week of ${dayLabel(monday)}`} onClick={() => onPick(monday)}>
      {Array.from({ length: 7 }, (_, i) => {
        const date = addDays(monday, i), count = counts.get(date) ?? 0;
        return <span key={date} className={styles.monthDay} data-other={!date.startsWith(month) || undefined} data-today={date === today || undefined}>
          <span>{parseDay(date).getUTCDate()}</span><i data-size={!count ? undefined : count < 6 ? "s" : count < 16 ? "m" : "l"} />
        </span>;
      })}
    </button>)}
    <p className={styles.monthNote}>Bigger dots mean more classes that day.</p>
  </div>;
}

function ClassPanel({ activity, sessions, date, picked, onPick, city, closeRef, onClose, rangeLabel }: {
  activity: HomepageActivity; sessions: CalendarSession[]; date: string; picked: string | null; onPick: (id: string) => void;
  city: HomepageCity; closeRef: RefObject<HTMLButtonElement>; onClose: () => void; rangeLabel: string;
}) {
  const glaze = craftGlaze(activity);
  const adult = isAdultOnly(activity);
  const chosen = sessions.find(session => session.id === picked && session.spots !== 0) ?? null;
  const groups: { date: string; list: CalendarSession[] }[] = [];
  for (const session of sessions) {
    const last = groups[groups.length - 1];
    if (last?.date === session.date) last.list.push(session); else groups.push({ date: session.date, list: [session] });
  }
  const mine = groups.find(group => group.date === date);
  const rest = groups.filter(group => group !== mine);
  const detailHref = activity.detailUrl?.startsWith("/eugene/") ? activity.detailUrl
    : activity.detailUrl ? `${activity.detailUrl}?city=${city}` : null;
  const minutes = activity.durationMinutes;
  const slot = (session: CalendarSession) => <button key={session.id} type="button" className={styles.slot} aria-pressed={session.id === picked} disabled={session.spots === 0} onClick={() => onPick(session.id)}>
    <b>{clockLabel(session.start, true)}</b><span data-low={session.spots !== null && session.spots > 0 && session.spots <= LOW_SPOTS || undefined}>{spotsText(session.spots)}</span>
  </button>;

  return <div className={styles.sheetWrap}>
    <div className={styles.scrim} onClick={onClose} />
    <div className={styles.sheet} role="dialog" aria-modal="true" aria-labelledby="calendar-sheet-title">
      <div className={styles.sheetTop} style={{ "--glaze": glaze.tint, "--glaze-dot": glaze.dot } as CSSProperties}>
        <div className={styles.sheetRow}>
          <span className={styles.sheetCraft}><i />{glaze.name}</span>
          <button ref={closeRef} type="button" className={styles.close} aria-label="Close" onClick={onClose}><X size={20} aria-hidden="true" /></button>
        </div>
        <h3 id="calendar-sheet-title">{activity.title}</h3>
        <div className={styles.facts}>
          <span><strong>{priceLabel(activity)}</strong></span>
          {minutes ? <span><Clock3 size={14} aria-hidden="true" />{minutes % 60 === 0 ? `${minutes / 60} hr` : minutes > 60 ? `${Math.floor(minutes / 60)} hr ${minutes % 60} min` : `${minutes} min`}</span> : null}
          {activity.byob ? <span>{adult ? "Adults only · BYOB" : "BYOB · Alcohol 21+"}</span> : activity.kidsFamily ? <span>Alcohol-free</span> : null}
          {activity.beginnerFriendly && <span>Beginners welcome</span>}
        </div>
      </div>
      <div className={styles.sheetBody}>
        {activity.description && <p className={styles.sheetText}>{activity.description}</p>}
        <h4>Pick a time</h4>
        {mine && <div className={styles.slotDay}><p>{dayLabel(mine.date)}</p><div className={styles.slots}>{mine.list.map(slot)}</div></div>}
        {rest.length > 0 && <>
          {mine && <h4 className={styles.moreDays}>Other days</h4>}
          {rest.map(group => <div key={group.date} className={styles.slotRow}><p>{dayLabel(group.date, false)}</p><div className={styles.slots}>{group.list.map(slot)}</div></div>)}
        </>}
        {!groups.length && <p className={styles.sheetText}>No open times between {rangeLabel}.</p>}
        {detailHref && <Link href={detailHref} prefetch={false} className={styles.detailLink} data-click-id="calendar-class-details">About this class <ArrowRight size={15} aria-hidden="true" /></Link>}
      </div>
      <div className={styles.sheetFoot}>
        {chosen ? <BookingLink href={sessionBookingUrl(chosen, city)} target="_self" className={styles.book} city={city} classNameText={activity.title}
              classId={activity.analyticsContentId ?? String(activity.appointmentTypeId)} appointmentTypeId={String(activity.appointmentTypeId)}
              displayedPrice={activity.currentPrice ?? undefined} classCategory={workshopCategory(activity)} ctaLocation="Homepage class calendar"
              ariaLabel={`Book ${activity.title} on ${dayLabel(chosen.date)} at ${clockLabel(chosen.start, true)}`}>
              Book {dayLabel(chosen.date, false)} at {clockLabel(chosen.start, true)} <ArrowRight size={17} aria-hidden="true" />
            </BookingLink>
          : sessions.some(session => session.spots !== 0) && activity.bookingUrl ? <BookingLink href={activity.bookingUrl} target="_self" className={styles.book} city={city} classNameText={activity.title}
              classId={activity.analyticsContentId ?? String(activity.appointmentTypeId)} appointmentTypeId={String(activity.appointmentTypeId)}
              displayedPrice={activity.currentPrice ?? undefined} classCategory={workshopCategory(activity)} ctaLocation="Homepage class calendar">
              See all dates <ArrowRight size={17} aria-hidden="true" />
            </BookingLink> : null}
        <p>You'll finish booking on our Acuity page.</p>
      </div>
    </div>
  </div>;
}
