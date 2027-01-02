/**
 * The pot between the two dinosaurs.
 *
 * Everything here is arithmetic and flat rectangles, so the same drawing runs on
 * a canvas under somebody's thumb and in a PNG on the server, for the picture
 * that arrives in a text message.
 */

/* ---------- colour: two make a third ---------- */

export const YELLOW = "#ffc629", BLUE = "#2f6be6", PINK = "#f0468a", DARK = "#15141a", LIGHT = "#ffffff";

export const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rgb = (hex: string) => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16));
const toHex = (parts: number[]) => "#" + parts.map(part => Math.round(clamp(part, 0, 255)).toString(16).padStart(2, "0")).join("");
const mixes = new Map<string, string>();
function cached(key: string, make: () => string): string {
  let value = mixes.get(key);
  if (value === undefined) { if (mixes.size > 400) mixes.clear(); mixes.set(key, value = make()); }
  return value;
}
export const blend = (a: string, b: string, t: number) => cached(`${a}${b}${t}`, () => { const to = rgb(b); return toHex(rgb(a).map((part, index) => lerp(part, to[index], t))); });
/** Two transparent inks laid over each other. Yellow and blue make the studio's green, and that is how the green was chosen. */
export const multiply = (a: string, b: string) => cached(`${a}*${b}`, () => { const other = rgb(b); return toHex(rgb(a).map((part, index) => part * other[index] / 255)); });

