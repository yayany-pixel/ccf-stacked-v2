import { decodePot, drawScene, layout, PAIRS, resting, shape, textOn } from "@/lib/studio/clay";
import { pixelPng } from "@/lib/studio/png";

/* "Your turn." in the site's own typeface, one letter dot to a square. */
const YOUR = ["#.....#", "#.....#", "#.....#", ".#...#...###...#...#...##", "..#.#...#...#..#...#..#..#", "..#.#...#...#..#...#..#..#", "..#.#...#...#..#...#..#", "...#....#...#..#...#..#", "...#....#...#..#...#..#", "...#....#...#..#..##..#", "...#.....###....##.#..#"];
const TURN = ["..#", "..#", "#.#.#.#...#...##...#.##", "..#...#...#..#..#..##..#", "..#...#...#..#..#..#...#", "..#...#...#..#.....#...#", "..#...#...#..#.....#...#", "..#...#...#..#.....#...#", "..#...#..##..#.....#...#..#", "..#.#..##.#..#.....#...#..#"];

/**
 * The picture that arrives in the text message: their pot, one dinosaur, and an
 * empty place at the wheel. It depends only on the address, so it is drawn once
 * and kept.
 */
export function GET(_request: Request, { params }: { params: { pot: string } }) {
  const made = decodePot(params.pot.replace(/\.png$/, "")), pot = made?.pot ?? shape("logo"), pair = made?.pair ?? PAIRS[0];
  const columns = 151, rows = 79, { middle } = layout(columns, rows);
  const png = pixelPng(columns, rows, 8, fill => {
    drawScene(fill, resting(columns, rows, pot, pair, { rest: 1, away: 99 }));
    [YOUR, TURN].forEach((word, line) => word.forEach((row, y) => [...row].forEach((dot, x) => { if (dot === "#") fill(middle + 18 + x * 2, 10 + line * 29 + y * 2, 3, 3, textOn(pair[0])); })));
  });
  return new Response(new Blob([png as BlobPart]), { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=31536000, immutable", "X-Robots-Tag": "noindex" } });
}
