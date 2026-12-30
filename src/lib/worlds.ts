import CUTOUTS from "./cutouts.json";

/**
 * Every prize has a colour of its own: turquoise, blue, lime or teal, taken from its place
 * in the list so neighbours never match. `ink` is the text colour that reads on it.
 */
export type World = "aqua" | "blue" | "lime" | "teal";
const ORDER: World[] = ["aqua", "blue", "lime", "teal"];
export const worldAt = (i: number): World => ORDER[((i % 4) + 4) % 4];
export const worldOf = (rows: { slug: string }[], slug: string): World => worldAt(Math.max(0, rows.findIndex((r) => r.slug === slug)));

/** The prize without its background, when we have one for this photo (public/cut, made from public/prizes). */
export function cutoutFor(photo?: string): { src: string; w: number; h: number } | null {
  const name = photo?.match(/\/prizes\/([a-z0-9-]+)\.(?:jpe?g|png|webp)$/i)?.[1];
  const size = name ? (CUTOUTS as unknown as Record<string, [number, number]>)[name] : undefined;
  return name && size ? { src: `/cut/${name}.webp`, w: size[0], h: size[1] } : null;
}

/** Breaks a title into as few lines as it needs, none longer than `max` letters where words allow. */
export function wrapTitle(title: string, max = 15): string[] {
  const out: string[] = [];
  for (const w of title.split(" ")) {
    const last = out[out.length - 1];
    if (last !== undefined && last.length + 1 + w.length <= max) out[out.length - 1] = `${last} ${w}`;
    else out.push(w);
  }
  return out;
}

/** Letters in the longest word, so a title can be sized to never run out of its box. */
export const longestWord = (name: string) => Math.max(6, ...name.split(/\s+/).map((w) => w.length));

/** Splits a long name over two lines of about the same length. */
export function nameLines(name: string, max = 13): string[] {
  const words = name.split(" ");
  if (name.length <= max || words.length < 2) return [name];
  let best = [name], score = Infinity;
  for (let i = 1; i < words.length; i++) {
    const l = [words.slice(0, i).join(" "), words.slice(i).join(" ")], s = Math.max(l[0].length, l[1].length);
    if (s < score) { score = s; best = l; }
  }
  return best;
}