const light = (hex: string) => { const [r, g, b] = rgb(hex).map(part => { part /= 255; return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
/** Ink or white, whichever reads better on this ground. */
export const textOn = (ground: string) => cached(`on${ground}`, () => (light(ground) + 0.05) / (light(DARK) + 0.05) >= 1.05 / (light(ground) + 0.05) ? DARK : LIGHT);

/** Each dinosaur holds one of three inks and never the other one's. The position in this list is the colour part of a pot code. */
export const PAIRS = [[YELLOW, BLUE], [PINK, BLUE], [YELLOW, PINK], [BLUE, YELLOW], [BLUE, PINK], [PINK, YELLOW]] as const;
export type Pair = readonly [string, string];
/** Swap one dinosaur's ink for the third one. */
export function otherInk(pair: Pair, side: 0 | 1): Pair {
  const third = [YELLOW, BLUE, PINK].find(ink => !pair.includes(ink))!;
  return PAIRS.find(next => next[side] === third && next[1 - side] === pair[1 - side])!;
}
const INK_NAMES: Record<string, string> = { [YELLOW]: "yellow", [BLUE]: "blue", [PINK]: "pink" };
const MIX_NAMES: Record<string, string> = { [multiply(YELLOW, BLUE)]: "green", [multiply(PINK, BLUE)]: "indigo", [multiply(YELLOW, PINK)]: "tomato" };
/** "Pink and blue make indigo." */
export const mixSentence = ([a, b]: Pair) => { const first = INK_NAMES[a]; return `${first.charAt(0).toUpperCase() + first.slice(1)} and ${INK_NAMES[b]} make ${MIX_NAMES[multiply(a, b)]}.`; };
export const inkName = (ink: string) => INK_NAMES[ink];

/* ---------- the clay ---------- */

/** A wall is 32 radii from foot to rim, in squares of the logo. */
export const WALL = 32, TALLEST = 23, WIDEST = 15, THINNEST = 2.4, FOOT = 3.4;
export type Pot = { h: number; r: ArrayLike<number> };

const PROFILES: Record<string, { h: number; r: (t: number) => number }> = {
  logo: { h: 13, r: t => t < 0.42 ? 6.6 - 1.6 * (t / 0.42) : lerp(5, 7.2, (t - 0.42) / 0.58) },
  bowl: { h: 9, r: t => 4.8 + 9 * t ** 0.62 },
  cup: { h: 14, r: t => 6.4 + 0.9 * t },
  vase: { h: 22, r: t => t < 0.62 ? 5.4 + 5.2 * Math.sin(Math.PI * (t / 0.62) * 0.82) : lerp(8.2, 4.4, Math.min(1, (t - 0.62) / 0.22)) + Math.max(0, t - 0.86) * 16 },
  plate: { h: 4, r: t => 7.4 + 7.4 * t ** 0.5 },
  jar: { h: 14, r: t => 6 + 6.4 * Math.sin(Math.PI * (0.13 + t * 0.72)) },
  lump: { h: 7, r: t => 9.2 - 4.6 * t * t },
};
export type ShapeName = "logo" | "bowl" | "cup" | "vase" | "plate" | "jar" | "lump";
export const shape = (name: ShapeName): Pot => ({ h: PROFILES[name].h, r: Array.from({ length: WALL }, (_, index) => clamp(PROFILES[name].r(index / (WALL - 1)), THINNEST, WIDEST)) });

export const wallAt = (r: ArrayLike<number>, t: number) => {
  const at = clamp(t, 0, 1) * (r.length - 1), index = Math.floor(at);
  return index >= r.length - 1 ? r[r.length - 1] : lerp(r[index], r[index + 1], at - index);
};
export const meanOf = (r: ArrayLike<number>) => { let sum = 0; for (let index = 0; index < r.length; index++) sum += r[index]; return sum / r.length; };
/** How much clay there is. A squeeze keeps it: push the wall in and the pot rises. */
export const amountOf = (pot: Pot) => pot.h * meanOf(pot.r) ** 1.2;
export const ENOUGH = 142;

export type Reading = "lump" | "bowl" | "matcha" | "cup" | "mug" | "vase" | "bottle" | "plate" | "jar" | "cauldron" | "wild";

/** What did they make? Follow the wall from foot to rim: where it goes out, where it comes in, how tall it stands. */
export function readPot({ h, r }: Pot): Reading {
  const n = r.length;
  let belly = 0, way = "", walk = "", last = r[0], widest = 0;
  for (let index = 0; index < n; index++) if (r[index] > belly) { belly = r[index]; widest = index; }
  for (let index = 0; index < n; index++) {           // "oio" is out, in, out. A letter is a change of at least 1.4 squares.
    const value = r[index], change = value - last;
    if (change > 1.4 && way !== "o") { walk += way = "o"; last = value; }
    else if (change < -1.4 && way !== "i") { walk += way = "i"; last = value; }
    else if (way === "o" ? change > 0 : way === "i" ? change < 0 : false) last = value;
  }
  const foot = (r[0] + r[1] + r[2]) / 3, rim = (r[n - 1] + r[n - 2] + r[n - 3]) / 3, wide = 2 * belly / h;
  let neck = 99;
  for (let index = widest; index < n; index++) neck = Math.min(neck, r[index]);
  if (h <= 5.6 || wide >= 3.7) return belly >= 9.5 ? "plate" : "lump";
  if (walk.length > 3 || walk === "ioi") return "wild";
  if (walk === "") return h >= 18 ? "vase" : h >= 7.5 ? "cup" : "lump";
  if (walk === "o") return wide >= 1.25 ? (h >= 9.6 && belly <= 11.8 ? "matcha" : "bowl") : h >= 17 ? "vase" : "cup";
  if (walk === "i") return h < 9 ? "lump" : h >= 13 ? (rim <= foot * 0.45 ? "bottle" : "vase") : "jar";
  if (walk === "io") return h >= 15.5 ? "vase" : rim >= foot * 1.3 && wide >= 1.3 ? "bowl" : "cup";
  if (h >= 11.5 && (wide <= 1.55 ? neck <= belly * 0.7 : wide <= 1.95 && neck <= belly * 0.5)) return neck <= belly * 0.3 ? "bottle" : "vase";
  if (walk === "oi" && belly <= 9.6 && h >= 10 && rim >= belly * 0.64) return h >= 18 ? "vase" : "mug";
  return walk === "oio" ? "cauldron" : "jar";
}

/* ---------- a pot as fourteen letters in a link ---------- */

const ABC = "0123456789abcdefghijklmnopqrstuvwxyz", POINTS = 12, GRAIN = 2.6;
/** Height, colours, then twelve radii. Nothing about the person who made it. */
export const POT_CODE = /^[3-9a-n][0-5][0-9a-x]{12}$/;
export function encodePot(pot: Pot, pair: Pair = PAIRS[0]): string {
  const colour = Math.max(0, PAIRS.findIndex(known => known[0] === pair[0] && known[1] === pair[1]));
  return ABC[clamp(Math.round(pot.h), 3, TALLEST)] + colour
    + Array.from({ length: POINTS }, (_, index) => ABC[clamp(Math.round((wallAt(pot.r, index / (POINTS - 1)) - 2) * GRAIN), 0, 33)]).join("");
}
export function decodePot(code: string | null | undefined): { pot: Pot; pair: Pair } | null {
  if (!code || !POT_CODE.test(code)) return null;
  const points = [...code.slice(2)].map(letter => 2 + ABC.indexOf(letter) / GRAIN);
  return {
    pair: PAIRS[Number(code[1])],
    pot: { h: ABC.indexOf(code[0]), r: Array.from({ length: WALL }, (_, index) => clamp(wallAt(points, index / (WALL - 1)), THINNEST, WIDEST)) },
  };
}

/**
 * The visitor's own scrolling, thrown as a pot. The top of the page is the rim,
 * the end of it is the foot, and the wall is widest where they stopped longest.
 * Returns null when there was too little reading to call it theirs.
 */
export function potFromReading(spent: ArrayLike<number>): Pot | null {
  const n = spent.length;
  let total = 0, places = 0;
  for (let index = 0; index < n; index++) { total += spent[index]; if (spent[index] > 120) places++; }
  if (total < 3000 || places < 4) return null;
  const smooth = Array.from({ length: n }, (_, index) => {
    let sum = 0, weight = 0;
    for (let other = 0; other < n; other++) { const near = Math.exp(-(((other - index) / (n * 0.14)) ** 2)); sum += spent[other] * near; weight += near; }
    return sum / weight;
  });
  const most = Math.max(...smooth);
  const r = Array.from({ length: WALL }, (_, index) => 4 + 7 * (wallAt(smooth, 1 - index / (WALL - 1)) / most) ** 0.8);
  // A foot wide enough to stand on, or it would fall over at the first touch.
  const foot = Math.max(...r.slice(WALL / 2)) / 1.7;
  for (let index = 0; index < 7; index++) r[index] = Math.max(r[index], foot - index * 0.12);
  return { h: clamp(ENOUGH / meanOf(r) ** 1.2, 8, 20), r };
}

/* ---------- the drawing ---------- */

export type Fill = (x: number, y: number, w: number, h: number, colour: string) => void;
/** A colour on its way to another. The new one rises through the old like a drink being poured. */
export type Dye = { old: string; now: string; p: number };
export type Scene = {
  w: number; h: number;
  pot: Pot;
  skin: readonly [Dye, Dye];
  glaze: readonly [Dye, Dye];
  /** Height of the hands above the wheel head. */
  hands: number;
  grip?: boolean;
  lean?: number; spin?: number; tick?: number;
  blink?: boolean; wag?: boolean;
  /** The pot has just fallen over. Both jaws drop. */
  fell?: boolean;
  drops?: readonly { x: number; y: number; c: string }[];
  /** 0 to 1: the right dinosaur lets go of the pot. */
  rest?: number;
  /** How many squares it stands to the right of its place. 46 is out of the picture. */
  away?: number;
  /** A drink in its resting hand, and whether it is drinking. */
  drink?: boolean; sip?: boolean;
};
export const still = (colour: string): Dye => ({ old: colour, now: colour, p: 1 });

const SPRITE = [
  "..............######", "............##......##", "...........#..........###", "...........#.............###",
  "..........#.................#", "..........#.................#", "..........#.................#", "..........#..............#..#",
  "..........#.....##..........#", "..........#.......##.......##", "..........#.........#######", "..........#",
  ".........#", ".........#.......#", ".........#", "........#", "........#", "##......#", "#.#....#", "#..##..#",
  "#....###...........#", "#..................#", "#..................#", ".#...........#.....#", ".#............#....#", "..#............#...#",
  "...#...........#...#", "....#...#......#...#", ".....##.#......#..#", ".......##......###", ".........#.....#.#", ".........#....#..#",
  ".........#....##.#", ".........#......#####", ".........#....#..#..#", ".........############",
];
const SPRITE_W = 30, SPRITE_H = 36;
/** Sprite column 0 stands this far from the middle of the wheel. */
const REACH = 38;
/** Short arms: the hands never pass the chin. */
export const ARMS = 10;
const EYE = 4;
const JAW: [number, number][] = [[25, 11], [26, 11], ...Array.from({ length: 8 }, (_, index): [number, number] => [17 + index, 12])];

function line(x0: number, y0: number, x1: number, y1: number, put: (x: number, y: number) => void) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  for (let error = dx + dy; ;) {
    put(x0, y0);
    if (x0 === x1 && y0 === y1) return;
    const twice = 2 * error;
    if (twice >= dy) { error += dy; x0 += sx; }
    if (twice <= dx) { error += dx; y0 += sy; }
  }
}

type BodyRun = { x: number; y: number; w: number; ink: boolean };
/** Two frames of one body, as horizontal runs: standing, and with the tail lifted a square. */
const BODY: BodyRun[][] = [0, 1].map(frame => {
  const ink = new Uint8Array(SPRITE_W * SPRITE_H), set = (x: number, y: number) => { ink[y * SPRITE_W + x] = 1; };
  SPRITE.forEach((row, y) => [...row].forEach((cell, x) => { if (cell === "#") set(x, frame && x <= 4 && y >= 16 && y <= 28 ? y - 1 : y); }));
  if (frame) { set(4, 19); set(5, 27); }
  JAW.forEach(([x, y]) => set(x, y));
  const wall = ink.slice();
  line(17, 13, 19, 21, (x, y) => { wall[y * SPRITE_W + x] = 1; });   // closes the sleeve, so that the flood below stays outside
  const outside = new Uint8Array(SPRITE_W * SPRITE_H), queue = [[0, 0], [SPRITE_W - 1, 0], [0, SPRITE_H - 1], [SPRITE_W - 1, SPRITE_H - 1]];
  while (queue.length) {
    const [x, y] = queue.pop()!;
    if (x < 0 || y < 0 || x >= SPRITE_W || y >= SPRITE_H || outside[y * SPRITE_W + x] || wall[y * SPRITE_W + x]) continue;
    outside[y * SPRITE_W + x] = 1;
    queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  const runs: BodyRun[] = [];
  for (let y = 0; y < SPRITE_H; y++) for (let x = 0; x < SPRITE_W;) {
    const at = y * SPRITE_W + x, kind = ink[at] ? 2 : outside[at] ? 0 : 1;
    let w = 1;
    while (x + w < SPRITE_W && (ink[at + w] ? 2 : outside[at + w] ? 0 : 1) === kind) w++;
    if (kind) runs.push({ x, y, w, ink: kind === 2 });
    x += w;
  }
  return runs;
});

const noise = (n: number) => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
type Tones = { light: string; base: string; dark: string; deep: string };
export const CLAY: Tones = { light: "#e9cfb6", base: "#c99f7d", dark: "#956a4b", deep: "#5e3f2c" };
/** Wet glaze in four tones of one colour. */
const glazeTones = (colour: string): Tones => ({ light: blend(colour, LIGHT, 0.5), base: colour, dark: blend(colour, DARK, 0.34), deep: blend(colour, DARK, 0.6) });

/** Where things stand on a field of this size. The wheel head is `top`, the dinosaurs are 36 squares tall. */
export function layout(w: number, h: number) {
  const floor = h - 1;
  return { middle: (w - 1) / 2, floor, top: floor - 11, head: floor - SPRITE_H + 1 };
}
export const swing = (lean: number, height: number, row: number) => Math.round(lean * (row / Math.max(8, height)) ** 1.6);

export function drawScene(fill: Fill, scene: Scene) {
  const { w: W, h: H, pot, skin, glaze } = scene;
  const { lean = 0, spin = 0, tick = 0, rest = 0, away = 0 } = scene;
  const { middle: CX, floor, top: TOP, head: HEAD } = layout(W, H);
  const run = (x: number, y: number, w: number, colour: string, h = 1) => { if (w > 0 && h > 0) fill(x, y, w, h, colour); };
  const dot = (x: number, y: number, colour: string) => fill(x, y, 1, 1, colour);

  /* Counterchange: each dinosaur stands in the other one's colour. */
  for (const [dye, x, w] of [[skin[1], 0, CX], [skin[0], CX, W - CX]] as const) {
    run(x, 0, w, dye.p >= 1 ? dye.now : dye.old, H);
    if (dye.p > 0 && dye.p < 1) for (let column = x; column < x + w; column++) {
      const y = Math.max(0, Math.round(H - dye.p * (H + 4) + Math.sin(column * 0.55 + tick * 0.9) * 1.6));
      run(column, y, 1, dye.now, H - y);
    }
  }

  /* The wheel, with slip thrown across its head. */
  const plate = 16;
  run(CX - plate + 2, TOP, 2 * plate - 3, DARK);
  for (const [down, half] of [[1, plate], [2, plate], [3, plate - 2]]) { run(CX - half, TOP + down, 2 * half + 1, LIGHT); dot(CX - half, TOP + down, DARK); dot(CX + half, TOP + down, DARK); }
  for (let index = 0; index < 5; index++) {
    const angle = spin + index * 1.2566;
    if (Math.cos(angle) > 0) run(CX + Math.round(Math.sin(angle) * (plate - 3)) - 1, TOP + 1, index % 2 ? 2 : 3, CLAY.base);
  }
  run(CX - plate + 3, TOP + 2, 2 * plate - 5, DARK); run(CX - plate + 3, TOP + 4, 2 * plate - 5, DARK);
  run(CX - 1, TOP + 5, 3, DARK, floor - TOP - 6); run(CX - 4, floor - 1, 9, DARK); run(CX - 5, floor, 11, DARK);

  const height = Math.max(3, Math.round(pot.h));
  const gone = Math.round(away);
  const column = (side: 0 | 1, x: number, w = 1) => side ? CX + REACH + gone - x - w + 1 : CX - REACH + x;
  const wet = (side: 0 | 1) => skin[side].p >= 1 ? 0 : Math.round(SPRITE_H * (1 - skin[side].p));
  const skinAt = (side: 0 | 1, y: number) => y < wet(side) ? skin[side].old : skin[side].now;

  for (const side of [0, 1] as const) {
    for (const part of BODY[scene.wag && (tick >> 1) % 2 ? 1 : 0]) run(column(side, part.x, part.w), HEAD + part.y, part.w, part.ink ? DARK : skinAt(side, part.y));
    const at = (x: number, y: number, colour: string) => dot(column(side, x), HEAD + y, colour);
    const look = pot.h > 18 ? -1 : pot.h < 7 ? 1 : 0;
    if (scene.fell) {
      for (const [x, y] of [[16, 3], [17, 3], [18, 3], [16, 4], [18, 4], [16, 5], [18, 5], [16, 6], [17, 6], [18, 6], [17, 5]]) at(x, y, DARK);
      at(17, 4, LIGHT);
      for (const [x, y] of JAW) at(x, y, skinAt(side, y));
      for (let x = 20; x <= 25; x++) { at(x, 11, DARK); at(x, 12, DARK); }
      for (let x = 17; x <= 24; x++) at(x, 13, DARK);
    } else if (scene.blink) for (const x of [16, 17, 18]) at(x, EYE + 1, DARK);
    else { at(17, EYE + look, DARK); at(17, EYE + 1 + look, DARK); }
  }

  /* The pot: rows of wall, a raw foot, shade on the right, and rings that climb as it turns. */
  const raw = height > 6 ? Math.max(1, Math.round(height * 0.13)) : 1, held = clamp(scene.hands, 1, height - 1), spread = Math.hypot(2 * WIDEST + 4, height) + 3;
  const rows: [x: number, w: number, y: number][] = [];
  for (let y = 0; y < height; y++) {
    const half = Math.round(wallAt(pot.r, y / (height - 1))), x0 = CX - half + swing(lean, pot.h, y), w = 2 * half + 1, Y = TOP - 1 - y;
    rows.push([x0, w, Y]);
    for (let index = 0; index < w; index++) {
      const u = (index + 0.5) / w;
      let tone = CLAY;
      if (y >= raw + (noise(index * 3.1 + 5) * 2 | 0)) {
        const rough = noise(index * 7 + y * 13) * 3, lift = (y - held) * 0.9;
        const from = (dye: Dye, reach: number) => dye.p >= 1 || Math.hypot(reach, lift) + rough < dye.p * spread ? dye.now : dye.old;
        tone = glazeTones(multiply(from(glaze[0], index), from(glaze[1], w - 1 - index)));
      }
      let colour = tone.base;
      if (u > 0.1 && u < 0.27) colour = tone.light; else if (u > 0.77 || (u > 0.64 && (index + y) % 2 === 0)) colour = tone.dark;
      if (u > 0.06 && u < 0.94 && Math.floor(y + u * 2.2 - spin * 0.5 + 400) % 4 === 0 && (index + y) % 2) colour = u > 0.64 ? tone.deep : tone.dark;
      if (tone !== CLAY && u > 0.14 && u < 0.22 && y > height * 0.35 && y < height * 0.8) colour = LIGHT;
      dot(x0 + index, Y, colour);
    }
  }
  for (const [x0, w, Y] of rows) { dot(x0 - 1, Y, DARK); dot(x0 + w, Y, DARK); }
  for (let index = 1; index < rows.length; index++) {
    const [a, aw, aY] = rows[index - 1], [b, bw, bY] = rows[index], aEnd = a + aw, bEnd = b + bw;
    if (b < a) run(b - 1, aY, a - b, DARK); else if (b > a) run(a - 1, bY, b - a, DARK);
    if (bEnd > aEnd) run(aEnd, aY, bEnd - aEnd + 1, DARK); else if (bEnd < aEnd) run(bEnd, bY, aEnd - bEnd + 1, DARK);
  }
  /* The open mouth. A pale rim runs all the way round, and it is dark inside: without the far side of the rim the pot wears a lid. */
  {
    const [x0, w, Y] = rows[height - 1], centre = x0 + (w - 1) / 2, radius = (w - 1) / 2, deep = radius >= 5 ? 3 : 2;
    const tone = height > 3 ? glazeTones(multiply(glaze[0].p >= 0.6 ? glaze[0].now : glaze[0].old, glaze[1].p >= 0.6 ? glaze[1].now : glaze[1].old)) : CLAY;
    const inside = height < 7 ? tone.dark : DARK;
    run(x0, Y, w, tone.light);
    let previous = radius;
    for (let up = 1; up <= deep; up++) {
      const half = Math.round(radius * Math.sqrt(1 - (up / (deep + 1)) ** 2) - 0.2), edge = up === 1 ? 1 : 0;
      run(centre - half, Y - up, 2 * half + 1, tone.light);
      if (up < deep) run(centre - half + 1, Y - up, 2 * half - 1, inside);
      run(centre - previous - edge, Y - up, previous - half + edge, DARK); run(centre + half + 1, Y - up, previous - half + edge, DARK);
      previous = half;
    }
    run(centre - previous, Y - deep - 1, 2 * previous + 1, DARK);
    run(rows[0][0] - 1, TOP, rows[0][1] + 2, DARK);
  }

  /* Short arms, drawn last because they lie on the pot. */
  for (const side of [0, 1] as const) {
    const s = side ? 1 : -1, colour = SPRITE_H * (1 - skin[side].p) > 17 ? skin[side].old : skin[side].now, off = side ? gone : 0, resting = side ? rest : 0;
    const row = clamp(Math.round(scene.hands), 1, clamp(height - 1, 1, ARMS));
    const wall = wallAt(pot.r, row / Math.max(1, height - 1)) + swing(lean, pot.h, row) * s;
    const hx = Math.round(lerp(CX + s * (Math.round(wall) + 2 - (scene.grip ? 1 : 0)), CX + s * (15 + off), resting));
    const hy = Math.round(lerp(TOP - 1 - row, HEAD + (scene.sip ? 12 : 16), resting));
    const upper = new Map<number, number>(), lower = new Map<number, number>(), ends: [number, number][] = [];
    line(CX + s * (20 + off), HEAD + 15, hx + s, hy - 1, (x, y) => { ends.push([x, y]); const was = upper.get(x); upper.set(x, was === undefined ? y : Math.min(was, y)); });
    line(CX + s * (25 + off), HEAD + 19, hx + s * 2, hy + 3, (x, y) => { ends.push([x, y]); const was = lower.get(x); lower.set(x, was === undefined ? y : Math.max(was, y)); });
    upper.forEach((y, x) => { const bottom = lower.get(x); if (bottom !== undefined) run(x, y, 1, colour, bottom - y + 1); });
    for (const [x, y] of ends) dot(x, y, DARK);
    for (let y = 0; y < 4; y++) { for (let x = 0; x < 3; x++) dot(hx + s * x, hy - 1 + y, colour); dot(hx - s, hy - 1 + y, DARK); }
    for (const [x, y] of [[0, -2], [1, -2], [0, 3], [1, 3], [0, 1]]) dot(hx + s * x, hy + y, DARK);
    if (resting > 0.9 && scene.drink) cocktail(hx - s * 4, hy + 1, skin[1].now);
  }
  function cocktail(x: number, stem: number, drink: string) {
    const y = stem - 4;
    run(x - 3, y, 7, DARK); run(x - 2, y + 1, 5, scene.sip ? LIGHT : drink); dot(x - 3, y + 1, DARK); dot(x + 3, y + 1, DARK);
    run(x - 1, y + 2, 3, drink); dot(x - 2, y + 2, DARK); dot(x + 2, y + 2, DARK);
    dot(x, y + 3, drink); dot(x - 1, y + 3, DARK); dot(x + 1, y + 3, DARK);
    run(x, y + 4, 1, DARK, 3); run(x - 2, y + 7, 5, DARK);
  }

  for (const drop of scene.drops ?? []) dot(Math.round(drop.x), Math.round(drop.y), drop.c);
}

/** The scene at rest, for a picture that does not move. */
export const resting = (w: number, h: number, pot: Pot, pair: Pair, more: Partial<Scene> = {}): Scene => ({
  w, h, pot, skin: [still(pair[0]), still(pair[1])], glaze: [still(pair[0]), still(pair[1])], hands: Math.min(ARMS, pot.h * 0.62), spin: 0.6, ...more,
});
