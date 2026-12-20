# MicroDetails

Small technical marks (plus grid, crosshair, ruler ticks, waveform, corner brackets, coordinates, seal, counter, ® and *) that give a Raster page its catalogued, measured texture.

**Markup**: `<i class="rs-plus"></i>` · `<i class="rs-xhair"></i>` · `<div class="rs-ticks"></div>` (set its width) · `<div class="rs-wave"><i style="--h:40%"></i>…</div>` · `<div class="rs-brackets">…</div>` around a number or image · `<div class="rs-coords"><span>Lat</span><b>−26.2041</b>…</div>` · `<svg class="rs-seal">` with a circular `textPath` · `<div class="rs-progress"><span>01</span><span>03</span></div>` · `<span class="rs-mark">®</span>` · `<span class="rs-ast">*</span>`. SVG versions are in `assets/Graphics`.

**Where they go**
- **Plus grid**: at column-line intersections in empty fields, at a fixed pitch (`space-12` or a column width).
- **Crosshair**: one per image or poster corner, as a registration mark.
- **Ruler ticks**: along the top or bottom edge of a hero, a chart axis or a timeline.
- **Waveform**: beside media, audio, motion or anything "live".
- **Brackets**: around the one number or image you want the eye to land on.
- **Coordinates and time**: in a corner of a poster, cover or footer: where and when.
- **Seal**: once per document, on a cover or back page.
- **Counter**: slides, galleries, steps (`01 —— 03`).
- **® / ©**: after the wordmark or at the end of a closing headline; **\*** marks a footnote or the one emphasis in a headline, in signal.

**Rules**
- At most three different micro-details in one view. They are texture, never content: nothing important lives only in a micro-detail.
- 1px lines (`rule-hair`) in `ink`, `ink-muted` or `rule`. Only the asterisk may be signal, and only if nothing else in the view is.
- Align every mark to a column line, a baseline or a corner. A mark floating off-grid looks like an error.
- Hide decorative marks from screen readers (`aria-hidden="true"`); real data such as coordinates stays readable.
