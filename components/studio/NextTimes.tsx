"use client";

import { Suspense, use, useMemo } from "react";
import BookingLink from "@/components/BookingLink";
import type { ActivitySource } from "@/lib/activitySchedule";
import { STUDIO_LOCATIONS, eventTimeZone } from "@/lib/locations";
import { nextTimes, type NextTime, type NextTimes as Times } from "@/lib/studio/nextTimes";
import { clock, dayFromIso, fullDay, lengthLabel, local, shortDay } from "@/lib/studio/schedule";
import Ask from "./Ask";
import { useClassTimes } from "./classTimes";
import styles from "./ClassHero.module.css";

type Props = { sources: ActivitySource[]; city: string; title: string; category: string; first?: Promise<Times | null>; /** Offer a couple's class to the other half. */ ask?: boolean };
/** Times that came with the page stop counting after this long without a newer answer. */
const KEEP = 600_000;

/** Four times of one class, each opening Acuity with that time chosen. The row keeps its height while it loads. */
export default function NextTimes(props: Props) {
  return <Suspense fallback={<Waiting ask={props.ask} />}><Row {...props} /></Suspense>;
}

const Waiting = ({ ask }: { ask?: boolean }) => <>
  <div className={styles.next} aria-busy="true"><p>Looking up the next times</p><div>{[0, 1, 2, 3].map(key => <span key={key} className={styles.wait} />)}</div></div>
  {ask && <div className={styles.ask}><span className={styles.waitAsk} /></div>}
</>;

function Row({ sources, city, title, category, first, ask }: Props) {
  const given = first ? use(first) : null;
  const { snapshot, failed } = useClassTimes(sources);
  const shown = useMemo(() => snapshot ? nextTimes(snapshot.data, sources, snapshot.now) : given, [snapshot, given, sources]);
  const source = sources.find(item => item.city === city) ?? sources[0];
  if (!source || (failed && (!given || Date.now() - given.now > KEEP))) return null;
  if (!shown) return <Waiting ask={ask && source.city !== "online"} />;
  const open = shown.cities[source.city];
  if (!open?.times.length) return null;
  const { times, evenings } = open, today = local(shown.now, eventTimeZone(source.city)).day, length = lengthLabel(times[0].minutes);
  const button = (time: NextTime, place: string, index?: number) => {
    const day = dayFromIso(time.date), date = shortDay(day, today, time.start), at = clock(time.start);
    return <BookingLink key={time.id} href={time.url} target="_self" className={styles.time} city={source.city} classNameText={time.title} classId={time.contentId}
      appointmentTypeId={time.typeId} classCategory={category} displayedPrice={time.price ?? undefined} cardPosition={index} ctaLocation={place}
      ariaLabel={`${date} ${at}, book ${title}, ${fullDay(day)}`}>
      <small>{date}</small> <span>{at}</span>
    </BookingLink>;
  };
  return <>
    <div className={styles.next}>
      <p>{evenings ? "Evenings" : "Next times"}{length && `, ${length} each`}{source.city === "online" && `, ${STUDIO_LOCATIONS.chicago.timeZoneLabel}`}</p>
      <div>{times.map((time, index) => button(time, "Class page next times", index + 1))}</div>
    </div>
    {ask && open.ask && source.city !== "online" && <Ask city={source.city} now={shown.now} id={Number(open.ask.typeId)} ms={open.ask.ms} title={title} placement="class_page" look={{ ask: styles.ask, yes: styles.yes }}>{button(open.ask, "After an invitation")}</Ask>}
  </>;
}
