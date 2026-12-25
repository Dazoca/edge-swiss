/**
 * Grid edition (2026-12-25): the prize grid uses edition D.
 *
 *   D — one tall lead at 01 (fills the row height), the regular grid continues beside it.
 *
 * Earlier we tried four editions (A–D) rotating daily; the house picked D, so the grid
 * keeps that layout every day. Kept as a named edition so other layouts can be swapped
 * in later without touching the grid markup.
 */
export type GridEdition = "D";

/** Edition for any date: always D. */
export function gridEditionFor(_date: Date = new Date()): GridEdition {
  return "D";
}
