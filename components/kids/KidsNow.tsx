"use client";

import ClassRow from "@/components/studio/ClassRow";
import { ScheduleProvider, useSchedule } from "@/components/studio/Schedule";
import studio from "@/components/studio/studio.module.css";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { rowsOn } from "@/lib/studio/board";
import { has, type StudioSchedule } from "@/lib/studio/schedule";

/** Children's classes that Acuity is selling today, in the same rows as the homepage. Nothing on sale, nothing shown. */
export default function KidsNow({ schedule }: { schedule: StudioSchedule }) {
  return <ScheduleProvider initial={schedule}><List /></ScheduleProvider>;
}

function List() {
  const { classes, city, now, zone, live } = useSchedule();
  const rows = rowsOn(null, classes.filter(item => has(item, "kids")), now, zone);
  if (!live || !rows.length) return null;
  const title = `kids-now-${city}`;
  return (
    <section id="book-now" className={studio.studio} aria-labelledby={title} data-click-section="kids-now">
      <div className={studio.boardHead}><h2 id={title}>Open now in {STUDIO_LOCATIONS[city].label}</h2></div>
      <ul className={studio.rows}>{rows.map((row, index) => <ClassRow key={row.item.key} row={row} day={null} position={index + 1} placement="Kids page" />)}</ul>
    </section>
  );
}
