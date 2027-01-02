"use client";

import { useCallback, useEffect, useState } from "react";
import { timesKey, type ActivitySource } from "@/lib/activitySchedule";
import { homepageClockTime } from "@/lib/homepage/clock";
import type { HomepageData } from "@/lib/homepage/types";

export type Snapshot = { data: HomepageData; now: number };
type Entry = { at: number; result: Promise<Snapshot> };
const FRESH = 60_000, shared = new Map<string, Entry>();

/** Everything on one page that shows the same classes shares one request. */
function load(key: string, again: boolean): Promise<Snapshot> {
  const known = shared.get(key);
  if (known && !again && performance.now() - known.at < FRESH) return known.result;
  const result = (async () => {
    const response = await fetch(`/api/times/${key}`, { signal: AbortSignal.timeout?.(20_000) });
    if (!response.ok) throw new Error("unavailable");
    const data = await response.json() as HomepageData;
    if (data.catalogState !== "verified" || data.availabilityState !== "verified" || !Array.isArray(data.activities)) throw new Error("incomplete");
    return { data, now: homepageClockTime(data.checkedAt, (Number(response.headers.get("age")) || 0) * 1000, Date.now()) };
  })();
  shared.set(key, { at: performance.now(), result });
  result.catch(() => { if (shared.get(key)?.result === result) shared.delete(key); });
  return result;
}

/** Live times for the classes a page is about, refreshed every minute while somebody is looking. */
export function useClassTimes(sources: ActivitySource[]) {
  const key = timesKey(sources);
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!key) return;
    let active = true;
    const read = (again: boolean) => load(key, again)
      .then(next => { if (active) { setSnapshot(next); setFailed(false); } })
      .catch(() => { if (active) { setSnapshot(undefined); setFailed(true); } });
    setFailed(false);
    void read(attempt > 0);
    const check = () => { if (!document.hidden) void read(false); };
    const timer = window.setInterval(check, FRESH + 1000);
    document.addEventListener("visibilitychange", check);
    return () => { active = false; window.clearInterval(timer); document.removeEventListener("visibilitychange", check); };
  }, [key, attempt]);
  return { snapshot, failed, retry: useCallback(() => setAttempt(count => count + 1), []) };
}
