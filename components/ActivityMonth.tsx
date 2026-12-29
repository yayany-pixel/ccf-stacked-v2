"use client";

import { useEffect, useId, useRef, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DAYS, addDays, fullDayLabel, monthDays, parseDay, weekday } from "@/lib/homepage/calendar";
import calendar from "./homepage/MonthCalendar.module.css";
import s from "./ActivityMonth.module.css";

const monthName = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

type Props = {
  dates: string[];
  selected: string;
  today: string;
  onSelect: (date: string) => void;
  soldOut?: string[];
};

/** Shared by single workshops and online kit calendars. Only scheduled dates are selectable. */
export default function ActivityMonth({ dates, selected, today, onSelect, soldOut = [] }: Props) {
  const titleId = useId();
  const grid = useRef<HTMLDivElement>(null);
  const ordered = [...new Set(dates)].sort();
  const visible = ordered.length > 0;
  // Keep floating shortcuts clear of the date grid and the selected times on phones.
  useEffect(() => {
    const panel = grid.current?.closest("section");
    if (!visible || !panel || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      panel.toggleAttribute("data-calendar-in-view", entry.isIntersecting);
    });
    observer.observe(panel);
    return () => {
      observer.disconnect();
      panel.removeAttribute("data-calendar-in-view");
    };
  }, [visible]);
  if (!visible) return null;
  const active = ordered.includes(selected) ? selected : ordered[0];
  const month = active.slice(0, 7);
  const months = [...new Set(ordered.map(day => day.slice(0, 7)))];
  const index = months.indexOf(month);
  const days = monthDays(month);
  const full = new Set(soldOut);
  const available = new Set(ordered);
  const anyFull = days.some(day => full.has(day));

  function changeMonth(offset: number) {
    const matches = ordered.filter(day => day.startsWith(months[index + offset]));
    if (matches.length) onSelect(matches.find(day => !full.has(day)) ?? matches[0]);
  }

  function move(event: KeyboardEvent<HTMLButtonElement>, current: string) {
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    if (!delta) return;
    event.preventDefault();
    const goal = addDays(current, delta);
    const next = delta > 0 ? ordered.find(day => day >= goal) : ordered.slice().reverse().find(day => day <= goal);
    if (!next) return;
    onSelect(next);
    requestAnimationFrame(() => grid.current?.querySelector<HTMLButtonElement>('[data-date="' + next + '"]')?.focus());
  }

  return (
    <div className={calendar.calendar + " " + s.month}>
      <div className={calendar.monthCard}>
        <div className={calendar.monthHeader}>
          <h3 id={titleId} aria-live="polite">{monthName.format(parseDay(days[0]))}</h3>
          <div className={calendar.arrows}>
            <button type="button" aria-label="Previous month" disabled={index === 0} onClick={() => changeMonth(-1)}><ChevronLeft size={18} aria-hidden="true" /></button>
            <button type="button" aria-label="Next month" disabled={index === months.length - 1} onClick={() => changeMonth(1)}><ChevronRight size={18} aria-hidden="true" /></button>
          </div>
        </div>
        <div className={calendar.monthGrid} role="group" aria-labelledby={titleId} ref={grid}>
          {DAYS.map(day => <span className={calendar.weekday} aria-hidden="true" key={day}>{day.slice(0, 2)}</span>)}
          {Array.from({ length: weekday(days[0]) - 1 }, (_, i) => <span key={i} aria-hidden="true" />)}
          {days.map(date => (
            <button key={date} type="button" data-date={date}
              className={calendar.day} data-has-classes={available.has(date) || undefined}
              data-full={full.has(date) || undefined}
              aria-label={fullDayLabel(date) + ", " + date.slice(0, 4) + (full.has(date) ? ", sold out" : "")}
              aria-current={date === today ? "date" : undefined} aria-pressed={date === active}
              disabled={!available.has(date)} onClick={() => onSelect(date)} onKeyDown={event => move(event, date)}>
              {Number(date.slice(-2))}
            </button>
          ))}
        </div>
        <div className={calendar.monthFooter}>
          <span className={s.key}>Class dates</span>
          {anyFull && <span className={s.full}>Sold out</span>}
        </div>
      </div>
    </div>
  );
}
