"use client";

import { useId, useMemo, useRef, useState } from "react";
import BookingLink from "@/components/BookingLink";
import { trackCardSelect } from "@/lib/analytics";
import { appointmentBookingUrl, STUDIO_BOOKING_CALENDARS } from "@/lib/booking";
import { bookingHref, bookingLabel } from "@/lib/studio/book";
import { answers, LEADERS, type Answer } from "@/lib/studio/board";
import { clock, dayName, lengthLabel, local, priceOf } from "@/lib/studio/schedule";
import { AllTimes } from "./ClassRow";
import { useSchedule } from "./Schedule";
import { trackingFor, useCardView } from "./track";
import styles from "./studio.module.css";

/** Three finished suggestions. Nothing to choose first, one tap to Acuity. */
export default function Answers() {
  const { classes, city, now, zone, live } = useSchedule();
  const list = useMemo(() => answers(classes, city, now, zone), [classes, city, now, zone]);
  if (!live || !list.length) return (
    <ul className={styles.answers} data-click-section="answers">
      {LEADERS[city].map(({ id, short }) => <li key={id} className={styles.answer}>
        <div className={styles.what}><h2>{short}</h2><p>Current price and times are in Acuity</p></div>
        <a className={styles.book} href={appointmentBookingUrl(id, STUDIO_BOOKING_CALENDARS[city])} aria-label={`See dates for ${short}`}><b>See</b><span>dates</span></a>
      </li>)}
    </ul>
  );
  return <ul className={styles.answers} data-click-section="answers">{list.map((answer, index) => <AnswerRow key={answer.item.key} answer={answer} position={index + 1} />)}</ul>;
}

function AnswerRow({ answer: { item, name, start, also }, position }: { answer: Answer; position: number }) {
  const { city, now, zone } = useSchedule();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLLIElement>(null), panel = useId();
  const tracking = trackingFor(item, city, position, "Homepage first screen");
  useCardView(ref, tracking);
  const today = local(now, zone).day, at = local(start.ms, zone), next = also && local(also.ms, zone);
  const { amount, covers } = priceOf(item), length = lengthLabel(item.minutes);
  return (
    <li ref={ref} className={styles.answer} data-activity={item.key} data-appointment-id={item.id}>
      <div className={styles.what}>
        <h2>{name}</h2>
        <p className={styles.price}>{item.was && <del>${item.was}</del>}<strong>{amount}</strong> {covers}</p>
        <p>{dayName(at.day, today, at.minutes)}{length && `, ${length}`}{next && next.day < at.day ? <u>Or {dayName(next.day, today, next.minutes).toLowerCase()}</u> : <u>More times</u>}</p>
        <button type="button" className={styles.cover} aria-expanded={open} aria-controls={panel} data-click-id="more-times"
          aria-label={`More times for ${name}`} onClick={() => { if (!open) trackCardSelect({ ...tracking, click_target: "more_times", link_url: "" }); setOpen(!open); }} />
      </div>
      <BookingLink href={bookingHref(start, city)} target="_self" className={styles.book} city={city} classNameText={item.title} classId={String(start.id)}
        appointmentTypeId={String(start.id)} classCategory={item.craft} displayedPrice={item.price ?? undefined} cardPosition={position}
        ctaLocation="Homepage first screen" ariaLabel={bookingLabel(item, name, start, city)}>
        <b>Book</b><span>{clock(at.minutes)}</span>
      </BookingLink>
      <div id={panel} className={styles.panel} hidden={!open}>{open && <AllTimes item={item} name={name} placement="Homepage first screen" position={position} />}</div>
    </li>
  );
}
