# Illustration

Raster's illustration style: precise line drawings built on the grid, in two forms, the orbit diagram for processes and the technical plate for objects, both labelled with numbered mono callouts.

**Markup**: wrap an inline `<svg>` in `<figure class="rs-figure rs-illus">` and use the classes on its shapes: `ln` (the object line, `illus-stroke` 1.5px ink), `cn` (dashed construction line in `rule`), `ld` (leader line, 1px `ink-muted`), `tint` (`paper-sunk` offset fill), `node` (open node), `dot` (filled node), `hot` (the single signal fill), and `<text>` (mono label) with `k` for the key label and `big` for a display-face number. Add an `rs-cap` caption below.

**Orbit diagram** (`assets/Graphics/orbit.svg` is the base): an outer arc in `ln`, an inner dashed orbit in `cn`, three to five nodes on the arc. The current step is the `hot` node; finished steps are `dot`, future steps are `node`. Label each node with `{NN} Name` and at most one line of mono text.

**Technical plate**: draw the object in `ln` with a `tint` copy offset 8px down-right (the system's only "shadow"). Callouts leave the object on a right-angle leader line ending in a 2.5px dot, numbered `01`, `02`, `03`. Dashed `cn` lines mark the baseline and top of the object.

**Rules**
- Geometry only: lines, arcs, circles, rectangles at `radius-0` or `radius-frame`. No freehand, no gradients, no 3D, no people or mascots.
- Snap to the 4px grid. Strokes are square-capped.
- One `hot` element per illustration, and none if the view already uses signal.
- At most five callouts. Labels are uppercase mono, 11px; a key label may be ink, the rest `ink-muted`.
- Illustrations explain. If it doesn't show a mechanism, a sequence or an object's parts, use a photograph or type instead.
- Give the `<svg>` a `role="img"` and an `aria-label` that states what it shows.
