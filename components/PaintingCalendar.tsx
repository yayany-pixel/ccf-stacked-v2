"use client";
import { workshopCover } from "@/lib/homepage/photos";
import Link from "next/link";
import SpringBlossomsCard from "./SpringBlossomsCard";
import { useEffect, useState } from "react";
import WorkshopCardPhoto from "@/components/WorkshopCardPhoto";

type Session = { title: string; time: string; url: string };
const zone = "America/Chicago";
const dateLabel = new Intl.DateTimeFormat("en-US", { timeZone: zone, weekday: "short", month: "short", day: "numeric" });
const timeLabel = new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit" });
const fallbackUrl = "https://colorcocktailfactory.as.me/?appointmentType%5B%5D=101137400&appointmentType%5B%5D=101142705&appointmentType%5B%5D=97020385&appointmentType%5B%5D=94935292&appointmentType%5B%5D=79374003";

function VanGoghCard() {
  return <article id="van-gogh-visits-chicago" className="my-6 scroll-mt-28 rounded-2xl border border-border bg-surface-secondary p-5 text-accent sm:p-7">
    <div className="flex items-start gap-4">
      <WorkshopCardPhoto photo={workshopCover({ title: "Van Gogh Visits Chicago" })} className="h-20 w-20 shrink-0 rounded-lg sm:h-24 sm:w-24" sizes="96px" />
      <div><p className="text-xs font-bold uppercase tracking-widest text-accent">Pilsen studio · BYOB Sip &amp; Paint</p>
      <h3 className="mt-2 font-serif text-3xl">Van Gogh Visits Chicago</h3></div>
    </div>
    <p className="mt-3">Paint the Chicago skyline under a swirling, Starry Night–inspired sky.</p>
    <Link href="/workshops/chicago/van-gogh" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-btn px-5 py-2 font-semibold">
      See Van Gogh class dates →
    </Link>
  </article>;
}

export default function PaintingCalendar() {
  const [offset, move] = useState(0);
  const [result, setResult] = useState<{month: string; rows: Session[] | null}>();
  const today = new Intl.DateTimeFormat("en-US", {timeZone: zone, year: "numeric", month: "numeric"}).formatToParts(new Date());
  const part = (key: string) => Number(today.find(p => p.type === key)?.value);
  const first = new Date(Date.UTC(part("year"), part("month") - 1 + offset, 1));
  const month = first.toISOString().slice(0, 7);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/chicago-painting?month=" + month, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error("Schedule unavailable");
        const rows: Session[] = await response.json();
        if (!controller.signal.aborted) setResult({month, rows});
      }).catch(() => { if (!controller.signal.aborted) setResult({month, rows: null}); });
    return () => controller.abort();
  }, [month]);
  return <section id="calendar" className="mt-8 scroll-mt-28 border-t border-border pt-6" aria-labelledby="painting-calendar-title">
    <h2 id="painting-calendar-title" className="font-serif text-3xl">Chicago Sip &amp; Paint calendar</h2>
    <p className="mt-2 text-sm">Choose a class to book. All times are local to Chicago.</p>
    <VanGoghCard />
    <SpringBlossomsCard />
    <div className="my-5 flex items-center justify-between gap-2">
      <button type="button" className="p-2 disabled:opacity-30" aria-label="Previous month" disabled={!offset} onClick={() => move(n => n - 1)}>←</button>
      <strong>{first.toLocaleDateString("en-US", {timeZone:"UTC", month:"long", year:"numeric"})}</strong>
      <button type="button" className="p-2" aria-label="Next month" onClick={() => move(n => n + 1)}>→</button>
    </div>
    <div aria-live="polite">
      {result?.month !== month ? <p>Loading class dates…</p> : result.rows === null ?
        <p>Live dates are temporarily unavailable. <a className="underline" href={fallbackUrl}>Check the booking calendar</a></p> :
        !result.rows.length ? <p>No sessions are available this month. Try the next month.</p> :
        <ul className="divide-y divide-border">{result.rows.map(row =>
          <li key={row.url}><a className="flex items-center gap-3 py-3" href={row.url}>
            <WorkshopCardPhoto photo={workshopCover(row)} className="h-16 w-20 shrink-0 rounded-lg" sizes="80px" />
            <span>
              <time className="block text-sm" dateTime={row.time}>{dateLabel.format(new Date(row.time))} · {timeLabel.format(new Date(row.time))}</time>
              <span className="font-semibold underline">{row.title}</span>
            </span>
          </a></li>)}</ul>}
    </div>
  </section>;
}
