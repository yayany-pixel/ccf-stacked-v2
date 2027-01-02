"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { unpackClass, type LaterClass, type StudioCity, type StudioClass, type StudioSchedule } from "@/lib/studio/schedule";

const REFRESH = 120_000, RETRY = 15_000, GRACE = 10 * 60_000, WEEK = 7 * 86_400_000;

type Value = {
  city: StudioCity;
  zone: string;
  classes: StudioClass[];
  /** Classes beyond the days Acuity was asked about: a name, a day and a price. */
  later: LaterClass[];
  now: number;
  /** False when no confirmed schedule has come for ten minutes. Prices and times are then hidden. */
  live: boolean;
};
const Context = createContext<Value | null>(null);

export function useSchedule(): Value {
  const value = useContext(Context);
  if (!value) throw new Error("useSchedule needs a ScheduleProvider");
  return value;
}

/**
 * The page is built once and served to everybody, so its own clock can be a few
 * minutes old. The phone's clock takes over as soon as it is running, unless it
 * is plainly wrong: earlier than the page, or more than a week ahead.
 */
function clockFrom(checkedAt: number, elapsed: number): number {
  const phone = Date.now();
  return phone >= checkedAt - 300_000 && phone <= checkedAt + WEEK ? phone : checkedAt + elapsed;
}

export function ScheduleProvider({ initial, children }: { initial: StudioSchedule; children: ReactNode }) {
  const [schedule, setSchedule] = useState(initial);
  const [now, setNow] = useState(() => Date.parse(initial.checkedAt));
  const [live, setLive] = useState(initial.verified);
  const latest = useRef({ checkedAt: Date.parse(initial.checkedAt), received: 0, verified: initial.verified, answered: null as number | null });

  useEffect(() => {
    latest.current.received = performance.now();
    const tick = () => setNow(clockFrom(latest.current.checkedAt, performance.now() - latest.current.received));
    setNow(clockFrom(latest.current.checkedAt, 0));
    const timer = window.setInterval(tick, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true, failures = 0, wake: number | undefined, request: AbortController | null = null;
    const refresh = async () => {
      if (document.hidden) return;
      window.clearTimeout(wake);
      request?.abort();
      const current = request = new AbortController();
      const timeout = window.setTimeout(() => current.abort(), 20_000);
      try {
        const response = await fetch(`/api/schedule/${initial.city}`, { signal: current.signal, cache: failures ? "no-store" : "default" });
        if (!response.ok) throw new Error("unavailable");
        const next = await response.json() as StudioSchedule;
        const checkedAt = Date.parse(next.checkedAt);
        if (!active || current !== request) return;
        if (next.city !== initial.city || !Array.isArray(next.classes) || !Number.isFinite(checkedAt) || !next.verified) throw new Error("incomplete");
        failures = 0;
        // The page and this address are cached separately. Keep whichever is newer.
        if (latest.current.verified && checkedAt <= latest.current.checkedAt) { latest.current.answered = performance.now(); setLive(true); return; }
        latest.current = { checkedAt, received: performance.now(), verified: true, answered: performance.now() };
        setSchedule(next);
        setNow(clockFrom(checkedAt, 0));
        setLive(true);
      } catch {
        if (!active || current !== request) return;
        failures++;
        // Prices and times are hidden only after an answer has failed to come, never because a phone's clock runs fast
        // or a tab was away. Their age counts from the last answer, or from the page itself while there has been none.
        const { checkedAt, received, answered } = latest.current;
        const age = answered !== null ? performance.now() - answered : clockFrom(checkedAt, performance.now() - received) - checkedAt;
        if (age >= GRACE) setLive(false);
      } finally {
        window.clearTimeout(timeout);
        if (active && current === request) wake = window.setTimeout(refresh, failures ? Math.min(REFRESH, RETRY * 2 ** (failures - 1)) : REFRESH);
      }
    };
    // Let the first screen finish before asking for anything.
    wake = window.setTimeout(refresh, 1200);
    const again = () => { if (!document.hidden) void refresh(); };
    document.addEventListener("visibilitychange", again);
    window.addEventListener("online", again);
    return () => {
      active = false;
      request?.abort();
      window.clearTimeout(wake);
      document.removeEventListener("visibilitychange", again);
      window.removeEventListener("online", again);
    };
  }, [initial.city]);

  const classes = useMemo(() => schedule.classes.map(unpackClass), [schedule]);
  const value = useMemo(() => ({ city: initial.city, zone: STUDIO_LOCATIONS[initial.city].timeZone, classes, later: schedule.later ?? [], now, live }), [initial.city, classes, schedule.later, now, live]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
