"use client";
import SpringBlossomsCard from "./SpringBlossomsCard";
import { useEffect, useState } from "react";
import WorkshopCardPhoto from "@/components/WorkshopCardPhoto";

type Session = { title: string; time: string; url: string; imageUrl?: string | null };
const zone = "America/Chicago";
const dateLabel = new Intl.DateTimeFormat("en-US", { timeZone: zone, weekday: "short", month: "short", day: "numeric" });
const timeLabel = new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit" });
const fallbackUrl = "https://colorcocktailfactory.as.me/?appointmentType%5B%5D=101137400&appointmentType%5B%5D=101142705&appointmentType%5B%5D=97020385&appointmentType%5B%5D=94935292&appointmentType%5B%5D=79374003";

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
