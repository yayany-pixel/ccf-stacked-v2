"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { type ActivitySource, type ScheduleCity, activityTimes, directCalendarUrl, groupTimes, matchingActivities } from "@/lib/activitySchedule";
import type { CityParam } from "@/lib/config";
import type { HomepageData } from "@/lib/homepage/types";
import { clockLabel, fullDayLabel, studioClock } from "@/lib/homepage/calendar";
import { homepageClockTime } from "@/lib/homepage/clock";
import { priceLabel } from "@/lib/homepage/data";
import { STUDIO_LOCATIONS, eventTimeZone } from "@/lib/locations";
import BookingLink from "./BookingLink";
import ActivityMonth from "./ActivityMonth";
import s from "./ActivityCalendar.module.css";

type Props = {
  sources: ActivitySource[];
  initialDay?: string;
  preferredCity?: CityParam;
  onCityChange?: (city: CityParam) => void;
};
const labels = { chicago: "Chicago", eugene: "Eugene", online: "Online" };

function useSchedule() {
  const [snapshot, setSnapshot] = useState<{ data: HomepageData; now: number }>();
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let disposed = false;
    let controller: AbortController | undefined;
    let lastRead = 0;
    async function load() {
      if (controller || disposed) return;
      controller = new AbortController();
      const timeout = window.setTimeout(() => controller?.abort(), 20000);
      setFailed(false);
      try {
        const response = await fetch("/api/homepage", { signal: controller.signal });
        if (!response.ok) throw Error();
        const data: HomepageData = await response.json();
        if (data.catalogState !== "verified" || data.availabilityState !== "verified" || !Array.isArray(data.activities)) throw Error();
        if (disposed) return;
        lastRead = performance.now();
        const age = Number(response.headers.get("age")) || 0;
        const now = homepageClockTime(data.checkedAt, age * 1000, Date.now());
        setSnapshot({ data, now });
      } catch {
        if (!disposed) { setSnapshot(undefined); setFailed(true); }
      } finally {
        window.clearTimeout(timeout);
        controller = undefined;
      }
    }
    function check() {
      if (!document.hidden && (!lastRead || performance.now() - lastRead >= 60000)) void load();
    }
    void load();
    const timer = window.setInterval(check, 60000);
    document.addEventListener("visibilitychange", check);
    return () => {
      disposed = true;
      controller?.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [attempt]);
  return { snapshot, failed, retry: () => retry(n => n + 1) };
}

export default function ActivityCalendar(props: Props) {
  return props.sources.length ? <Schedule {...props} /> : null;
}

