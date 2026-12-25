/**
 * Grid editions (2026-12-25): the prize grid changes its layout edition once a day, so the
 * shop page feels like a magazine that is re-typeset rather than a fixed catalogue.
 *
 * Four editions, deterministic on the day of the year in Johannesburg:
 *   A — one hero lead, the rest two-up            (today's default)
 *   B — two equal leads, rest two-up
 *   C — no lead, the whole grid two-up, every 6th tile wide
 *   D — one tall lead, rest two-up, every 5th tile wide
 *
 * The edition only changes which tiles are large; the card itself is unchanged.
 */
export type GridEdition = "A" | "B" | "C" | "D";
const EDITIONS: GridEdition[] = ["A", "B", "C", "D"];

/** Edition for a given date (defaults to now), keyed on the Johannesburg calendar day. */
export function gridEditionFor(date: Date = new Date()): GridEdition {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  // Days since the epoch, in SAST.
  const day = Math.floor(Date.UTC(get("year"), get("month") - 1, get("day")) / 86_400_000);
  return EDITIONS[((day % EDITIONS.length) + EDITIONS.length) % EDITIONS.length];
}
