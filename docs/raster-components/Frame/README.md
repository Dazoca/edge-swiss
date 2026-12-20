# Frame

A ruled grid of square cells divided by 1px hairlines under a strong top rule: Raster's layout for decks, dashboards, scenario comparisons and showcase pages.

**Markup**: `<div class="rs-frame"><div class="rs-cell">…</div></div>`. Modifiers: `rs-cell--wide` spans both columns; `rs-cell--split` divides a cell into two halves with a hairline; `rs-frame--dark` puts the same grid on the frame ground with `#333` hairlines (lime is then the one accent). Put a `rs-cell__head` row of `rs-meta` labels at the top of each cell.

**Rules**
- Square corners, always. No rounded cards, no cards floating inside a dark box, no shadows. The hairlines are the structure.
- The grid draws its lines with a 1px gap over a `rule` background, so lines stay even however cells wrap.
- Every cell has a meta header: a name on the left, an index or counter on the right. Content sits at the bottom of a cell, metadata at the top; the middle is left empty.
- One cell per frame may carry the accent (a numeral or one headline word): vermilion or cobalt on paper, lime on dark.
- To mark one cell as the main one (such as a Base case), use a pill tag inside it, never an outline or a fill.
- The consumer sets `grid-template-columns` when two columns don't fit; cells may span 1–3 tracks.