function Schedule({ sources, preferredCity, onCityChange, initialDay }: Props) {
  const [city, setCity] = useState<ScheduleCity>(sources[0].city);
  const [choice, choose] = useState<{ city: ScheduleCity; day: string }>();
  const source = sources.find(o => o.city === (preferredCity ?? city)) ?? sources[0];
  const { snapshot, failed, retry } = useSchedule();
  const { dates, first, soldOut, byDay, matches } = useMemo(() => ({
    ...groupTimes(snapshot ? activityTimes(snapshot.data, source, snapshot.now) : []),
    matches: snapshot ? matchingActivities(snapshot.data.activities, source) : [],
  }), [snapshot, source]);
  const day = choice?.city === source.city && byDay.has(choice.day) ? choice.day : initialDay && byDay.has(initialDay) ? initialDay : first;
  const studio = source.city === "online" ? null : STUDIO_LOCATIONS[source.city];
  const zone = studio?.timeZoneLabel ?? "Central Time";
  const direct = snapshot ? directCalendarUrl(matches) : source.fallback;
  const single = matches.length === 1 ? matches[0] : undefined;
  const offering = source.offerings?.length === 1 ? source.offerings[0] : undefined;
  const typeId = single?.appointmentTypeId ?? offering?.id;
  const title = single?.title ?? offering?.title ?? labels[source.city] + " workshops";
  const select = (day: string) => choose({ city: source.city, day });
  const other = dates.find(d => d > day && !soldOut.includes(d)) ?? first;

  if (initialDay && (!day || (dates.length === 1 && day === initialDay))) return null;
  return <section className={s.section} id="class-calendar" tabIndex={-1} aria-labelledby="class-calendar-heading">
    <div className={s.top}>
      <h2 id="class-calendar-heading">{initialDay ? "Explore other dates" : "Choose a date"}</h2>
      {sources.length > 1 && <div className={s.cities} role="group" aria-label="Choose a studio">
        {sources.map(({ city: key }) => <button key={key} type="button" aria-pressed={key === source.city} onClick={() => {
          choose(undefined);
          setCity(key);
          if (key !== "online") onCityChange?.(key);
        }}>{labels[key]}</button>)}
      </div>}
    </div>
    <div className={s.destination}>
      <p className={s.location}><MapPin size={17} aria-hidden="true" />{studio?.address ?? "Live online"} · {zone}</p>
      {direct && <BookingLink href={direct} target="_self" className={s.direct} city={source.city}
        classNameText={title} classId={single?.analyticsContentId ?? typeId?.toString() ?? source.group ?? "workshop-options"}
        appointmentTypeId={typeId?.toString()} displayedPrice={single?.currentPrice ?? undefined}
        ctaLocation="Activity calendar direct" ctaType="secondary"
        ariaLabel={"Book directly on Acuity · " + labels[source.city] + " · " + title}>
        Book directly on Acuity <ArrowUpRight size={16} aria-hidden="true" />
      </BookingLink>}
    </div>
    {snapshot && day ? <div className={s.layout}>
      <ActivityMonth dates={dates} soldOut={soldOut} selected={day} onSelect={select}
        today={studioClock(snapshot.now, eventTimeZone(source.city)).date} />
      <div className={s.agenda} aria-live="polite">
        <h3><time dateTime={day}>{fullDayLabel(day)}</time></h3>
        <p className={s.zone}>{labels[source.city]} · {zone}</p>
        <ul>
          {byDay.get(day)?.map(({ activity, id, start, ms, url, spots }) => {
            const time = clockLabel(start, true);
            const title = activity.isSeries ? activity.acuityTitle : activity.title;
            const typeId = String(activity.appointmentTypeId);
            return <li key={id}>
              <div className={s.details}>
                <time dateTime={new Date(ms).toISOString()}>{time}</time>
                <strong>{title}</strong>
                <span>{priceLabel(activity)}{spots !== null && spots > 0 && spots <= 3 ? " · " + spots + (spots === 1 ? " spot left" : " spots left") : ""}</span>
              </div>
              {spots === 0 ? <span className={s.full}>Sold out</span> :
                <BookingLink href={url} target="_self" className={s.book} city={source.city} classNameText={title}
                  classId={activity.analyticsContentId ?? typeId} appointmentTypeId={typeId}
                  displayedPrice={activity.currentPrice ?? undefined} ctaLocation="Activity calendar"
                  ariaLabel={"Book " + title + " on " + fullDayLabel(day) + " at " + time + " " + zone}>
                  {activity.isSeries ? "Book series" : "Book " + time} <ArrowUpRight size={16} aria-hidden="true" />
                </BookingLink>}
            </li>;
          })}
        </ul>
        {soldOut.includes(day) && other && !soldOut.includes(other) &&
          <button className={s.link} type="button" onClick={() => select(other)}>See openings on {fullDayLabel(other)}</button>}
      </div>
    </div> : <div role="status" className={s.message}>
      {failed ? <>We couldn’t load the live schedule. <button type="button" className={s.link} onClick={retry}>Try again</button></>
        : !snapshot ? "Checking class dates…" : "No sessions are listed here in the next " + snapshot.data.availabilityWindowDays + " days."}
      {(failed || snapshot) && !direct &&
        <a className={s.link} href={source.city === "online" ? "/events" : "/events?city=" + source.city}>Browse upcoming workshops</a>}
    </div>}
  </section>;
}
