"use client";

import { Suspense, use, useMemo } from "react";
import BookingLink from "@/components/BookingLink";
import type { ActivitySource } from "@/lib/activitySchedule";
import { STUDIO_LOCATIONS, eventTimeZone } from "@/lib/locations";
import { nextTimes, type NextTimes as Times } from "@/lib/studio/nextTimes";
import { clock, dayFromIso, fullDay, lengthLabel, local, shortDay } from "@/lib/studio/schedule";
import { useClassTimes } from "./classTimes";
import styles from "./ClassHero.module.css";

type Props = { sources: ActivitySource[]; city: string; title: string; category: string; first?: Promise<Times | null> };
/** Times that came with the page stop counting after this long without a newer answer. */
const KEEP = 600_000;

/** The next four times of one class, each opening Acuity with that time chosen. The row keeps its height while it loads. */
export default function NextTimes(props: Props) {
  return <Suspense fallback={<Waiting />}><Row {...props} /></Suspense>;
}

const Waiting = () => <div className={styles.next} aria-busy="true"><p>Looking up the next times</p><div>{[0, 1, 2, 3].map(key => <span key={key} className={styles.wait} />)}</div></div>;

function Row({ sources, city, title, category, first }: Props) {
  const given = first ? use(first) : null;
  const { snapshot, failed } = useClassTimes(sources);
  const shown = useMemo(() => snapshot ? nextTimes(snapshot.data, sources, snapshot.now) : given, [snapshot, given, sources]);
  const source = sources.find(item => item.city === city) ?? sources[0];
  if (!source || (failed && (!given || Date.now() - given.now > KEEP))) return null;
  if (!shown) return <Waiting />;
  const times = shown.cities[source.city] ?? [];
  if (!times.length) return null;
  const today = local(shown.now, eventTimeZone(source.city)).day, length = lengthLabel(times[0].minutes);
  return (
    <div className={styles.next}>
      <p>Next times{length && `, ${length} each`}{source.city === "online" && `, ${STUDIO_LOCATIONS.chicago.timeZoneLabel}`}</p>
      <div>{times.map((time, index) => {
        const day = dayFromIso(time.date);
        return <BookingLink key={time.id} href={time.url} target="_self" className={styles.time} city={source.city} classNameText={time.title} classId={time.contentId}
          appointmentTypeId={time.typeId} classCategory={category} displayedPrice={time.price ?? undefined} cardPosition={index + 1} ctaLocation="Class page next times"
          ariaLabel={`Book ${title}, ${fullDay(day)} at ${clock(time.start)}`}>
          <small>{shortDay(day, today, time.start)}</small><span>{clock(time.start)}</span>
        </BookingLink>;
      })}</div>
    </div>
  );
}
