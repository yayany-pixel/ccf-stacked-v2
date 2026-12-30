"use client";

import { useState } from "react";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import ActivityMonth from "@/components/ActivityMonth";
import { fullDayLabel } from "@/lib/homepage/calendar";
import s from "@/components/ActivityCalendar.module.css";

type Session = {
  day: string;
  start: string;
  booking: string;
  price: number;
  time: string;
  startLabel: string;
  deadline: string;
};

export default function DateNightCalendar({ sessions, today }: { sessions: Session[]; today: string }) {
  const [selected, select] = useState(sessions[0]?.day);
  const session = sessions.find(item => item.day === selected) ?? sessions[0];
  if (!session) return null;
  const label = fullDayLabel(session.day) + ", " + session.day.slice(0, 4);
  return (
    <section id="dates" className={s.section} aria-labelledby="dates-title">
      <h2 id="dates-title">Choose your date night</h2>
      <p className={s.location}><CalendarDays size={18} aria-hidden />Select a highlighted date. All times are Chicago time.</p>
      <div className={s.layout}>
        <ActivityMonth dates={sessions.map(item => item.day)} selected={session.day} today={today} onSelect={select} />
        <div className={s.agenda} aria-live="polite">
          <h3><time dateTime={session.day}>{label}</time></h3>
          <p className={s.zone}>Live online from Chicago</p>
          <ul>
            <li>
              <div className={s.details}>
                <time dateTime={session.start}>{session.time}</time>
                <strong>Pottery Wheel Date Night at Home</strong>
                <span>&#36;{session.price} for two · Kit and shipping included</span>
              </div>
              <a key={session.day} href={session.booking} className={s.book} aria-label={"Book " + label + " at " + session.time + " Chicago time"}>
                Book {session.startLabel} <ArrowUpRight size={16} aria-hidden />
              </a>
            </li>
          </ul>
          <p className={s.zone}>Book by <strong>{session.deadline}</strong> Chicago time for kit delivery. Choose quantity 1 for one couple.</p>
        </div>
      </div>
    </section>
  );
}
