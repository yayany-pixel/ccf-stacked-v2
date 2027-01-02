import {
  amountOf, clamp, CLAY, drawScene, ENOUGH, FOOT, layout, lerp, meanOf, readPot, shape, swing, TALLEST, THINNEST, WALL, wallAt, WIDEST,
  type Dye, type Pair, type Pot, type Reading, type Scene, type ShapeName,
} from "@/lib/studio/clay";

/**
 * The wheel under somebody's thumb.
 *
 * Clay keeps its volume: squeeze it and it rises, push it out and it spreads. So
 * sideways thumbs can make every shape, and up-and-down thumbs stay free to
 * scroll the page. Nothing here knows about React or about classes.
 */
export type BenchOptions = {
  pot: Pot;
  pair: Pair;
  reduced: boolean;
  /** Start with the right-hand place empty. */
  alone?: boolean;
  /** Look, but do not touch. */
  hands?: boolean;
  /** The first touch on the clay. */
  onStart?(): void;
  /** What it looks like now, on every squeeze. `settled` is true when the thumb lets go. */
  onShape?(reading: Reading, settled: boolean): void;
  onSlump?(): void;
  /** The clay has no more height to give, so the page takes the rest of the movement. */
  onSpare?(pixels: number): void;
};
export type Bench = ReturnType<typeof createBench>;

type Wall = { h: number; r: Float32Array };
const copy = (pot: Pot): Wall => ({ h: pot.h, r: Float32Array.from(pot.r) });
const HOLD = 300, OUT = 46;

