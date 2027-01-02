"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import { trackEvent } from "@/lib/analytics";
import { LEADERS, openStarts, suggestFor } from "@/lib/studio/board";
import { encodePot, inkName, mixSentence, otherInk, PAIRS, potFromReading, readPot, shape, textOn, wallAt, type Pair, type Pot, type Reading, type ShapeName } from "@/lib/studio/clay";
import { has, type StudioClass } from "@/lib/studio/schedule";
import type { Bench } from "./clay/bench";
import Ask from "./Ask";
import ClassRow from "./ClassRow";
import { Logo } from "./Logo";
import { useSchedule } from "./Schedule";
import { TimeButton } from "./Times";
import styles from "./studio.module.css";

const NAMES: Record<Reading, [soFar: string, done: string]> = {
  lump: ["a lump", "Still a lump. Keep going."], bowl: ["a bowl", "That’s a bowl."], matcha: ["a matcha bowl", "That’s a matcha bowl."], cup: ["a cup", "That’s a cup."],
  mug: ["a mug", "That’s a mug."], vase: ["a vase", "That’s a vase."], bottle: ["a bottle", "That’s a bottle. Nearly."], plate: ["a plate", "That’s a plate."],
  jar: ["a jar", "That’s a jar."], cauldron: ["a cauldron", "That’s a cauldron."], wild: ["a mystery", "We have no name for that."],
};
/** The real classes where each shape gets made. The first one with an open time is offered, and the beginner wheel if none has. */
const MADE_IN: Record<Reading, RegExp[]> = {
  bowl: [/mug.*bowl/i, /matcha bowl/i], matcha: [/matcha bowl/i, /mug.*bowl/i], cup: [/cup creations/i, /mug.*bowl/i], mug: [/mugs/i, /mug.*bowl/i],
  vase: [/vase making on the wheel|beginners - vase/i, /vase/i], bottle: [/vase making on the wheel|beginners - vase/i, /vase/i],
  plate: [/plate set/i, /charcuterie/i], jar: [/make a jar/i, /planter/i, /cauldron/i], cauldron: [/cauldron/i, /planter/i], wild: [], lump: [],
};
const SHAPES: [ShapeName, string][] = [["bowl", "Bowl"], ["cup", "Cup"], ["vase", "Vase"], ["plate", "Plate"], ["jar", "Jar"]];

/** The real profile, in whole squares, a little smaller. */
function silhouette(name: ShapeName): string {
  const pot = shape(name), rows = Math.max(3, Math.round(pot.h * 0.72));
  return Array.from({ length: rows }, (_, y) => { const half = Math.round(wallAt(pot.r, y / (rows - 1)) * 0.72); return `M${11 - half} ${16 - y}h${2 * half + 1}v1h${-(2 * half + 1)}z`; }).join("");
}

const BINS = 32;
/**
 * How long the visitor looked at each part of the page above this section. It
 * is a list of 32 numbers that never leaves the phone.
 */
function useReading(section: RefObject<HTMLElement>) {
  const spent = useRef(new Float32Array(BINS));
  const [enough, setEnough] = useState(false);
  useEffect(() => {
    let last = performance.now(), told = false;
    const look = () => {
      const now = performance.now(), passed = Math.min(600, now - last);
      last = now;
      if (document.hidden || !section.current) return;
      const end = section.current.getBoundingClientRect().top + window.scrollY, middle = window.scrollY + window.innerHeight * 0.45;
      if (middle >= end) return;
      spent.current[Math.min(BINS - 1, Math.floor(middle / end * BINS))] += passed;
      if (!told && potFromReading(spent.current)) { told = true; setEnough(true); }
    };
    const timer = window.setInterval(look, 300);
    return () => window.clearInterval(timer);
  }, [section]);
  return { spent, enough };
}

/**
 * The surprise. By the time people get here they have already thrown a pot: the
 * page turned their scrolling into one. Their thumb finishes it, the shape names
 * the class where it gets made, and the pot can carry an invitation.
 */
