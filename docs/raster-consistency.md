# Applying Raster everywhere

Raster should be recognisable in anything branded, from a one-page memo to a billboard. This section is the contract: what every piece must carry, how each kind of output is built, and the check to run before anything leaves.

## The two layers

**Raster is the system; a brand sits on top of it.** A brand (Edge Media, OSO Innovation, a client) supplies only three things:

1. **Its name and mark.** Wordmark in Inter Tight 600, tracked −5%. A symbol if it has one: Edge Media's is In frame, two crop corners holding one square.
2. **Its voice specifics.** The words it uses, its call to action, what it never says.
3. **Its accent pairing.** Which Acid Signal colour leads its campaigns (Edge Media: lime on dark, cobalt on paper).

Everything else is Raster's and does not change per brand: grid, type, spacing, ink, paper, vermilion, the micro-graphics and the layout rules. If a brand wants to change one of those, change Raster for everyone, or don't.

## The Raster signature: eight things every piece carries

A piece is on-system only if all eight are true.

1. **Ground.** Paper (`#EDECE8`) or ink/frame (`#0A0A0A`). Pure white is allowed only where the medium needs it: print stock, email clients, documents opened in Word or Google Docs.
2. **A meta row.** At the top: brand · title on the left, an index or page counter, and an edition or date, in uppercase JetBrains Mono, closed by a hairline.
3. **One huge, one tiny.** One element set very large (a headline, number or wordmark) and mono metadata at 10–11px in the same view.
4. **Two-tone headline.** The statement in ink, the turn in `ink-faint` or one accent.
5. **The grid shows.** 1px hairlines separate regions. Square corners everywhere; `radius-pill` only for tags, the round arrow, avatars and pill crops.
6. **Numbered.** Sections, pages, figures and images carry `{01}`, `N°001`, `02 / 03` or `©2026`.
7. **Colour budget.** At most two accent hues in one view, vermilion included. Lime only on dark. Everyday pieces stay 70% paper, 25% ink, 5% accent.
8. **One micro-graphic family.** At most three kinds of mark per view: ticks, plus grid, crosshair, square nodes, selection handles, dot matrix, delta, rays, ellipse field, coordinates, seal.

## Recipes by output

| Output | Ground | Must have | Accent and graphics | Avoid |
| --- | --- | --- | --- | --- |
| **Document, report, memo** (Docs, Word, PDF) | White page, ink type; paper for designed PDFs | Meta row as running header, numbered sections, hairline tables, page counter `01 / 12` | One accent for key numbers; at most one diagram per section | Coloured tables, centred titles, clip-art |
| **Slide deck** | Paper; frame for section openers | Meta row on every slide, giant slide number, two-tone title, Frame grid for comparisons | Cobalt on paper slides, lime on dark slides; one Stat per slide | Rounded cards, bento boxes in a black box, bullet walls |
| **Dashboard, spreadsheet** | Paper | Mono column headers, tabular figures, hairline rows, one big Stat per panel | Series that matters in cobalt; a bad negative in vermilion; DataGraphics for shares | Gradients, 3D charts, rainbow series |
| **Web page, landing page** | Paper with frame bands | Masthead, numbered nav, mega headline, one ticker or signal band, footer with mark, coordinates and © | One Acid Signal colour per band; faint grid behind data | Hero gradients, stock photos, icon grids |
| **Social post, story** | Photo, frame or a full-bleed cobalt/lilac field | Mark top-left, counter top-right, headline under 6 words, one CTA in a tab | Lime nodes, selection-handle labels over photos | More than 2 accents, emoji, centred stacks of text |
| **Print and stationery** | Warm white stock | Mark, meta row, coordinates, ruler ticks, folio | The mark's vermilion node as spot colour; campaign editions in cobalt/lilac | Bleeds of tiny type, rounded corners |
| **Email** | White | Signature block with mark and mono contacts, one ink strip with the CTA | Lime text only on the ink strip | Images of text, multiple fonts |
| **Video and motion** | Frame | Mono lower-thirds, two-tone titles, counter | Line reveals, hard cuts, lime nodes travelling along rays | Bounces, glows, 3D logo spins |

## Where everything lives

- **Tokens**: `tokens.json` / `tokens.css` (colours, type, spacing, radius, grid, effect, ratio).
- **Components**: `components/` (Button, MetaLabel, SpecTable, Stat, Frame, Accordion, Ticker, Masthead, VerticalType, ImageFrame, Illustration, MicroDetails, DataGraphics, SignalDiagrams), all styled in `components/bundle.css`.
- **Graphics**: `assets/Graphics` (crosshair, plus, ruler ticks, waveform, corner brackets, orbit, rays, ellipse field, grain tile).
- **Layouts**: the Layouts section (product page, poster, deck, landing page, campaign).

## Before anything leaves: the check

1. Ground is paper or ink (or white only where the medium needs it).
2. There is a meta row and a page or section counter.
3. Every corner is square, except pills.
4. One element is huge; metadata is tiny and mono.
5. Headlines are two-tone, flush left, sentence case.
6. No more than two accent colours in any one view; lime never on paper.
7. No shadows, gradients, rounded cards or cards in a dark box.
8. Tables use hairlines, mono headers and tabular figures.
9. Every image is monochrome with grain (or warm, low-key colour), cropped to the grid and captioned.
10. Diagrams are thin lines with colour only in the nodes.
11. Placeholders are marked `[like this]`; no invented numbers.
12. Text passes contrast: `ink-faint` only at 24px and up.
