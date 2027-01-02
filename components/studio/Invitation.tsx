"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { trackEvent } from "@/lib/analytics";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { LEADERS, openStarts, spanLabel } from "@/lib/studio/board";
import { decodePot, PAIRS, shape, textOn } from "@/lib/studio/clay";
import { otherTimeText, yesText, type Invite } from "@/lib/studio/invite";
import { menuFor } from "@/lib/studio/menu";
import { GOOGLE_REVIEWS } from "@/lib/studio/proof";
import { clock, fullDay, has, local, priceOf, shortDay, type StudioClass, type StudioSchedule } from "@/lib/studio/schedule";
import type { Bench } from "./clay/bench";
import { tiled } from "./ClassRow";
import Header from "./Header";
import { ScheduleProvider, useSchedule } from "./Schedule";
import { TimeButton } from "./Times";
import styles from "./Invitation.module.css";

export default function Invitation({ invite, schedule }: { invite: Required<Invite>; schedule: StudioSchedule }) {
  return (
    <div className={styles.page} data-design="short-arms">
      <ScheduleProvider initial={schedule}>
        <Header city={invite.city} links={menuFor(invite.city)} />
        <Card invite={invite} />
      </ScheduleProvider>
    </div>
  );
}

/** Hand a few words to the phone's own share sheet, or to the clipboard where there is none. */
async function say(text: string): Promise<"shared" | "copied" | "closed" | "manual"> {
  if (navigator.share) {
    try { await navigator.share({ text }); return "shared"; }
    catch (error) { if ((error as Error).name === "AbortError") return "closed"; }
  }
  try { await navigator.clipboard.writeText(text); return "copied"; } catch { return "manual"; }
}

/** "Can't do Saturday?" The same hour on other days, one time a day. When the time itself is gone, the rest of that day comes first. */
function otherDays<T extends { ms: number }>(starts: T[], ms: number, zone: string, sameDay: boolean): T[] {
  const asked = local(ms, zone), byDay = new Map<number, T[]>();
  for (const start of starts) { const { day } = local(start.ms, zone); if (start.ms !== ms) byDay.set(day, [...(byDay.get(day) ?? []), start]); }
  const near = (list: T[]) => [...list].sort((a, b) => Math.abs(local(a.ms, zone).minutes - asked.minutes) - Math.abs(local(b.ms, zone).minutes - asked.minutes));
  const that = sameDay ? near(byDay.get(asked.day) ?? []).slice(0, 2) : [];
  return [...that, ...[...byDay].filter(([day]) => day !== asked.day).map(([, list]) => near(list)[0])].slice(0, 6);
}

/** What it is, for somebody who has only read a text message. */
const KINDS: Record<string, string> = { "Glass & lamps": "A glass and lamp class", Candles: "A candle class", Plants: "A plant class", Painting: "A painting class", "Soap & bath": "A soap class" };
function kindOf(item: StudioClass): string {
  const two = priceOf(item).covers === "for two" ? " for two" : "";
  if (/wheel/i.test(`${item.craft} ${item.title}`)) return `Pottery${two}, ${two && has(item, "date") ? "at one wheel" : "on the wheel"}`;
  return `${KINDS[item.craft] ?? (/clay|pottery|handbuilding/i.test(`${item.craft} ${item.title}`) ? "A pottery class" : "A creative class")}${two}`;
}

/**
 * For the person who was asked. It does not open with a price or a Book button,
 * because neither is their job: somebody else is booking. Their job is one word,
 * and saying it brings the second dinosaur to the wheel.
 */