export default function ClaySection() {
  const { classes, city, now, zone, live } = useSchedule();
  const section = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), bench = useRef<Bench | null>(null);
  const { spent, enough: theirs } = useReading(section);
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [words, setWords] = useState("So far it is a cup.");
  const [made, setMade] = useState<Reading>("cup");
  const [chosen, setChosen] = useState<ShapeName | null>(null);
  const [pair, setPair] = useState<Pair>(PAIRS[0]);
  const [pot, setPot] = useState<Pot>(() => shape("logo"));

  useEffect(() => {
    const host = section.current, picture = canvas.current;
    if (!host || !picture) return;
    let gone = false, loading = false, observer: ResizeObserver | null = null;
    const fit = () => {
      if (!stage.current) return;
      const square = parseFloat(getComputedStyle(stage.current).getPropertyValue("--square-px")) || stage.current.clientWidth / 79;
      const columns = Math.max(79, Math.ceil(stage.current.clientWidth / square)) | 1, rows = Math.ceil(stage.current.clientHeight / square);
      picture.style.width = `${columns * square}px`; picture.style.height = `${rows * square}px`;
      bench.current?.fit(columns, rows);
    };
    const load = async () => {
      if (loading) return;
      loading = true;
      const { createBench } = await import("./clay/bench");
      if (gone) return;
      bench.current = createBench(picture, {
        pot: shape("lump"), pair: PAIRS[0], reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        onStart: () => setStarted(was => { if (!was) trackEvent("clay_start", { city }); return true; }),
        onShape: (reading, settled) => {
          setWords(NAMES[reading][1]); setMade(reading); setChosen(null);
          if (settled) { setPot(bench.current!.pot()); trackEvent("clay_shape", { city, shape: reading }); }
        },
        onSlump: () => { setWords("It fell over. It does that."); setMade("lump"); setChosen(null); setPot(shape("lump")); },
        onSpare: pixels => window.scrollBy({ top: pixels, behavior: "instant" }),
      });
      observer = new ResizeObserver(fit);
      observer.observe(stage.current!);
      fit(); setReady(true);
      if (inView) begin();
    };
    let inView = false, begun = false;
    const begin = () => {
      if (begun || !bench.current) return;
      begun = true;
      const own = potFromReading(spent.current), next = own ?? shape("logo"), reading = readPot(next);
      bench.current.become(next); setPot(next); setMade(reading); setWords(`So far it is ${NAMES[reading][0]}.`);
      if (own) trackEvent("clay_seen", { city, shape: reading });
    };
    const near = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { near.disconnect(); void load(); } }, { rootMargin: "900px 0px" });
    const arrived = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { inView = true; arrived.disconnect(); begin(); } }, { rootMargin: "0px 0px -22% 0px" });
    near.observe(host); arrived.observe(stage.current!);
    return () => { gone = true; near.disconnect(); arrived.disconnect(); observer?.disconnect(); bench.current?.destroy(); bench.current = null; };
  }, [city, spent]);

  const beginner = classes.find(item => item.id === LEADERS[city][1].id), together = classes.find(item => item.id === LEADERS[city][0].id);
  const offer = useMemo(() => {
    const open = (item: StudioClass) => openStarts(item, now).length > 0 && !(["pair", "kids", "adult", "series", "date"] as const).some(flag => has(item, flag));
    for (const name of MADE_IN[made]) { const found = classes.find(item => name.test(item.title) && open(item)); if (found) return found; }
    return beginner && open(beginner) ? beginner : null;
  }, [classes, made, now, beginner]);
  const night = together ? suggestFor(together, now, zone) : null;

  const choose = (name: ShapeName) => {
    bench.current?.shape(name);
    const reading = readPot(shape(name));
    setStarted(true); setChosen(name); setMade(reading); setWords(NAMES[reading][1]); setPot(shape(name));
    trackEvent("clay_shape", { city, shape: reading });
  };
  const pour = (side: 0 | 1) => {
    const next = otherInk(pair, side);
    setPair(next); setStarted(true); setWords(mixSentence(next)); bench.current?.pour(next);
  };

  return (
    <section id="clay" ref={section} className={styles.clay} aria-labelledby="clay-title" data-click-section="clay"
      style={{ "--left": pair[0], "--right": pair[1], "--on-left": textOn(pair[0]), "--on-right": textOn(pair[1]) } as CSSProperties}>
      <div ref={stage} className={styles.stage}>
        <h2 id="clay-title">{theirs ? "You started this one." : "These two started one."}</h2>
        <p className={styles.voice} role="status">{words}</p>
        {!ready && <Logo square={4} className={styles.stageLogo} />}
        <canvas ref={canvas} width={79} height={52} hidden={!ready} role="img" aria-label="Clay turning on a wheel between two dinosaurs. Squeeze it with a finger or the mouse, or use the shape buttons." />
        {ready && ([0, 1] as const).map(side => <button key={side} type="button" className={styles.dino} data-side={side} data-click-id="glaze" onClick={() => pour(side)}
          aria-label={`${side ? "Right" : "Left"} dinosaur, ${inkName(pair[side])}. Change its color.`} />)}
        {ready && !started && <p className={styles.tag} aria-hidden="true">Squeeze it</p>}
      </div>
      <div className={styles.shapes} role="group" aria-label="Pick a shape">
        {SHAPES.map(([name, label]) => <button key={name} type="button" aria-pressed={chosen === name} data-click-id={`shape-${name}`} onClick={() => choose(name)}>
          <svg viewBox="0 0 23 17" width="46" height="34" shapeRendering="crispEdges" aria-hidden="true"><path fill="currentColor" d={silhouette(name)} /></svg>{label}</button>)}
      </div>
      <div className={styles.made}>
        <p>{started ? "Tap a dinosaur to change the glaze. Two colors always make a third." : theirs ? "Your scrolling spun the wheel. Your thumb does the rest." : "Lend them a thumb. Squeeze the clay, or pick a shape."}</p>
        {live && offer && <>
          <h3>Make one for real</h3>
          <ul className={styles.rows}><ClassRow key={offer.key} row={{ item: offer, starts: openStarts(offer, now) }} day={null} position={1} placement="Homepage clay" /></ul>
        </>}
        {live && together && night && <>
          <h3>Or two, on one wheel</h3>
          <ul className={styles.rows}><ClassRow row={{ item: together, starts: openStarts(together, now) }} day={null} position={2} placement="Homepage clay" /></ul>
          <Ask city={city} now={now} id={night.start.id} ms={night.start.ms} title={LEADERS[city][0].short} pot={encodePot(pot, pair)} look={{ ask: styles.ask, yes: styles.yes }}><TimeButton item={together} name={LEADERS[city][0].short} start={night.start} withDay placement="After an invitation" /></Ask>
        </>}
      </div>
    </section>
  );
}
