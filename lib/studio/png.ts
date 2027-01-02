import { deflateSync } from "node:zlib";
import type { Fill } from "./clay";

/** A PNG of flat squares, written by hand. Two kilobytes, no image library, a few milliseconds. */
export function pixelPng(columns: number, rows: number, square: number, draw: (fill: Fill) => void): Uint8Array {
  const cells = new Uint8Array(columns * rows), palette: string[] = [], known = new Map<string, number>();
  draw((x, y, w, h, colour) => {
    let index = known.get(colour);
    if (index === undefined) { index = Math.min(palette.length, 255); if (palette.length < 256) palette.push(colour); known.set(colour, index); }
    for (let row = Math.max(0, y); row < Math.min(rows, y + h); row++) cells.fill(index, row * columns + Math.max(0, x), row * columns + Math.min(columns, x + w));
  });
  const width = columns * square, stride = width + 1, raw = new Uint8Array(stride * rows * square);
  for (let row = 0; row < rows; row++) {
    const at = row * square * stride;
    for (let column = 0; column < columns; column++) raw.fill(cells[row * columns + column], at + 1 + column * square, at + 1 + (column + 1) * square);
    for (let copy = 1; copy < square; copy++) raw[at + copy * stride] = 2;   // "same as the line above"
  }
  const header = new Uint8Array(13), view = new DataView(header.buffer);
  view.setUint32(0, width); view.setUint32(4, rows * square);
  header[8] = 8; header[9] = 3;
  const colours = Uint8Array.from(palette.flatMap(colour => [1, 3, 5].map(at => parseInt(colour.slice(at, at + 2), 16))));
  const parts = [Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10), chunk("IHDR", header), chunk("PLTE", colours), chunk("IDAT", deflateSync(raw)), chunk("IEND", new Uint8Array())];
  const png = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  parts.reduce((at, part) => { png.set(part, at); return at + part.length; }, 0);
  return png;
}

const TABLE = Uint32Array.from({ length: 256 }, (_, n) => { for (let bit = 0; bit < 8; bit++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function chunk(name: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length), view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let index = 0; index < 4; index++) out[4 + index] = name.charCodeAt(index);
  out.set(data, 8);
  let sum = 0xffffffff;
  for (let index = 4; index < 8 + data.length; index++) sum = TABLE[(sum ^ out[index]) & 255] ^ (sum >>> 8);
  view.setUint32(8 + data.length, (sum ^ 0xffffffff) >>> 0);
  return out;
}
