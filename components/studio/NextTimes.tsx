"use client";

import { useEffect, useState } from "react";
import BookingLink from "@/components/BookingLink";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { openStarts } from "@/lib/studio/board";
import { bookingHref, bookingLabel } from "@/lib/studio/book";
import { clock, lengthLabel, local, shortDay, unpackClass, type StudioCity, type StudioClass, type StudioSchedule } from "@/lib/studio/schedule";
import styles from "./ClassHero.module.css";

/** The next four times of one class, each opening Acuity with that time chosen. The row keeps its height while it loads. */
export default function NextTimes({ id, city, title, category }: { id?: number | string; city: StudioCity; title: string; category: string }) {
  const [item, setItem] = useState<StudioClass | null | undefined>(undefined);
  useEffect(() => {
    let active = true;
    setItem(undefined);
    if (!id) { setItem(null); return; }
    fetch(`/api/schedule/${city}`).then(response => response.ok ? response.json() as Promise<StudioSchedule> : null)
      .then(schedule => {
        if (!active) return;
        const packed = schedule?.verified ? schedule.classes.find(entry => entry.id === Number(id)) : undefined;
        setItem(packed ? unpackClass(packed) : null);
      }).catch(() => { if (active) setItem(null); });
    return () => { active = false; };
  }, [id, city]);
  if (item === null) return null;
  const now = Date.now(), zone = STUDIO_LOCATIONS[city].timeZone, today = local(now, zone).day, length = item && lengthLabel(item.minutes);
  return (
    <div className={styles.next} aria-busy={item === undefined}>
      <p>{item === undefined ? "Looking up the next times" : <>Next times{length && `, ${length} each`}</>}</p>
      <div>{item === undefined ? [0, 1, 2, 3].map(key => <span key={key} className={styles.wait} />) : openStarts(item, now).slice(0, 4).map((start, index) => {
        const { day, minutes } = local(start.ms, zone);
        return <BookingLink key={start.ms} href={bookingHref(start, city)} target="_self" className={styles.time} city={city} classNameText={title} classId={String(start.id)}
          appointmentTypeId={String(start.id)} classCategory={category} displayedPrice={item.price ?? undefined} cardPosition={index + 1} ctaLocation="Class page next times" ariaLabel={bookingLabel(item, title, start, city)}>
          <small>{shortDay(day, today, minutes)}</small><span>{clock(minutes)}</span>
        </BookingLink>;
      })}</div>
    </div>
  );
}
