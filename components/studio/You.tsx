"use client";

import { LEADERS, suggestStart } from "@/lib/studio/board";
import { clock, dayName, local } from "@/lib/studio/schedule";
import { useSchedule } from "./Schedule";
import { TimeButton } from "./Times";

/** "You, tomorrow at 1:15 PM." Three quarters of an hour into the next beginner class: a real time, and the one promise we can keep. */
export default function You({ titleId }: { titleId: string }) {
  const { classes, city, now, zone, live } = useSchedule();
  const beginner = classes.find(item => item.id === LEADERS[city][1].id), pick = live && beginner ? suggestStart(beginner, now, zone) : null;
  if (!beginner || !pick) return <h2 id={titleId}>You, soon.</h2>;
  const { day, minutes } = local(pick.start.ms, zone), today = local(now, zone).day;
  return <>
    <h2 id={titleId}>You, {dayName(day, today, minutes).replace(/^(To)/, match => match.toLowerCase())} at {clock(minutes + 45).replace(" ", "\u00a0")}.</h2>
    <p><TimeButton item={beginner} start={pick.start} withDay placement="Homepage photograph" /></p>
  </>;
}
