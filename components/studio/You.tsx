"use client";

import { LEADERS, suggestFor } from "@/lib/studio/board";
import { useSchedule } from "./Schedule";
import { TimeButton } from "./Times";

/** The next beginner class, under a guest who was one three quarters of an hour earlier. */
export default function You({ titleId }: { titleId: string }) {
  const { classes, city, now, zone, live } = useSchedule();
  const beginner = classes.find(item => item.id === LEADERS[city][1].id), pick = live && beginner ? suggestFor(beginner, now, zone) : null;
  return <><h2 id={titleId}>You, 45 minutes in.</h2>{beginner && pick && <p><TimeButton item={beginner} start={pick.start} withDay placement="Homepage photograph" /></p>}</>;
}
