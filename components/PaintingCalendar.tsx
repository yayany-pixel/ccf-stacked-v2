"use client";
import Image from "next/image";
import SpringBlossomsCard from "./SpringBlossomsCard";
import { useEffect, useState } from "react";
import WorkshopCardPhoto from "@/components/WorkshopCardPhoto";

type Session = { title: string; time: string; url: string; imageUrl?: string | null };
const zone = "America/Chicago";
const dateLabel = new Intl.DateTimeFormat("en-US", { timeZone: zone, weekday: "short", month: "short", day: "numeric" });
const timeLabel = new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit" });
const fallbackUrl = "https://colorcocktailfactory.as.me/?appointmentType%5B%5D=101137400&appointmentType%5B%5D=101142705&appointmentType%5B%5D=97020385&appointmentType%5B%5D=94935292&appointmentType%5B%5D=79374003";

const vanGoghRegistration = "https://colorcocktailfactory.as.me/?appointmentType=101137400";
const vanGoghDates = [
  "2027-01-19T18:30:00-06:00", "2027-02-16T18:30:00-06:00",
  "2027-03-16T18:30:00-05:00", "2027-04-20T18:30:00-05:00",
  "2027-05-18T18:30:00-05:00", "2027-06-15T18:30:00-05:00",
  "2027-07-20T18:30:00-05:00", "2027-08-17T18:30:00-05:00",
  "2027-09-21T18:30:00-05:00", "2027-10-19T18:30:00-05:00",
  "2027-11-16T18:30:00-06:00", "2027-12-21T18:30:00-06:00",
];

function VanGoghCard() {
  const upcoming = vanGoghDates.filter(time => Date.parse(time) > Date.now());
  if (!upcoming.length) return null;
  return <article id="van-gogh-visits-chicago" className="my-6 scroll-mt-28 rounded-2xl border border-border bg-surface-secondary p-5 text-accent sm:p-7">
    <div className="flex items-start gap-4">
      <Image unoptimized src="https://cdn-s.acuityscheduling.com/appointmentType-thumb-101137400.jpg" alt="The workshop painting of Chicago under a swirling night sky" width={100} height={100} className="h-20 w-20 rounded-lg object-cover sm:h-24 sm:w-24" />
      <div><p className="text-xs font-bold uppercase tracking-widest text-accent">Pilsen studio · BYOB Sip &amp; Paint</p>
      <h3 className="mt-2 font-serif text-3xl">Van Gogh Visits Chicago</h3></div>
    </div>
    <p className="mt-3">Paint the Chicago skyline under a swirling, Starry Night–inspired sky.</p>
    <p className="mt-4 font-semibold">Third Tuesdays · 6:30–8:30 p.m. · $39 per person</p>
    <p className="mt-1 text-sm">1142 W. 18th Street, Chicago</p>
    <details className="my-4">
      <summary className="cursor-pointer font-semibold">2027 dates · Next: {dateLabel.format(new Date(upcoming[0]))}</summary>
      <ul className="mt-2 flex flex-wrap gap-2">{upcoming.map(time => <li key={time}>
        <a href={vanGoghRegistration + "&datetime=" + encodeURIComponent(time)} className="inline-flex min-h-11 items-center rounded-lg border border-border bg-white px-3 font-semibold text-accent hover:underline">
          <time dateTime={time}>{dateLabel.format(new Date(time))}</time>
        </a></li>)}</ul>
    </details>
    <a href={vanGoghRegistration} className="inline-flex min-h-11 items-center rounded-full bg-surface-secondary px-5 py-2 font-semibold text-white hover:bg-surface-secondary">Register for Van Gogh Visits Chicago →</a>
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
            {row.imageUrl && <WorkshopCardPhoto photo={{ path: row.imageUrl, alt: row.title }} className="h-16 w-20 shrink-0 rounded-lg" sizes="80px" />}
            <span>
              <time className="block text-sm" dateTime={row.time}>{dateLabel.format(new Date(row.time))} · {timeLabel.format(new Date(row.time))}</time>
              <span className="font-semibold underline">{row.title}</span>
            </span>
          </a></li>)}</ul>}
    </div>
  </section>;
}
