/**
 * Prize grid rhythm (2026-12-25).
 *
 * The grid alternates three blocks so the page reads as composed rather than as one
 * uniform mosaic. Desktop is 4 columns; a lead tile is 2 cols x 2 rows.
 *
 *   block 1  lead on the LEFT  (cols 1-2) + 4 normal tiles filling cols 3-4
 *   block 2  two plain rows: 8 normal tiles
 *   block 3  4 normal tiles (cols 1-2) + lead on the RIGHT (cols 3-4)
 *
 * One cycle is 18 tiles (5 + 8 + 5) and then it repeats. On a phone the grid is 2-up:
 * every lead simply runs full width inside its block.
 */
export type GridBlock = "left" | "right" | null;
export type GridEdition = "D";

const CYCLE = 18;

/** Edition for any date: the rhythm is fixed, so this always returns D. */
export function gridEditionFor(_date: Date = new Date()): GridEdition {
  return "D";
}

/** The block a tile belongs to. "left" = lead at the start of a cycle, "right" = lead at its end. */
export function gridBlockFor(i: number, total: number): GridBlock {
  if (total <= 4) return null;
  const c = ((i % CYCLE) + CYCLE) % CYCLE;
  if (c === 0) return "left";
  // The right lead sits at the END of the block, so only if there is room for its block.
  if (c === CYCLE - 1 && i + 1 <= total) return "right";
  return null;
}

/**
 * True for the four normal tiles that sit directly before a right-hand lead.
 * They are packed into the left two columns so the lead has room beside them.
 */
export function isBeforeRightLead(i: number, total: number): boolean {
  if (total <= 4) return false;
  const c = ((i % CYCLE) + CYCLE) % CYCLE;
  return c >= CYCLE - 5 && c <= CYCLE - 2;
}
