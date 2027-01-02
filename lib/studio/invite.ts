import { POT_CODE } from "./clay";
import { clock, dayName, fullDay, local, type StudioCity } from "./schedule";

/**
 * An invitation is an ordinary link: /yes/79006071-29q1x4-m0eilmmjfb78ca. It
 * names a class, a time and the outline of a pot. It holds nothing about the
 * person who sent it or the one who opens it.
 */
export type Invite = { id: number; ms: number; city: StudioCity; pot?: string | null };

export function inviteHref({ id, ms, city, pot }: Invite): string {
  return `/yes/${city === "eugene" ? "e" : ""}${id}-${Math.round(ms / 60_000).toString(36)}${pot && POT_CODE.test(pot) ? `-${pot}` : ""}`;
}

export function parseInvite(value: string): Required<Invite> | null {
  const [, eugene, id, minutes, pot] = /^(e?)(\d{6,12})-([0-9a-z]{5,7})(?:-([0-9a-z]{14}))?$/.exec(value) ?? [];
  if (!id) return null;
  return { id: Number(id), ms: parseInt(minutes, 36) * 60_000, city: eugene ? "eugene" : "chicago", pot: pot && POT_CODE.test(pot) ? pot : null };
}

/** "7:30", the way people say it. Mornings keep their AM. */
const spokenClock = (minutes: number) => minutes >= 12 * 60 ? clock(minutes).replace(" PM", "") : clock(minutes);

/** "Saturday at 7:30", the way people write it to each other. */
export function spokenTime(ms: number, now: number, zone: string): string {
  const { day, minutes } = local(ms, zone), name = dayName(day, local(now, zone).day, minutes);
  return `${/^(Tonight|Today|Tomorrow)$/.test(name) ? name.toLowerCase() : name} at ${spokenClock(minutes)}`;
}
/** "Saturday, January 2 at 7:30": still true next week, for a preview that stays in the thread. */
export function writtenTime(ms: number, zone: string): string {
  const { day, minutes } = local(ms, zone);
  return `${fullDay(day)} at ${spokenClock(minutes)}`;
}

/** "Pottery" for anything in clay, otherwise the class by its short name: "Glass Fusion", "Bonsai", "Candle Making". */
export function inviteSubject(title: string, craft = ""): string {
  if (/wheel|clay|pottery|handbuilding|ceramic|\bmugs?\b|\bvases?\b/i.test(`${craft} ${title}`)) return "Pottery";
  return title.split(":")[0].replace(/^(?:VIP\s+)?Date Night\s+(?=\S)/i, "").replace(/\s+for Beginners$/i, "").replace(/\s+(?:Workshop|Class)$/i, "").trim() || "A class";
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
export function inviteText(ms: number, now: number, zone: string, pot: boolean, subject = "Pottery"): string {
  const when = spokenTime(ms, now, zone);
  return pot ? `I made us a pot. Want to make a real one? ${capital(when)}. Say yes and I'll book it.`
    : `${subject} ${/^[A-Z]/.test(when) ? "on " : ""}${when}? Say yes and I'll book it.`;
}
export const yesText = (ms: number, now: number, zone: string) => `Yes. ${capital(spokenTime(ms, now, zone))}.`;
export const otherTimeText = (ms: number, now: number, zone: string) => `How about ${spokenTime(ms, now, zone)}?`;
