"use client";

import BookingLink from "@/components/BookingLink";
import { bookingHref, bookingLabel } from "@/lib/studio/book";
import { clock, has, local, shortDay, type Start, type StudioClass } from "@/lib/studio/schedule";
import { useSchedule } from "./Schedule";
import styles from "./studio.module.css";

/** One open time. The green button is always the same promise: this opens Acuity with this class and this time chosen. */
export function TimeButton({ item, name = item.title, start, withDay, placement, position }: {
  item: StudioClass; name?: string; start: Start; withDay?: boolean; placement: string; position?: number;
}) {
  const { city, zone, now } = useSchedule();
  const { day, minutes } = local(start.ms, zone);
  return (
    <BookingLink href={bookingHref(start, city, has(item, "series"))} target="_self" className={withDay ? styles.timeTwo : styles.time}
      ariaLabel={bookingLabel(item, name, start, city)} city={city} classNameText={item.title} classId={String(start.id)}
      appointmentTypeId={String(start.id)} classCategory={item.craft} displayedPrice={item.price ?? undefined}
      cardPosition={position} ctaLocation={placement}>
      {withDay && <small>{start.label ?? shortDay(day, local(now, zone).day, minutes)}</small>}
      <span>{clock(minutes)}</span>
      {start.spots !== null && <small className={styles.left}>{start.spots} left</small>}
    </BookingLink>
  );
}
