"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useRef, useState } from "react";
import { trackCardSelect, trackEvent } from "@/lib/analytics";
import { openStarts, suggestFor, towardsEvening, type Row } from "@/lib/studio/board";
import { dayName, has, isoDay, lengthOf, local, priceOf, type Start, type StudioClass } from "@/lib/studio/schedule";
import Ask from "./Ask";
import { useSchedule } from "./Schedule";
import { TimeButton } from "./Times";
import { trackingFor, useCardView } from "./track";
import styles from "./studio.module.css";

/** Twelve flat squares in the photograph's own colours hold its place until it arrives. */
export function tiled(tiles?: string) {
  if (!tiles || tiles.length !== 36) return undefined;
  const rows = [0, 1, 2].map(row => {
    const [a, b, c, d] = [0, 1, 2, 3].map(column => "#" + tiles.slice((row * 4 + column) * 3, (row * 4 + column) * 3 + 3));
    return `linear-gradient(90deg,${a} 25%,${b} 0 50%,${c} 0 75%,${d} 0) 0 ${row * 50}%/100% 33.4% no-repeat`;
  });
  return { background: rows.join(",") };
}

/** On a chosen day most classes fit in two lines of times. A longer day shows its whole span, so that the evening is never the part you cannot see. */
const ON_A_DAY = 6, ON_ANY_DAY = 3;
const spread = <T,>(list: T[], count: number) => Array.from({ length: count }, (_, index) => list[Math.round(index * (list.length - 1) / (count - 1))]);

export default function ClassRow({ row: { item, starts }, day, position, placement = "Homepage class list" }: { row: Row; day: number | null; position: number; placement?: string }) {
  const { city } = useSchedule();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLLIElement>(null), panel = useId();
  const tracking = trackingFor(item, city, position, placement === "Homepage class list" ? "Homepage" : placement);
  useCardView(ref, tracking);
  const { amount, covers } = priceOf(item), length = lengthOf(item);
  const adult = has(item, "adult");
  const select = (target: string) => trackCardSelect({ ...tracking, click_target: target, link_url: item.href ?? "" });
  const visible = day === null ? (starts.length > ON_ANY_DAY ? starts.slice(0, ON_ANY_DAY - 1) : starts) : starts.length > ON_A_DAY ? spread(starts, ON_A_DAY - 1) : starts, hiddenTimes = starts.length - visible.length;
  const toggle = (event?: React.MouseEvent) => {
    if (!open) {
      // "4 more" disappears once it is pressed, so the keyboard moves on to what it opened.
      if (event && (event.currentTarget as HTMLElement).dataset.clickId === "more-times") requestAnimationFrame(() => document.getElementById(panel)?.focus({ preventScroll: true }));
      select("more_times");
      trackEvent("homepage_calendar_class_open", { city, class_name: item.title, appointment_type_id: String(item.id), class_category: item.craft, class_date: day === null ? "any" : isoDay(day) });
    }
    setOpen(!open);
  };
  const picture = <Image src={item.photo.src} alt={item.photo.alt} width={item.photo.w} height={item.photo.h} sizes="(min-width: 1000px) 190px, 112px" style={{ objectPosition: item.photo.pos }} />;

  return (
    <li ref={ref} className={styles.row} data-activity={item.key} data-appointment-id={item.id}>
      {item.href ? <Link href={item.href} prefetch={false} className={styles.photo} style={tiled(item.photo.tiles)} tabIndex={-1} data-click-id="class-cover" onClick={() => select("image")}>{picture}</Link>
        : <div className={styles.photo} style={tiled(item.photo.tiles)}>{picture}</div>}
      <div className={styles.about}>
        <h3>{item.href ? <Link href={item.href} prefetch={false} data-click-id="class-title" onClick={() => select("title")}>{item.title}</Link> : item.title}</h3>
        <div className={styles.price}>
          <p>{item.was && <del>${item.was}</del>}<strong>{amount}</strong> {covers}{length && `, ${length}`}{adult && <b>21+</b>}</p>
          {!(adult && item.href) && <button type="button" className={styles.details} aria-expanded={open} aria-controls={panel} data-click-id="class-details" aria-label={`${open ? "Close" : "Details of"} ${item.title}`} onClick={toggle}>{open ? "Close" : "Details"}</button>}
        </div>
        {item.ages && <p className={styles.ages}>{item.ages.replace(/^a/, "A")}</p>}
        {adult && item.href ? <p><Link href={item.href} prefetch={false} className={styles.plainLink} onClick={() => select("explore_class_dates")}>See this class and its dates</Link></p> : (
          <div className={styles.times}>
            {visible.map(start => <TimeButton key={start.ms} item={item} start={start} withDay={day === null || Boolean(start.label)} placement={placement} position={position} />)}
            {hiddenTimes > 0 && !open && <button type="button" className={styles.more} aria-expanded={open} aria-controls={panel} data-click-id="more-times" aria-label={`${hiddenTimes} more times for ${item.title}`} onClick={toggle}>{hiddenTimes} more</button>}
          </div>
        )}
      </div>
      <div id={panel} tabIndex={-1} className={styles.panel} hidden={!open}>{open && <AllTimes item={item} placement={placement} position={position} from={day} intro />}</div>
    </li>
  );
}

const DAYS_FIRST = 5, LOOK = { ask: styles.ask, yes: styles.yes };

/** Every open time of one class, day by day, with the two things people do before they book: read more and ask somebody. */
export function AllTimes({ item, name = item.title, placement, position, from = null, intro }: { item: StudioClass; name?: string; placement: string; position?: number; /** The day somebody has chosen. Days before it are not what they asked for. */ from?: number | null; intro?: boolean }) {
  const { city, now, zone } = useSchedule();
  const [limit, setLimit] = useState(DAYS_FIRST);
  const today = local(now, zone).day, open = openStarts(item, now).filter(start => from === null || local(start.ms, zone).day >= from);
  const days = new Map<number, Start[]>();
  for (const start of open) {
    const { day } = local(start.ms, zone), list = days.get(day);
    if (list) list.push(start); else days.set(day, [start]);
  }
  const all = [...days], ask = has(item, "adult") || has(item, "kids") || has(item, "series") ? undefined
    : from === null ? suggestFor(item, now, zone)?.start : towardsEvening(open.filter(start => local(start.ms, zone).day === (all[0]?.[0] ?? from)), zone);
  return <>
    {intro && item.text && <p className={styles.intro}>{item.text}</p>}
    <dl className={styles.days}>{all.slice(0, limit).map(([day, starts]) => <div key={day}>
      <dt>{dayName(day, today, starts[0] && local(starts[0].ms, zone).minutes)}</dt>
      <dd>{starts.map(start => <TimeButton key={start.ms} item={item} name={name} start={start} withDay={Boolean(start.label)} placement={placement} position={position} />)}</dd>
    </div>)}</dl>
    <div className={styles.panelEnd}>
      {all.length > limit && <button type="button" className={styles.plainLink} onClick={() => setLimit(limit + 10)}>More days</button>}
      {item.href && <Link href={item.href} prefetch={false} className={styles.plainLink} data-click-id="class-details">About this class</Link>}
      {ask && <Ask city={city} now={now} id={ask.id} ms={ask.ms} title={name} craft={item.craft} look={LOOK}><TimeButton item={item} name={name} start={ask} withDay placement="After an invitation" /></Ask>}
    </div>
  </>;
}
