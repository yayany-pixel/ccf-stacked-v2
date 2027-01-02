import { clock, dayName, local, type StudioCity } from "./schedule";

/**
 * An invitation is an ordinary link. It names a class, a time and the outline of
 * a pot. It holds nothing about the person who sent it or the one who opens it.
 */
export type Invite = { id: number; ms: number; city: StudioCity; pot?: string };
export const POT_CODE = /^[3-9a-o][0-5][0-9a-x]{12}$/;

export function inviteHref({ id, ms, city, pot }: Invite): string {
  const query = new URLSearchParams({ c: String(id), t: Math.round(ms / 60_000).toString(36) });
  if (pot && POT_CODE.test(pot)) query.set("p", pot);
  if (city === "eugene") query.set("in", "eugene");
  return "/yes?" + query;
}

export function parseInvite(query: Record<string, string | string[] | undefined>): { id: number | null; ms: number | null; city: StudioCity; pot: string | null } {
  const one = (name: string) => { const value = query[name]; return typeof value === "string" ? value : ""; };
  const id = /^\d{6,12}$/.test(one("c")) ? Number(one("c")) : null;
  const minutes = /^[0-9a-z]{5,7}$/.test(one("t")) ? parseInt(one("t"), 36) : NaN;
  return { id, ms: Number.isFinite(minutes) ? minutes * 60_000 : null, city: one("in") === "eugene" ? "eugene" : "chicago", pot: POT_CODE.test(one("p")) ? one("p") : null };
}

/** "Saturday at 7:30", the way people write it to each other. */
export function spokenTime(ms: number, now: number, zone: string): string {
  const { day, minutes } = local(ms, zone), today = local(now, zone).day;
  const time = clock(minutes), name = dayName(day, today, minutes);
  const short = minutes >= 12 * 60 ? time.replace(" PM", "") : time;
  return name === "Tonight" || name === "Today" || name === "Tomorrow" ? `${name.toLowerCase()} at ${short}` : `${name} at ${short}`;
}

export function inviteText(ms: number, now: number, zone: string, pot: boolean): string {
  const when = spokenTime(ms, now, zone);
  return pot ? `I made us a pot. Want to make a real one? ${when.charAt(0).toUpperCase() + when.slice(1)}. Say yes and I'll book it.`
    : `Pottery ${/^[A-Z]/.test(when) ? "on " : ""}${when}? Say yes and I'll book it.`;
}

