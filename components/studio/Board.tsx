"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { cityBookingUrl } from "@/lib/booking";
import { BOARD_FILTERS, filterFromUrl, matches, matchesWords, nextDayWith, rowsOn, suggestedDay, type BoardFilter } from "@/lib/studio/board";
import type { IconName } from "@/lib/studio/pixels";
import { dayFromIso, dayName, dayOfMonth, fullDay, isoDay, local, longWeekday, monthName, shortWeekday } from "@/lib/studio/schedule";
import ClassRow from "./ClassRow";
import { Icon } from "./Logo";
import { useSchedule } from "./Schedule";
import styles from "./studio.module.css";

const ICON: Partial<Record<BoardFilter, IconName>> = {
  "All classes": "all", "Date night": "date", Pottery: "pottery", "Wheel throwing": "wheel", Handbuilding: "hand", "Pottery painting": "paintpot", Painting: "paint",
  "Glass & lamps": "lamp", Candles: "candle", Plants: "plant", "Soap & bath": "soap", "Kids & families": "kids", "Class series": "series",
};
const CRAFTS = BOARD_FILTERS.filter(filter => ICON[filter]);
const EXTRAS = BOARD_FILTERS.filter(filter => !ICON[filter]);
const FIRST = 6, STEP = 12, STRIP = 14;
type Sort = "popular" | "soonest" | "price";

function forgetUrlFilter() {
  const url = new URL(window.location.href);
  if (!url.searchParams.has("occasion") && !url.searchParams.has("category")) return;
  url.searchParams.delete("occasion");
  url.searchParams.delete("category");
  window.history.replaceState(window.history.state, "", url);
}

