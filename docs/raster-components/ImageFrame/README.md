# ImageFrame

A square-cornered photo frame with Raster's image treatments (monochrome, signal duotone, pill or cut-corner crop, film grain), corner metadata and a hairline caption.

**Markup**
```html
<figure class="rs-figure">
  <div class="rs-img rs-grain">
    <img src="…" alt="Model in the Lulu coat by a window">
    <div class="rs-img__meta"><span class="rs-meta">{01}</span><span class="rs-meta">4:5</span></div>
  </div>
  <figcaption class="rs-cap"><span class="rs-meta rs-meta--ink">{02} Lulu Coat</span><span class="rs-meta">Los Angeles, 2026</span></figcaption>
</figure>
```

**Modifiers**: crop `rs-img--tall` (2:3), `--square`, `--wide` (16:9), `--pill` (2:1, `radius-pill`), `--cut` (diagonal corner, bottom-right); treatment `rs-img--duo` (signal duotone), `rs-img--color` (keeps colour); texture `rs-grain`, `rs-grain--strong`. Text over a photo goes in `rs-img__over` on `scrim`. `rs-thumbs` is the thumbnail strip; mark the active one `aria-current="true"`. `rs-ph` is the wireframe placeholder when no photo exists. `rs-plate` is a light-study stand-in used in previews only.

**Rules**
- Default is monochrome (`grayscale(1)` at `image-contrast`) with `grain-opacity`. Colour photography only with `rs-img--color`, and only warm, low-key images.
- One duotone image per page at most, and only when nothing else in that view is signal.
- One pill crop and one cut corner per page at most; every other image is a plain rectangle.
- Every image has a caption row: an index and title on the left, place and year on the right.
- Crop to the column grid. Tight crops beat full-body shots.
- Always write `alt` text that says what is in the picture.
- The consumer provides the photograph; the component provides the crop, treatment, grain and captions.
