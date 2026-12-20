# SignalDiagrams

Fine-line diagrams that show connection and cause: rays converging on a target, a field of ellipses passing through one core, small square nodes, and labels framed with selection handles.

**Surfaces**: as DataGraphics, `rs-dark` (nodes `lime`) or `rs-light` (nodes `cobalt`), with `rs-gridbg` behind.

**Markup**: an inline `<svg>` inside `<figure class="rs-sig">`, using classes `ray` or `orb` (0.75px lines in `--line`), `tgt` (1px target rings in the text colour), `sq` (6px square node) and `core` (the central block). Labels: `<span class="rs-handle"><i></i><i></i><i></i><i></i>Context</span>` (the four `<i>` are the corner handles). A loose node: `<span class="rs-node"></span>`. SVG bases are in `assets/Graphics` (`rays.svg`, `ellipse-field.svg`).

**Forms**
- **Converging rays**: 8–12 gently curved lines from one edge into a target of two rings. Means "many causes, one outcome" or "one change, many signals" when flipped.
- **Ellipse field**: 4–6 ellipses each side of a central core, all touching it. Means "many sources joined in one place". Put the mark or a key number in the core.
- **Selection handles**: a mono label in a 1px box with four 6px square handles at the corners, like an object picked in a design tool. Use for questions, categories or callouts placed on a diagram or photo; three or four per view.
- **Nodes**: 6px squares sitting on lines, never circles. 8–14 per diagram, placed off-rhythm so the field feels alive.

**Rules**
- Lines stay thin (0.75–1px) and muted; the colour lives only in the nodes and handles.
- One node colour per diagram: lime on dark, cobalt on paper, never both.
- Pair every diagram with a two-tone headline: the first clause in ink (or `on-frame`), the turn in the node colour (lime only on dark).
- Diagrams are generated from geometry (curves to one point, ellipses through one centre), not drawn freehand. Mark them `role="img"` with an `aria-label` saying what they show.