function Card({ invite }: { invite: Required<Invite> }) {
  const { classes, city, now, zone, live } = useSchedule();
  const canvas = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLDivElement>(null), bench = useRef<Bench | null>(null);
  const [said, setSaid] = useState<"" | "sent" | "copied">(""), [note, setNote] = useState(""), [drawn, setDrawn] = useState(false);
  const made = useMemo(() => decodePot(invite.pot), [invite.pot]), pair = made?.pair ?? PAIRS[0];
  const item = classes.find(entry => entry.id === invite.id || entry.starts.some(start => start.id === invite.id));
  const starts = item ? openStarts(item, now).filter(start => start.id === invite.id) : [];
  const start = starts.find(entry => entry.ms === invite.ms), others = otherDays(starts, invite.ms, zone, !start);
  const studio = STUDIO_LOCATIONS[city], { day, minutes } = local(invite.ms, zone), today = local(now, zone).day;
  const name = LEADERS[city].find(({ id }) => id === invite.id)?.short ?? item?.title;
  const over = invite.ms <= now, open = Boolean(start) && live, lost = live && !item, gone = Boolean(item) && live && !start && !over;

  useEffect(() => {
    let gone = false, observer: ResizeObserver | null = null;
    void import("./clay/bench").then(({ createBench }) => {
      if (gone || !canvas.current || !stage.current) return;
      const picture = canvas.current, host = stage.current;
      bench.current = createBench(picture, { pot: made?.pot ?? shape("logo"), pair, alone: true, hands: false, reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches });
      const fit = () => {
        const square = host.clientWidth >= 1000 ? 10 : host.clientWidth / 79, columns = Math.max(79, Math.ceil(host.clientWidth / square)) | 1, rows = Math.ceil(host.clientHeight / square);
        picture.style.width = `${columns * square}px`; picture.style.height = `${rows * square}px`;
        bench.current?.fit(columns, rows);
      };
      observer = new ResizeObserver(fit);
      observer.observe(host);
      fit(); setDrawn(true);
    });
    trackEvent("invite_open", { city, appointment_type_id: String(invite.id), with_pot: Boolean(made) });
    return () => { gone = true; observer?.disconnect(); bench.current?.destroy(); bench.current = null; };
  }, [city, invite.id, made, pair]);

  const answer = async (text: string, event: string) => {
    trackEvent(event, { city, appointment_type_id: String(invite.id), class_name: item?.title });
    const result = await say(text);
    setNote(result === "copied" ? `Copied: “${text}” Paste it into your chat.` : result === "manual" ? `Send them this: “${text}”` : "");
    return result;
  };
  // The second dinosaur sits down when the answer has left this phone, not when the share sheet opens.
  const sayYes = async () => {
    const result = await answer(yesText(invite.ms, now, zone), "invite_yes");
    if (result === "closed") return;
    setSaid(result === "shared" ? "sent" : "copied");
    bench.current?.join();
  };
  const [left, right] = lost ? ["We lost that one.", ""] : over ? ["That time has passed.", others.length ? "Pick another." : ""] : gone ? ["That time is gone.", others.length ? "Pick another." : ""]
    : said ? ["That’s two.", said === "sent" ? "See you there." : "Now tell them."] : ["They’re booking.", "Just say yes."];

  return <>
    <main id="main-content" tabIndex={-1} data-click-section="invitation">
      <div ref={stage} className={styles.stage} style={{ "--left": pair[0], "--right": pair[1], "--on-left": textOn(pair[0]), "--on-right": textOn(pair[1]) } as CSSProperties}>
        <canvas ref={canvas} width={79} height={52} hidden={!drawn} role="img" aria-label={said ? "Two dinosaurs at one pottery wheel, all four hands on the pot" : "One dinosaur at a pottery wheel with a pot. The place beside it is empty."} />
        <h1><span>{left}</span> <span>{right}</span></h1>
      </div>

      <section className={styles.what} aria-labelledby="what-title">
        <h2 id="what-title">{name ?? "A class at Color Cocktail Factory"}</h2>
        {item && <p>{kindOf(item)}</p>}
        <p><strong>{fullDay(day)}</strong><br />{start ? spanLabel(start, item!.minutes, zone) : clock(minutes)}, {studio.streetAddress}{city === "chicago" ? ", Pilsen" : `, ${studio.addressLocality}`}</p>
        {!lost && !gone && !over && <button type="button" className={styles.yes} data-click-id="say-yes" onClick={() => void sayYes()}>{said ? "Say it again" : "Text back yes"}</button>}
        {(gone || (item && over)) && <p>{others.length ? "These are still open." : "There are no new dates yet."}</p>}
        <p role="status" className={styles.note}>{note}</p>
      </section>

      {item && others.length > 0 && live && (open && !over ? (
        <section className={styles.other} aria-labelledby="other-title">
          <h3 id="other-title">Can’t do {local(invite.ms, zone).day - today < 7 ? fullDay(day).split(",")[0] : "that day"}?</h3>
          <p>Tap a time and send it back.</p>
          <div>{others.map(other => { const at = local(other.ms, zone); return <button type="button" key={other.ms} data-click-id="other-time" onClick={() => void answer(otherTimeText(other.ms, now, zone), "invite_other_time").then(result => { if (result === "shared") setNote("Sent."); })}><small>{shortDay(at.day, today, at.minutes)}</small>{clock(at.minutes)}</button>; })}</div>
        </section>
      ) : (
        <section className={styles.other} aria-label="Open times"><div>{others.map(other => <TimeButton key={other.ms} item={item} name={name} start={other} withDay placement="Invitation" />)}</div></section>
      ))}

      {item && <section className={styles.about} aria-label="What to expect">
        <div className={styles.photo} style={tiled(item.photo.tiles)}><Image src={item.photo.src} alt={item.photo.alt} width={item.photo.w} height={item.photo.h} sizes="(min-width: 1000px) 50vw, 100vw" style={{ objectPosition: item.photo.pos }} /></div>
        <div>
          <h3>What you are saying yes to</h3>
          {item.text && <p>{item.text}</p>}
          <ul>
            <li>You do not need to have done this before. An instructor shows you how.</li>
            {/clay|pottery|wheel|handbuilding/i.test(`${item.craft} ${item.title}`) && <li>Wear something you don’t mind getting a little clay on.</li>}
            {has(item, "byob") && <li>Bring your own bottle if you are 21 or over.</li>}
          </ul>
          {open && start && !over && <div className={styles.price}>
            <p>{priceOf(item).amount} {priceOf(item).covers}. They offered to book it, but you can too.</p>
            <TimeButton item={item} name={name} start={start} withDay placement="Invitation" />
          </div>}
          <p><Link href={item.href ?? (city === "eugene" ? "/eugene" : "/")} prefetch={false}>{item.href ? "More about this class" : "See every class"}</Link></p>
        </div>
      </section>}
      <section className={styles.who}>
        <p>Color Cocktail Factory is a pottery studio in {studio.label}. <a href={GOOGLE_REVIEWS[city].url} target="_blank" rel="noopener noreferrer">{GOOGLE_REVIEWS[city].rating} on Google, from {GOOGLE_REVIEWS[city].reviews} reviews.</a></p>
        {!item && <p><Link href={city === "eugene" ? "/eugene" : "/"} prefetch={false}>See what is on</Link></p>}
      </section>
    </main>
  </>;
}