export function createBench(canvas: HTMLCanvasElement, options: BenchOptions) {
  const context = canvas.getContext("2d")!, { reduced } = options;
  let W = 79, H = 52, middle = 39, top = 40;

  let pot = copy(options.pot), aim = copy(options.pot);
  /** What the dinosaurs work on until somebody else does. */
  let base = copy(options.pot);
  let riseSpeed = 0, lean = 0, leanSpeed = 0, strain = 0, strainAt = 0, fell = 0, clay = amountOf(aim);
  const wallSpeed = new Float32Array(WALL);
  let spin = 0, tick = 0, blink = 0, wag = 0, grip = false, touched = false, waiting = 0, rest = options.alone ? 1 : 0, away = options.alone ? OUT : 0, soft = 1, painted = 0;
  const hands = { y: pot.h * 0.55, aim: pot.h * 0.55 };
  const drops: { x: number; y: number; vx: number; vy: number; c: string }[] = [];
  type Slow = Dye & { time: number; wait: number };
  const dye = (colour: string): Slow => ({ old: colour, now: colour, p: 1, time: 0.42, wait: 0 });
  const skin: [Slow, Slow] = [dye(options.pair[0]), dye(options.pair[1])], glaze: [Slow, Slow] = [dye(options.pair[0]), dye(options.pair[1])];
  const hold = { on: false, mouse: false, lift: false, x: 0, y: 0, side: 0, moved: 0, stroke: 0, from: 0, back: copy(pot), fresh: false };
  let frame = 0, last = 0, seen = true, dead = false, coming = false;

  const fill = (x: number, y: number, w: number, h: number, colour: string) => { context.fillStyle = colour; context.fillRect(x, y, w, h); };
  function paint() {
    const scene: Scene = { w: W, h: H, pot, skin, glaze, hands: hands.y, grip, lean, spin, tick, blink: blink > 0, wag: wag > 0, fell: fell > 0, drops, rest, away };
    drawScene(fill, scene);
  }
  function fit(w: number, h: number) {
    W = w | 1; H = h;
    ({ middle, top } = layout(W, H));
    canvas.width = W; canvas.height = H;
    paint();
  }

  /* ---------- time ---------- */

  function step(now: number) {
    frame = 0;
    if (dead || !seen) return;
    const busy = advance(Math.min(0.05, (now - last) / 1000 || 0.016));
    // At rest the wheel turns at a dozen pictures a second, like the cartoon it is. A moving hand gets every frame.
    if (busy || now - painted >= 75) {
      painted = now; tick++;
      if (!reduced) { if (blink > 0) blink--; else if (Math.random() > 0.985) blink = 2; if (wag > 0) wag--; }
      paint();
    }
    last = now;
    if (!reduced || busy) frame = requestAnimationFrame(step);
  }

  /** Springs for the clay, in small steps so that a slow phone stays stable. */
  function advance(dt: number): boolean {
    if (!touched && !reduced && !hold.on) breathe(dt);
    let moving = hold.on || fell > 0;
    const stiff = fell > 0 ? 90 : hold.on ? 850 : 260 * soft, damp = fell > 0 ? 9 : hold.on ? 46 : 17;
    for (let pass = 0; pass < 3; pass++) {
      const t = dt / 3;
      riseSpeed += ((aim.h - pot.h) * stiff - riseSpeed * damp) * t; pot.h = clamp(pot.h + riseSpeed * t, 2.6, TALLEST + 0.49);
      for (let index = 0; index < WALL; index++) {
        wallSpeed[index] += ((aim.r[index] - pot.r[index]) * stiff - wallSpeed[index] * damp) * t;
        pot.r[index] = clamp(pot.r[index] + wallSpeed[index] * t, 1.6, WIDEST + 0.49);
      }
      leanSpeed += (-lean * 190 - leanSpeed * 7) * t; lean = clamp(lean + leanSpeed * t, -5, 5);
    }
    if (Math.abs(riseSpeed) > 0.4 || Math.abs(aim.h - pot.h) > 0.1 || Math.abs(lean) > 0.35 || Math.abs(leanSpeed) > 4) moving = true;
    for (let index = 0; index < WALL && !moving; index += 3) if (Math.abs(wallSpeed[index]) > 0.4 || Math.abs(aim.r[index] - pot.r[index]) > 0.1) moving = true;
    for (const colour of [...skin, ...glaze]) if (colour.p < 1) {
      if (colour.wait > 0) colour.wait -= dt; else colour.p = Math.min(1, colour.p + dt / colour.time);
      if (colour.p >= 1) colour.old = colour.now;
      moving = true;
    }
    const reach = clamp(hands.aim, 1, Math.max(1, pot.h - 1));
    if (Math.abs(reach - hands.y) > 0.3) moving = true;
    hands.y = lerp(hands.y, reach, 1 - 0.00002 ** dt);
    if (coming && away > 0) { away = Math.max(0, away - dt * 38); wag = 2; moving = true; }        // it walks in, tail going
    else if (coming && rest > 0) { rest = Math.max(0, rest - dt * 3); moving = true; }                // and only then reaches out
    for (let index = drops.length; index--;) {
      const drop = drops[index];
      drop.vy += 90 * dt; drop.x += drop.vx * dt; drop.y += drop.vy * dt;
      if (drop.y >= H - 1) drops.splice(index, 1);
      moving = true;
    }
    if (fell > 0) fell -= dt;
    if (!hold.on) grip = false;
    if (!reduced) spin += dt * (hold.on ? 7.5 : 4.6);
    return moving;
  }

  /** Before anyone touches it the dinosaurs are already working on it. */
  function breathe(dt: number) {
    waiting += dt;
    const beat = waiting * 1.5;
    for (let index = 0; index < WALL; index++) { const t = index / (WALL - 1); aim.r[index] = clamp(base.r[index] + Math.sin(beat - t * 2.4) * 0.7 * (0.35 + t), THINNEST, WIDEST); }
    aim.h = clamp(base.h + Math.sin(beat + 2.2), 3, TALLEST);
    hands.aim = aim.h * (0.55 + 0.3 * Math.sin(beat * 0.9));
  }
  const wake = () => { if (!frame && !dead && seen) { last = performance.now() - 16; frame = requestAnimationFrame(step); } };
  /** Without motion, every change is simply there. */
  const settle = () => { if (!reduced) return; pot = copy(aim); hands.y = clamp(hands.aim, 1, Math.max(1, pot.h - 1)); lean = leanSpeed = 0; paint(); };

  /* ---------- hands on the clay ---------- */

  /** Squares right of the middle, squares above the wheel head. */
  const cell = (x: number, y: number) => {
    const box = canvas.getBoundingClientRect();
    return { x: (x - box.left) / box.width * W - 0.5 - middle, y: top - 0.5 - ((y - box.top) / box.height * H - 0.5) };
  };
  const onClay = (at: { x: number; y: number }) => at.y > -3 && at.y < pot.h + 4 && Math.abs(at.x) < wallAt(pot.r, at.y / pot.h) + 4;

  function begin(x: number, y: number) {
    const at = cell(x, y);
    hold.fresh = !touched;
    if (!touched) { touched = true; aim = copy(pot); }
    soft = 1; hold.on = true; hold.back = copy(aim); hold.x = at.x; hold.y = at.y; hold.side = Math.abs(at.x) < 2 ? 0 : Math.sign(at.x);
    hold.moved = hold.stroke = 0; hold.lift = false; hold.from = clamp(at.y / aim.h, 0, 1);
    clay = amountOf(aim); strain = 0; hands.aim = clamp(at.y, 0, aim.h); grip = true;
    wake();
  }
  /** One thumb: sideways moves the wall it is level with, and the clay takes the height it has left. */
  function drag(x: number, y: number) {
    if (!hold.on) return;
    const at = cell(x, y), dx = at.x - hold.x, dy = at.y - hold.y;
    hold.x = at.x; hold.y = at.y; hold.moved += Math.abs(dx) + Math.abs(dy);
    if (!hold.side && Math.abs(dx) > 0.05) hold.side = Math.sign(at.x) || Math.sign(dx);
    const t = clamp(at.y / Math.max(4, aim.h), 0, 1);
    push(dx * hold.side, t);
    if (hold.lift && dy) {
      if (!hold.mouse && (dy > 0 ? aim.h >= TALLEST - 0.01 : aim.h <= 3.01)) options.onSpare?.(dy * canvas.getBoundingClientRect().height / H);
      else pull(dy, t);
    }
    leanSpeed += clamp(dx, -2, 2) * 5; hands.aim = clamp(at.y, 0, aim.h); splash(Math.abs(dx));
    judge();
  }
  /** Two fingers: pinch the pot, or open it. */
  function pinch(change: number, y: number) {
    const at = cell(0, y);
    hold.moved += Math.abs(change);
    push(change / 2, clamp(at.y / Math.max(4, aim.h), 0, 1));
    hands.aim = clamp(at.y, 0, aim.h); splash(Math.abs(change)); judge();
  }
  function push(change: number, t: number) {
    if (!change) return;
    hold.stroke += Math.abs(change); change *= 1.15 / (1 + hold.stroke / 7);          // the further one stroke goes, the more the clay resists
    const reach = 0.2 + 0.3 * Math.abs(t - 0.45) * (change > 0 ? 2 : 1.15);            // the rim opens wide, the belly gives locally
    for (let index = 0; index < WALL; index++) {
      const near = (index / (WALL - 1) - t) / reach, room = clamp(change < 0 ? (aim.r[index] - THINNEST) / 2.4 : (WIDEST - aim.r[index]) / 3, 0.06, 1);
      aim.r[index] = clamp(aim.r[index] + change * room * Math.exp(-near * near), index < 3 ? FOOT : THINNEST, WIDEST);
    }
    clay += (ENOUGH - clay) * Math.min(1, Math.abs(change) * 0.05);
    aim.h = clamp(clay / meanOf(aim.r) ** 1.2, 3, TALLEST);
  }
  function pull(change: number, t: number) {
    const was = aim.h;
    aim.h = clamp(aim.h + change * clamp(t * 1.5, 0.35, 1.1), 3, TALLEST);
    const thinner = (was / aim.h) ** 0.62;
    for (let index = 0; index < WALL; index++) aim.r[index] = clamp(aim.r[index] * thinner, index < 3 ? FOOT : THINNEST, WIDEST);
  }
  function splash(speed: number) {
    if (reduced || speed < 0.9 || drops.length > 14) return;
    const side = Math.random() < 0.5 ? -1 : 1;
    drops.push({ x: middle + side * (wallAt(pot.r, 0.2) + 2), y: top - 2 - Math.random() * 4, vx: side * (14 + Math.random() * 26), vy: -14 - Math.random() * 22, c: Math.random() < 0.5 ? CLAY.base : CLAY.dark });
  }
  /** Too thin, too tall or too top-heavy, and it goes. It wobbles first. */
  function judge() {
    let wide = 0, thin = 99;
    for (let index = 0; index < WALL; index++) { const t = index / (WALL - 1); if (t > 0.55) wide = Math.max(wide, aim.r[index]); if (t > 0.08 && t < 0.85) thin = Math.min(thin, aim.r[index]); }
    const risk = Math.max(aim.h > 12 ? (aim.h - 11) / 12 * (wide / Math.max(FOOT, aim.r[1]) - 1.75) * 1.7 : 0, aim.h > 20.5 ? (3.1 - thin) * 0.9 : 0);
    const now = performance.now(), dt = Math.min(0.05, (now - (strainAt || now)) / 1000);
    strainAt = now;
    strain = Math.max(0, strain + dt * (risk > 0 ? 0.7 + risk * 1.3 : -3));
    if (strain > 0.15 && !reduced) leanSpeed += (Math.random() - 0.5) * 90 * (0.4 + strain);
    if (strain >= 1) return slump();
    options.onShape?.(readPot(aim), false);
  }
  function slump() {
    hold.on = false; strain = 0; fell = reduced ? 0 : 1.5;
    aim = copy(shape("lump")); clay = ENOUGH; leanSpeed += (Math.random() < 0.5 ? -1 : 1) * 70;
    for (let index = 0; index < 9; index++) splash(2);
    hands.aim = 3; options.onSlump?.(); settle(); wake();
  }
  function end(keep: boolean) {
    if (!hold.on) return;
    const tapped = hold.moved < 1.2;
    hold.on = false; grip = false;
    if (!keep) { aim = hold.back; touched = !hold.fresh; }               // it was a scroll, not a squeeze: the clay forgets it
    else {
      if (tapped) { hold.stroke = 0; push(-1.5 * (hold.side ? 1 : -1), hold.from); }
      options.onShape?.(readPot(aim), true);
    }
    settle(); wake();
  }

  /* Touch. Sideways, or a still thumb for a moment, is for the clay. Anything else belongs to the page. */
  type Touching = { mine: boolean | null; x: number; y: number; at: number; clay: boolean; two: number; stirred: number; timer: number };
  let touch: Touching | null = null;
  const started = () => options.onStart?.();
  const touchStart = (event: TouchEvent) => {
    if (event.touches.length === 2 && touch?.mine !== false) {
      const [a, b] = [event.touches[0], event.touches[1]];
      if (!hold.on) begin((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
      touch = { mine: true, x: 0, y: 0, at: 0, clay: true, two: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), stirred: 0, timer: 0 };
      started();
      return;
    }
    if (event.touches.length > 1) return;
    const { clientX, clientY } = event.touches[0];
    const mine: Touching = touch = { mine: null, x: clientX, y: clientY, at: event.timeStamp, clay: onClay(cell(clientX, clientY)), two: 0, stirred: 0, timer: 0 };
    if (!mine.clay) return;
    begin(clientX, clientY);
    mine.timer = window.setTimeout(() => { if (touch === mine && mine.mine === null && !mine.stirred && hold.on) { riseSpeed -= 14; wake(); } }, HOLD);
  };
  const touchMove = (event: TouchEvent) => {
    if (!touch) return;
    if (touch.two) {
      const a = event.touches[0], b = event.touches[1];
      if (!b) return;
      if (event.cancelable) event.preventDefault();
      const apart = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      pinch((apart - touch.two) / canvas.getBoundingClientRect().width * W, (a.clientY + b.clientY) / 2);
      touch.two = apart; wake();
      return;
    }
    const { clientX, clientY } = event.touches[0], dx = Math.abs(clientX - touch.x), dy = Math.abs(clientY - touch.y);
    if (touch.mine === null) {
      const held = touch.clay && (touch.stirred || event.timeStamp) - touch.at > HOLD;
      if (held || dx > dy) {
        if (!event.cancelable) { touch.mine = false; end(false); return; }
        touch.mine = true;
        if (!hold.on) begin(touch.x, touch.y);
        hold.lift = held; started();
      } else if (dy >= 3) { touch.mine = false; end(false); return; }
      else return;
    }
    if (!touch.mine) return;
    if (event.cancelable) event.preventDefault();
    drag(clientX, clientY); wake();
  };
  const touchEnd = (event: TouchEvent) => {
    if (!touch) return;
    const was = touch;
    window.clearTimeout(was.timer);
    if (event.type === "touchcancel") { touch = null; end(false); return; }
    if (event.touches.length) return;
    touch = null;
    if (was.mine === false) return;
    if (was.mine) end(true); else if (was.clay) { started(); end(true); }
  };

  /* Mouse and pen have no page to scroll: every direction is clay. */
  const pointerDown = (event: PointerEvent) => {
    if (event.pointerType === "touch" || event.button || !onClay(cell(event.clientX, event.clientY))) return;
    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    begin(event.clientX, event.clientY);
    hold.lift = hold.mouse = true; started();
  };
  const pointerMove = (event: PointerEvent) => {
    // Browsers report small finger movements here before the first touchmove. That tells a resting thumb from a slow scroll.
    if (event.pointerType === "touch") { if (touch && touch.mine === null && !touch.stirred && Math.hypot(event.clientX - touch.x, event.clientY - touch.y) > 3.5) touch.stirred = event.timeStamp; return; }
    if (hold.on && hold.mouse) { drag(event.clientX, event.clientY); wake(); return; }
    const at = cell(event.clientX, event.clientY), over = onClay(at);
    canvas.style.cursor = over ? "ew-resize" : "";
    if (over && touched) { hands.aim = clamp(at.y, 0, pot.h); settle(); wake(); }
  };
  const pointerUp = (event: PointerEvent) => { if (event.pointerType === "touch" || !hold.mouse) return; hold.mouse = false; end(true); };

  const stop = new AbortController(), { signal } = stop;
  if (options.hands !== false) {
  canvas.addEventListener("touchstart", touchStart, { passive: true, signal });
  canvas.addEventListener("touchmove", touchMove, { passive: false, signal });
  canvas.addEventListener("touchend", touchEnd, { signal });
  canvas.addEventListener("touchcancel", touchEnd, { signal });
  canvas.addEventListener("pointerdown", pointerDown, { signal });
  canvas.addEventListener("pointermove", pointerMove, { signal });
  canvas.addEventListener("pointerup", pointerUp, { signal });
  canvas.addEventListener("pointercancel", pointerUp, { signal });
  }
  const eye = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting && !document.hidden; if (seen) wake(); });
  eye.observe(canvas);
  document.addEventListener("visibilitychange", () => { seen = !document.hidden; if (seen) wake(); }, { signal });

  paint(); wake();
  return {
    fit,
    /** The pot as it will be once the clay has settled. */
    pot: (): Pot => touched ? copy(aim) : copy(base),
    /** The dinosaurs throw this one, slowly, and go on working at it until a hand joins in. */
    become(next: Pot) { if (touched) return; base = copy(next); aim = copy(next); soft = 0.16; settle(); wake(); },
    /** Morph into a named shape. */
    shape(name: ShapeName) {
      touched = true; soft = 1; aim = copy(shape(name)); clay = amountOf(aim); hands.aim = aim.h * 0.62;
      if (!reduced) leanSpeed += 18;
      settle(); wake();
    },
    /** Arrow keys: squeeze or widen the wall the hands are on, or move the hands. */
    nudge(change: number, up: number) {
      if (!touched) { touched = true; aim = copy(pot); }
      clay = amountOf(aim); hold.stroke = 0;
      if (up) hands.aim = clamp(hands.aim + up, 0, aim.h);
      if (change) { push(change, clamp(hands.aim / aim.h, 0, 1)); judge(); }
      settle(); wake();
    },
    /** New inks for the dinosaurs. They pour into the pot from the hands that hold them. */
    pour(pair: Pair) {
      ([0, 1] as const).forEach(side => {
        if (skin[side].now === pair[side]) return;
        for (const [colour, time, wait] of [[skin[side], 0.42, 0], [glaze[side], 0.75, 0.18]] as const)
          Object.assign(colour, reduced ? { old: pair[side], now: pair[side], p: 1 } : { old: colour.p < 1 ? colour.now : colour.old, now: pair[side], p: 0, time, wait });
      });
      if (!reduced) { wag = 12; hands.aim = aim.h * 0.66; }
      if (reduced) paint();
      wake();
    },
    /** The second dinosaur takes its place at the wheel. */
    join() { coming = true; if (reduced) { away = rest = 0; paint(); } wake(); },
    destroy() { dead = true; cancelAnimationFrame(frame); eye.disconnect(); stop.abort(); },
    /** For tests. */
    look: () => ({ h: aim.h, r: Array.from(aim.r), touched, lean: swing(lean, pot.h, pot.h), fell: fell > 0 }),
  };
}