/** Every class once, with its photograph, price and times. One list instead of a shelf and a calendar. */
export default function Board() {
  const { classes, city, now, zone, live } = useSchedule();
  const today = local(now, zone).day;
  const suggestion = useMemo(() => suggestedDay(classes, now, zone), [classes, now, zone]);
  // null follows the suggestion, "any" shows all dates.
  const [picked, setPicked] = useState<number | "any" | null>(null);
  const [craft, setCraft] = useState<BoardFilter>("All classes");
  const [extras, setExtras] = useState<BoardFilter[]>([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<Sort>("popular");
  const [limit, setLimit] = useState(FIRST);
  const [tools, setTools] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  const later = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const read = () => {
      const params = new URLSearchParams(window.location.search), filter = filterFromUrl(params);
      if (!filter) return;
      if (ICON[filter]) setCraft(filter); else { setExtras([filter]); if (filter === "Under $40") setSort("price"); }
      setPicked("any");
    };
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);

  const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const narrowed = craft !== "All classes" || extras.length > 0 || words.length > 0;
  const pool = useMemo(() => classes.filter(item => matches(item, craft) && extras.every(extra => matches(item, extra)) && matchesWords(item, words)),
    [classes, craft, extras, search]); // eslint-disable-line react-hooks/exhaustive-deps
  const day = picked === "any" ? null : picked ?? (narrowed ? null : suggestion.day);
  const rows = useMemo(() => {
    const list = rowsOn(day, pool, now, zone);
    if (sort === "soonest") list.sort((a, b) => a.starts[0].ms - b.starts[0].ms);
    if (sort === "price") list.sort((a, b) => (a.item.price ?? Infinity) - (b.item.price ?? Infinity));
    return list;
  }, [day, pool, now, zone, sort]);

  const firstDay = useMemo(() => nextDayWith(classes, today, now, zone) ?? today, [classes, today, now, zone]);
  const lastDay = useMemo(() => classes.reduce((last, item) => item.starts.length ? Math.max(last, local(item.starts[item.starts.length - 1].ms, zone).day) : last, today), [classes, zone, today]);
  const tabs = Array.from({ length: Math.min(STRIP, lastDay - firstDay + 1) }, (_, index) => firstDay + index);
  const beyond = typeof day === "number" && !tabs.includes(day) ? day : null;
  const leftToday = day !== today ? rowsOn(today, pool, now, zone).length : 0;
  const upcoming = rows.length ? null : nextDayWith(pool, day ?? today, now, zone);

  const pick = (next: number | "any", source: string) => {
    setPicked(next);
    setLimit(FIRST);
    trackEvent("homepage_calendar_date_selected", { city, class_date: next === "any" ? "any" : isoDay(next), selection_source: source });
  };
  const narrow = (value: string) => { setLimit(FIRST); forgetUrlFilter(); trackEvent("homepage_filter_selected", { city, placement: "homepage", class_category: value }); };
  const clear = () => { setCraft("All classes"); setExtras([]); setSearch(""); setSort("popular"); setPicked(null); setLimit(FIRST); forgetUrlFilter(); };
  const openLater = () => { try { later.current?.showPicker(); } catch { later.current?.focus(); } };

  const noun = craft === "All classes" ? "" : ` in ${craft.toLowerCase()}`;
  const summary = `${rows.length} ${rows.length === 1 ? "class" : "classes"}${noun}, ${day === null ? "any day" : fullDay(day)}`;

  return (
    <section id="workshops" className={styles.board} aria-labelledby="board-title" data-click-section="class-board">
      <div id="class-calendar" className={styles.boardHead} tabIndex={-1}>
        <h2 id="board-title">When are you free?</h2>
        {day !== null && picked === null && suggestion.moved && <p>{leftToday > 0
          ? <>Only {leftToday} left {local(now, zone).minutes >= 1020 ? "tonight" : "today"}, so this is {dayName(day, today).toLowerCase() === "tomorrow" ? "tomorrow" : longWeekday(day)}.{" "}
            <button type="button" className={styles.plainLink} onClick={() => pick(today, "today_link")}>Show me {local(now, zone).minutes >= 1020 ? "tonight" : "today"}</button></>
          : <>The next classes are on {fullDay(day)}.</>}</p>}
      </div>

      <div className={styles.tabs} role="group" aria-label="Choose a day" ref={strip}>
        <button type="button" aria-pressed={day === null} onClick={() => pick("any", "any_day")}><small>Any</small>day</button>
        {tabs.map(date => <button type="button" key={date} data-date={isoDay(date)} aria-pressed={date === day} aria-label={`${date === today ? "Today, " : ""}${fullDay(date)}`} onClick={() => pick(date, "tab")}>
          <small>{date === today ? "Today" : shortWeekday(date)}</small>{dayOfMonth(date)}
        </button>)}
        <span className={styles.later} data-on={beyond !== null || undefined}>
          <button type="button" aria-pressed={beyond !== null} onClick={openLater} tabIndex={-1} aria-hidden="true"><small>{beyond !== null ? monthName(beyond).slice(0, 3) : "Later"}</small>{beyond !== null ? dayOfMonth(beyond) : "…"}</button>
          <input ref={later} type="date" aria-label="Choose a later date" min={isoDay(firstDay)} max={isoDay(lastDay)} value={beyond !== null ? isoDay(beyond) : ""}
            onChange={event => { const next = dayFromIso(event.target.value); if (Number.isFinite(next) && next >= today && next <= lastDay) pick(next, "date_field"); }} />
        </span>
      </div>

      <div className={styles.crafts} role="group" aria-label="Choose a craft">
        {CRAFTS.map(filter => <button type="button" key={filter} aria-pressed={craft === filter} data-click-id={`filter-${filter.toLowerCase().replaceAll("&", "and").replaceAll(" ", "-")}`}
          onClick={() => { setCraft(filter); narrow(filter); }}><Icon name={ICON[filter]!} size={32} />{filter === "All classes" ? "All" : filter}</button>)}
      </div>

      <div className={styles.summary}>
        <p role="status">{summary}</p>
        <button type="button" className={styles.toolsButton} aria-expanded={tools} aria-controls="class-tools" aria-label="Search and filter" data-click-id="more-filters" onClick={() => setTools(!tools)}><Icon name="search" size={24} /> Search</button>
      </div>
      <div id="class-tools" className={styles.tools} hidden={!tools}>
        <label className={styles.search}><span className="sr-only">Search classes</span>
          <input id="class-search" type="search" placeholder="Mug, mosaic, bonsai…" value={search} onChange={event => { setSearch(event.target.value); setLimit(FIRST); forgetUrlFilter(); }} /></label>
        {EXTRAS.map(filter => <button type="button" key={filter} className={styles.toggle} aria-pressed={extras.includes(filter)}
          onClick={() => { setExtras(extras.includes(filter) ? extras.filter(item => item !== filter) : [...extras, filter]); narrow(filter); }}>{filter === "21+" ? "21+ only" : filter}</button>)}
        <label className={styles.sort}><span>Order</span>
          <select value={sort} data-click-id="sort-classes" onChange={event => setSort(event.target.value as Sort)}>
            <option value="popular">Most popular</option><option value="soonest">Soonest</option><option value="price">Lowest price</option>
          </select></label>
      </div>
      {narrowed && <p className={styles.narrowed}><button type="button" className={styles.plainLink} onClick={clear}>Clear and see every class</button></p>}

      <div id="classes" className={styles.list}>
        {!live ? <div className={styles.empty}><p>We could not refresh the schedule just now. Acuity has the current times and prices.</p><a className={styles.solid} href={cityBookingUrl(city)}>See classes in Acuity</a></div>
          : rows.length ? <ul className={styles.rows}>{rows.slice(0, limit).map((row, index) => <ClassRow key={`${row.item.key}:${day}`} row={row} day={day} position={index + 1} />)}</ul>
          : <div className={styles.empty}>
            <p>{pool.length ? `Nothing${noun} on ${day === null ? "any day yet" : fullDay(day)}.` : "No class matches that."}</p>
            {upcoming !== null ? <button type="button" className={styles.solid} onClick={() => pick(upcoming, "next_match")}>See {fullDay(upcoming)}</button>
              : <button type="button" className={styles.solid} onClick={clear}>See every class</button>}
          </div>}
        {live && rows.length > limit && <button type="button" className={styles.showMore} data-click-id="show-more-classes" onClick={() => setLimit(limit + (limit === FIRST ? STEP : 100))}>
          {limit === FIRST ? `Show all ${rows.length} classes` : "Show the rest"}</button>}
      </div>
    </section>
  );
}
