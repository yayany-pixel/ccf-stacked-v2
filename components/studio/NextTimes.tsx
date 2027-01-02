"use client";

import { useMemo } from "react";
import BookingLink from "@/components/BookingLink";
import { activityTimes, type ActivitySource } from "@/lib/activitySchedule";
import { STUDIO_LOCATIONS, eventTimeZone } from "@/lib/locations";
import { clock, dayFromIso, fullDay, lengthLabel, local, shortDay } from "@/lib/studio/schedule";
import { useClassTimes } from "./classTimes";
import styles from "./ClassHero.module.css";

/** The next four times of one class, each opening Acuity with that time chosen. The row keeps its height while it loads. */
export default function NextTimes({ sources, city, title, category }: { sources: ActivitySource[]; city: string; title: string; category: string }) {
  const { snapshot, failed } = useClassTimes(sources);
  const source = sources.find(item => item.city === city) ?? sources[0];
  const times = useMemo(() => snapshot && source ? activityTimes(snapshot.data, source, snapshot.now).filter(time => time.spots !== 0).slice(0, 4) : null, [snapshot, source]);
  if (failed || !source || times?.length === 0) return null;
  const zone = eventTimeZone(source.city), today = snapshot ? local(snapshot.now, zone).day : 0, length = lengthLabel(times?.[0].activity.durationMinutes ?? null);
  return (
    <div className={styles.next} aria-busy={!times}>
      <p>{times ? <>Next times{length && `, ${length} each`}{source.city === "online" && `, ${STUDIO_LOCATIONS.chicago.timeZoneLabel}`}</> : "Looking up the next times"}</p>
      <div>{times ? times.map((time, index) => {
        const day = dayFromIso(time.date), id = String(time.activity.appointmentTypeId);
        return <BookingLink key={time.id} href={time.url} target="_self" className={styles.time} city={source.city} classNameText={time.activity.title} classId={time.activity.analyticsContentId ?? id}
          appointmentTypeId={id} classCategory={category} displayedPrice={time.activity.currentPrice ?? undefined} cardPosition={index + 1} ctaLocation="Class page next times"
          ariaLabel={`Book ${title}, ${fullDay(day)} at ${clock(time.start)}`}>
          <small>{shortDay(day, today, time.start)}</small><span>{clock(time.start)}</span>
        </BookingLink>;
      }) : [0, 1, 2, 3].map(key => <span key={key} className={styles.wait} />)}</div>
    </div>
  );
}
