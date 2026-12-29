"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import ActivityMonth from "@/components/ActivityMonth";
import BookingLink, { type BookingLinkProps } from "@/components/BookingLink";
import type { EventAvailability } from "@/lib/eventsAPI";
import s from "./Workshop.module.css";

type ClassTime = {
  id: string;
  day: string;
  label: string;
  hours: string;
  availability: EventAvailability;
  href: string;
};

type Props = {
  sessions: ClassTime[];
  today: string;
  price: string;
  booking: Omit<BookingLinkProps, "href" | "children" | "onClick">;
};

export default function ClassDates({ sessions, today, price, booking }: Props) {
  const days = [...new Set(sessions.map(session => session.day))];
  const otherDays = new Set(sessions.filter(session => session.availability !== "sold-out").map(session => session.day));
  const [picked, setPicked] = useState("");
  const selected = days.includes(picked) ? picked : sessions.find(session => session.availability === "bookable")?.day ?? days[0];
  const times = sessions.filter(session => session.day === selected);
  if (!times.length) return null;

  return <div className={s.calendar}>
    <ActivityMonth dates={days} selected={selected} onSelect={setPicked} today={today}
      soldOut={days.filter(day => !otherDays.has(day))} />
    <div className={s.selection} aria-live="polite" aria-atomic="true">
      <p className={s.kicker}>{booking.classNameText}</p>
      <h3><time dateTime={selected}>{times[0].label}</time></h3>
      <p>{price}</p>
      {times.map(session => <div className={s.time} key={session.id}>
        <strong>{session.hours} Chicago time</strong>
        {session.availability === "bookable" ?
          <BookingLink {...booking} href={session.href} className={s.blue} ctaLocation="Van Gogh date picker"
            ariaLabel={"Book one seat on " + session.label + ", " + session.hours + " Chicago time"}>
            Book one seat <ArrowUpRight size={18} aria-hidden />
          </BookingLink> : <>
            <p>{session.availability === "sold-out" ? "Sold out" : session.availability === "closed" ?
              "Registration isn’t open for this time." : "Check with Acuity for the latest availability."}</p>
            <BookingLink {...booking} href={session.href} className={s.textLink} ctaLocation="Van Gogh calendar">
              View the class calendar <ArrowUpRight size={16} aria-hidden />
            </BookingLink>
          </>}
      </div>)}
    </div>
  </div>;
}
