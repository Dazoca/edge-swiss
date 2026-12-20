# Layouts

Five page recipes built from Raster's grid and components. Column spans are for the 12-column desktop grid.

## L1 — Product / spec page

The catalogue page: a huge product name, a spec table, one action, one big photograph.

| Columns | Content |
| --- | --- |
| 1 (spine) | `VerticalType` in `poster`, the collection name, on `frame`. |
| 2–5 | Product name in `display-xl`, two lines, bottom-aligned. `SpecTable` beneath (Style, Material, Finishing, Edition). Primary `Button` full column width. |
| 6–7 | Numbered body text in `small`, top-aligned: `I.`, `II.` paragraphs. |
| 8–12 | Monochrome photograph to the bleed. Thumbnail strip (4 squares, active one outlined in `paper`) at the bottom. |

`Masthead` nav sits over the photo top-right as a small `paper-raised` panel.

## L2 — Editorial poster

A single statement and its metadata, used for social posts, campaign posters, cover slides.

- Headline in `display-xl` top-left, columns 2–7: *"Stay sharp."*
- Vertical text block on the right edge in `headline`, reading bottom-to-top.
- A cropped giant word (`mega`) bleeding off the left or bottom edge.
- Corner metadata in `meta`: series, note number, time and place (`SERIES 04 — NOTE 355.02 — 15:33 JHB`).
- Short uppercase manifesto in `label`, four to six lines, columns 8–9.

## L3 — Pitch deck on the grid

Each slide is a Frame: a ruled grid of square cells under a 2px ink rule, on paper, or on frame for section openers. A slide is one cell or a 2×2 of cells.

- **Title cell**: `meta` header row (`SERIES A PITCH` · `PAGE {N°01}`), headline in `display-l` with the turn in an accent, giant slide number in `stat` top-right.
- **Stat cell**: `Stat` or a DataGraphics delta, with a dash label and a one-line meaning in `small`.
- **Statement cell**: `headline` in two tones, ink then `ink-faint`.
- **Contact cell**: place, status ("Investor meetings open"), round arrow button.
- Mark the main option with a pill tag, never an outline or a coloured card.

## L4 — Studio / company landing page

1. `Masthead` with wordmark, `{01}`–`{05}` nav and a ghost `Button` (`Contact →`).
2. Hero: `mega` name bleeding right, set over or under a monochrome photograph; `lead` in columns 1–5.
3. Services as an `Accordion`: one row open with its image, the rest collapsed with `+`.
4. A `Ticker` band in signal between hero and work.
5. Work grid: 2 or 3 images per row, each captioned in `meta`.
6. Statement section on `frame` with `headline` in `on-frame`, a signal `Button`.
7. Footer: wordmark, three columns of `meta` links, `©2026`.

## L5 — Event / campaign

- Date as `stat` (`28`) with a hairline bar and a short countdown line in `label`.
- A `Ticker` band repeating `28 NOV 2026 ●`.
- Warm low-key colour photography, motion-blurred.
- A registered mark (`®` or `©`) used as a graphic at `headline` size in signal.

## Responsive behaviour

- 12 → 6 → 4 columns. Spines (`VerticalType`) become a horizontal `meta` line at the top on mobile.
- `mega` and `display-xl` scale with `clamp()`: `clamp(56px, 11vw, 160px)` and `clamp(44px, 8vw, 112px)`.
- Frame grids collapse to one cell per row; the 16px gap stays.
