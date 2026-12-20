# Graphics

Raster's micro-detail marks as single-ink SVGs, drawn in `ink` (#0a0a0a) with 1px strokes. For Graphite or dark images, recolour the ink to `on-frame` (#f2f1ed), or rebuild the mark with the matching `rs-` CSS class, which follows the theme automatically.

| File | Use |
| --- | --- |
| `crosshair.svg` | Registration mark at a grid intersection or image corner. 24px. |
| `plus.svg` | The small `+` placed at column-line intersections. 12px, repeat on the grid. |
| `ruler-ticks.svg` | Measurement ticks along an edge: long every 40px, mid every 20px, short every 4px. |
| `waveform.svg` | Audio-style bar texture for media, motion or "live" moments. |
| `corner-brackets.svg` | Viewfinder corners around an image or a focal number. Scale freely. |
| `orbit.svg` | The arc base for process diagrams: outer arc, dashed inner orbit, three nodes. |
| `grain-tile.svg` | 200px tiling noise for film grain over photography, at `grain-opacity`. |
| `rays.svg` | Converging rays into a two-ring target, with square nodes. Recolour nodes lime (dark) or cobalt (paper), lines to a muted grey. |
| `ellipse-field.svg` | Ellipses passing through one central core, with square nodes. Put the mark or a key number in the core. |

Never stretch a mark out of proportion, never fill it with signal except the one active node of an orbit, and never use more than three different marks in one view.
