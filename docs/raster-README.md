# Raster

**Structure first. Signal second.**

Raster is an editorial design system built on the Swiss International Style: a strict twelve-column grid, neo-grotesque type set large and tight, hairline rules instead of shadows, monochrome photography with film grain, line illustrations, small technical marks, and one vermilion signal colour that is used sparingly. It is made for brands that want to look considered rather than loud: product pages, pitch decks, studio sites, reports and posters.

**Building anything branded?** Read the *Applying Raster everywhere* section first: the eight things every piece carries, recipes for each kind of output, and the check to run before anything leaves.

The name comes from *Raster*, the German word Swiss designers used for the grid. In this system the grid is not hidden scaffolding. It is the visible argument.

---

## 1. Principles

1. **The grid is the argument.** Every edge lands on a column line or a hairline. Asymmetry is allowed; arbitrariness is not. A headline can start at column 1 and its body at column 7, but never at "about the middle".
2. **Type is the image.** Headlines are set big enough to work as composition. They may bleed off an edge, run vertically, or let a photograph cut through them. When there is no photo, type carries the page by itself.
3. **One signal, then a little play.** Vermilion (`signal`) is the brand's signal: one thing per view. The Acid Signal set (lime, cobalt, lilac) adds energy to micro-graphics, data and campaign fields, never more than two accent hues in one view. If everything is bright, nothing is.
4. **Index everything.** Sections, pages, products and images carry a number: `{01}`, `N°003`, `02/03`, `©2026`. Metadata in mono is the texture that makes a Raster page feel catalogued and exact.
5. **Silence is structure.** Large empty fields are deliberate. Never fill space just because it is there; a quarter of a page left blank makes the remaining three quarters louder.

---

## 2. Voice and tone

Raster speaks like a good editor: short, declarative, certain, and never shouting. Confidence comes from precision, not adjectives.

**Rules**

- Short sentences. Two to seven words for headlines. A full stop at the end of a headline is encouraged: it closes the statement.
- State, don't sell. Say what something is or does. Cut "revolutionary", "seamless", "cutting-edge", "unlock", "elevate".
- Two-tone headlines: the first clause in `ink`, the turn in `ink-faint` or `signal`. *"Design is not decoration. / It's perception."*
- Metadata in UPPERCASE mono. Body text in sentence case. Never Title Case Every Word.
- Numbers are written as numerals and given room: "12%", "23K members", "8 weeks".
- No exclamation marks, no emoji.

**Examples**

| Instead of | Write |
| --- | --- |
| Unlock your potential with our revolutionary platform! | Built to compete. Designed to last. |
| We are passionate about delivering amazing results | What we do shows who we are. |
| Check out our awesome new collection | Collection X. Small batch. Limited release. |
| Click here to learn more | View the work → |
| Our team is super excited to announce | N°04 — Now open. |

**Tone shifts by surface**

- *Posters and heroes*: one line, maximum compression ("Stay sharp.").
- *Product and spec pages*: factual, catalogue-like; let the spec table speak.
- *Decks and reports*: plain and evidential; every big number gets a one-line meaning beneath it.
- *Interface copy*: verbs on buttons (`Enter`, `View`, `Add to cart`), nouns in nav (`About`, `Work`, `Contact`).

---

## 3. Colour

The palette is monochrome with one accent. Paper is the primary theme; Graphite is the dark editorial theme, the same rules inverted.

| Role | Token | Use |
| --- | --- | --- |
| Ground | `paper` | Every page background. Warm, never pure white. |
| Surfaces | `paper-raised`, `paper-sunk` | Frame cells and recessed wells. |
| Surround | `frame`, `on-frame` | The dark gutter behind a grid of cells; full-bleed dark bands. |
| Text | `ink`, `ink-muted`, `ink-faint` | Primary, secondary, and large-only grey. |
| Structure | `rule`, `rule-strong` | Hairlines; the single bold rule. |
| Accent | `signal`, `signal-ink`, `on-signal` | The vermilion; its text-size form; text on a vermilion fill. |
| Image | `scrim` | Darkening layer under text placed on a photograph. |
| State | `ok` | Confirmation only. Errors use `signal-ink`. |

**Proportion.** In everyday pages aim for roughly 70% paper, 25% ink and frame, 5% signal. If signal approaches 10% of a view it has stopped being a signal. Campaign pieces may flip this and flood a whole field in cobalt or lilac (see Acid Signal below).

**Rules**

- `ink-faint` is for type 24px and larger only (3:1). Body and captions use `ink-muted` (4.5:1+).
- Small text in vermilion uses `signal-ink`, not `signal`.
- Text on a `signal` fill is `on-signal` (ink). White on vermilion fails at small sizes.
- No gradients and no tints of any accent. UI (buttons, states, links) uses only ink, paper and vermilion; the Acid Signal colours stay in graphics, data and campaign fields.

### Extended palette: Acid Signal

Three bold colours that sit beside vermilion for graphics, data and campaigns. Ink, paper and vermilion remain the core; these are seasoning.

| Colour | Token | Hex | Where it lives |
| --- | --- | --- | --- |
| Acid lime | `lime` | #D4F04C | On ink, frame and photos only: nodes, up-markers, lit dots, the turn of a headline on dark. 15:1 on ink. |
| Cobalt | `cobalt` | #2F4BFF | The paper-side partner: nodes, data series and markers on paper, full-bleed campaign fields. Text on cobalt is `on-cobalt`. |
| Lilac | `lilac` | #C9B8FF | Soft relief: campaign fields, secondary data series. Text on lilac is ink. |
| Faint grid | `rule-faint` | #E2E1DC | The 96px background grid behind diagrams and data panels. |

**Allowed in**: micro-graphics and nodes · data and charts · full-bleed campaign fields (posters, social posts, covers). **Not for**: body text, buttons, UI states, logos.

**Rules**
- Two accent hues per view at most, vermilion included. Typical pairs: ink + lime (dark data), paper + cobalt (light data), cobalt field + lime nodes, lilac field + ink type.
- Lime never sits on paper carrying meaning; it vanishes there. On paper, use cobalt.
- Data: the series that matters is lime (dark) or cobalt (paper); a negative that matters is vermilion; everything else is ink or grey.
- Campaign fields are flat and full-bleed, never gradients or tints.

---

## 4. Typography

Four faces, each with one job. All are open-source (SIL Open Font License) and stored in this system under `fonts/` as woff2 files, declared in `tokens.css`, so documents, PDFs and offline files render the same everywhere.

| Family token | Face | Job |
| --- | --- | --- |
| `display` | Inter Tight 500–600 | Headlines, product names, big numerals. Tracked tight (−0.02 to −0.06em), leading 0.85–1.0. |
| `text` | Inter 400–500 | Body, leads, buttons, spec tables. |
| `mono` | JetBrains Mono 400–500 | Metadata: indices, timestamps, counters, coordinates, footnotes. Uppercase, +0.04em. |
| `poster` | Anton | Uppercase-only condensed words: vertical spines and words a figure walks through. Never sentences. |

**Scale.** `mega` 160 · `stat` 120 · `display-xl` 112 · `display-l` 72 · `headline` 44 · `title` 28 · `lead` 20 · `body` 16 · `small`/`label` 13 · `meta` 11. Jumps are deliberately large: a Raster page has a very big thing and a very small thing, and little in between.

**Rules**

- Headlines are flush left, ragged right. Never centred, except a single word on a poster.
- The tighter the size, the tighter the tracking: `mega` −0.05em, `body` 0.
- Uppercase is for `label`, `meta` and `poster`. Display type is sentence case.
- Pair one huge element with tiny metadata in the same view: a 112px product name and an 11px `{01}` index beside it is the signature contrast.
- Body text never exceeds `measure` (62ch). Lead paragraphs never exceed 48ch.
- Use tabular figures (`font-variant-numeric: tabular-nums`) for stats, prices and counters.

---

## 5. Grid and layout

- **Twelve columns** at desktop (`grid-columns`), with a 24px gutter (`grid-gutter`) and a 48px margin (`grid-margin`). Six columns at tablet, four on mobile with 16px gutters and 20px margins.
- **Hairlines show the grid.** Separate regions with 1px `rule` lines (`rule-hair`) rather than boxes or shadows. A visible column rule is a design element, not a debug overlay.
- **Common splits**: 4 + 8 (label column + content), 6 + 6 (image + text), 3 + 6 + 3 (meta / headline / meta), 5 + 7 (spec + image).
- **Frames.** For decks, dashboards and comparisons, lay content in a ruled grid of square cells: a 2px ink rule on top, 1px hairlines between cells, no fills, no rounded cards and no cards floating inside a dark box. A dark version puts the same grid on `frame` with grey hairlines.
- **Bleed.** One element per view may break the margin: a headline running off the right edge, a photo to the bleed, a vertical poster word down the left.
- **Vertical type.** Spines read bottom-to-top along the left or right edge, in `poster` or `meta`.
- **Breathing room.** `space-24` (96px) between sections; `space-32` (128px) around a hero.

---

## 6. Spacing

A 4px base with Swiss jumps: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 (`space-1` to `space-32`). Use only these steps. Inside components, spacing is tight (4–16); between components it is generous (48–128). Contrast in spacing does the same work as contrast in type size.

---

## 7. Shape and depth

- Square corners everywhere (`radius-0`): buttons, inputs, images, tables.
- `radius-frame` is 0: frame cells and screen mocks are square too.
- `radius-pill` only for tags, chips and the round arrow button.
- **No shadows.** Depth comes from value (paper → paper-raised → frame) and from hairlines.

---

## 8. Imagery

Images carry the mood; type carries the message. Every Raster page should have at least one strong photograph, and every photograph goes through the same treatments so different shoots still look like one brand.

**Treatments** (see the ImageFrame component)

| Treatment | When | How |
| --- | --- | --- |
| Monochrome + grain | The default for everything | `grayscale(1)` at `image-contrast` 1.15, film grain at `grain-opacity` |
| Signal duotone | One hero or campaign image per page | Black shadows, vermilion highlights (`rs-img--duo`), stronger grain |
| Warm colour | Lifestyle, events, motion | Only low-key, warm images (rust, skin, dusk, orange). No saturated blues or greens |
| Scrim + type | A headline that must sit on a photo | `scrim` layer, text in `on-frame` |

**Subjects**: people in three-quarter view, figures walking, hands and fabric close-ups, architecture, infrastructure, light falling through windows, motion blur. Real grain, hard light, deep blacks. Never stock-photo smiles, handshakes or laptops on desks.

**Crops**: portrait 4:5 is the default (`ratio-portrait`); 2:3 beside a spec table (`ratio-tall`); 1:1 for grids (`ratio-square`); 16:9 for bands (`ratio-wide`). One pill crop (`ratio-pill`, `radius-pill`) and one cut-corner crop per page at most; everything else is a square-cornered rectangle. Crop to the column grid and crop tight.

**Type and image interlock**: let a figure walk through a poster word, set a headline across the top edge of a photo, or run a vertical spine beside it. One interlock per page.

**Captions**: every image has a hairline caption row in `meta`: index and title on the left, place and year on the right. `{02} Lulu Coat — Los Angeles, 2026`.

**No photo yet**: use the `rs-ph` placeholder (sunk fill, crossed hairlines, ratio label), never a random stock image.

---

## 9. Illustration and graphics

Raster illustrates like a technical manual: precise line drawings that explain how something works. There are two forms (see the Illustration component).

- **Orbit diagram**: an arc with three to five nodes for any process or journey. Done steps are filled, the current step is the one signal node, future steps are open.
- **Technical plate**: an object drawn in 1.5px line (`illus-stroke`) with an offset `paper-sunk` tint behind it, dashed construction lines, and numbered callouts on right-angle leader lines.

**Rules**: geometry only (lines, arcs, circles, rectangles); snapped to the 4px grid; square line caps; one signal element at most; five callouts at most; uppercase mono labels. No gradients, 3D, people, mascots, emoji or clip-art. An illustration must explain a mechanism, a sequence or an object's parts. If it only decorates, use a photograph or type instead.

**Charts** follow the same line: bars are flat ink fields, the one series that matters is lime (on dark) or cobalt (on paper), a bad negative is vermilion, axes are 1px rules with mono labels, and there are no gridlines beyond ruler ticks or the faint grid.

**Signal diagrams** (see SignalDiagrams and DataGraphics): converging rays for cause and effect, an ellipse field for many sources meeting in one core, a dot matrix for a share, a triangle delta beside a big number. Thin muted lines, colour only in the nodes.

---

## 10. Micro-details

The small marks are what make a Raster page feel measured and finished. They come from print production, engineering drawings and instrument panels (see the MicroDetails component; SVGs in `assets/Graphics`).

| Mark | Use |
| --- | --- |
| `+` plus grid | Column-line intersections in empty fields |
| Crosshair | Registration mark at an image or poster corner |
| Ruler ticks | Along a hero edge, chart axis or timeline |
| Waveform | Beside media, audio, motion or anything live |
| Corner brackets | Around the one number or image the eye should land on |
| Coordinates and time | Poster, cover or footer corners: where and when |
| Circular seal | Once per document, on the cover or back page |
| Counter `01 —— 03` | Slides, galleries, steps |
| Square node | 6px squares on lines and orbits; lime on dark, cobalt on paper |
| Selection handles | A mono label in a 1px box with four square corner handles, for questions and callouts on diagrams |
| Faint grid | The 96px `rule-faint` grid behind diagrams and data panels |
| `®` `©` `*` | After the wordmark; closing headlines; one footnote or emphasis |

**Rules**: three different marks per view at most (nodes, handles and the faint grid count as one family in a diagram); 1px in `ink`, `ink-muted` or `rule`; always aligned to a column line, baseline or corner; only the asterisk may be signal; decoration is hidden from screen readers, and nothing important lives only in a mark.

---

## 11. Iconography

Raster has no icon set. It uses typographic glyphs, set in the surrounding text face and colour:

`→` go / next · `↗` external · `←` back · `+` expand · `−` collapse · `✕` close · `●` live / active / separator · `*` footnote, emphasis · `/` division in counters (`02/03`).

The round arrow button (a `→` in a pill-radius outline) is the only "icon button". If a product genuinely needs an icon library, use a 1.5px-stroke line set with square terminals, matching `illus-stroke`, and keep icons at text size.

There is no logo yet. The wordmark is the brand name set in `display` at 600 weight, tracked −0.04em, in `ink`. Replace it when a real mark exists.

---

## 12. Motion

Motion is editorial: cuts, reveals and slides, never bounces.

- **Line reveals**: headlines rise in from a clip mask, line by line, 600ms, `cubic-bezier(0.16, 1, 0.3, 1)`, 80ms stagger.
- **Hard cuts** between images rather than crossfades.
- **Ticker bands** drift slowly (about 40px per second).
- **Hover**: colour swaps instantly to signal, no easing longer than 150ms.
- Every animation stops under `prefers-reduced-motion: reduce`, with elements resting where they end up.

---

## 13. Components

All component styles live in `components/bundle.css`, prefixed `rs-`. They are plain HTML and CSS (no JavaScript bundle), so they drop into any stack. Reusable SVG marks live in `assets/Graphics`.

| Component | Purpose |
| --- | --- |
| Masthead | Top bar: wordmark, indexed nav, one action. |
| Button | Square ink, signal, ghost and link buttons; the round arrow button. |
| MetaLabel | Mono metadata: indices, counters, timestamps, brackets. |
| SpecTable | Hairline label/value table for product and project specs. |
| Stat | A big numeral with a dash label and one line of meaning. |
| Frame | Bento cells on a dark surround, for decks and showcases. |
| Accordion | Ruled list rows that expand with `+`. |
| Ticker | Vermilion band of repeating metadata. |
| VerticalType | Poster-face spine running up the page edge. |
| ImageFrame | Photo crops, treatments, grain, captions and placeholder. |
| Illustration | Orbit diagrams and technical plates in line. |
| MicroDetails | Plus grid, crosshair, ticks, waveform, brackets, coordinates, seal, counter. |
| DataGraphics | Triangle deltas, dot matrices and category tabs in the Acid Signal colours. |
| SignalDiagrams | Converging rays, ellipse fields, square nodes and selection-handle labels. |
| Field | Square text input, select, checkbox and radio with mono labels, hints and errors. |
| Stepper | Numbered steps under 2px rules: done in ink, current in cobalt. |
| Leaderboard | Ranked table with tabular figures and progress bars; leader in cobalt, own row tinted. |
| Toast | Square ink message with a lime (confirm) or vermilion (error) marker. |
| TabBar | Mobile bottom navigation, 56px targets, cobalt rule on the current tab. |
| ScorePanel | In-game status on frame: three big numbers, live score and timer in lime. |
| LineChart | Flat line chart: one main series in the node colour, square markers, end label. |
| ScenarioFan | Base line inside a grey Upside–Stress band, each case labelled at its end. |
| DocumentPage | A4 page template for reports and memos: run row, finding title, lede, stat frame, numbered sections, footer. |

Page recipes that combine them are in the **Layouts** section.

---

## 14. Do and don't

**Do**: leave a quarter of the page empty · set one thing huge and one thing tiny · show the grid with hairlines · number everything · use vermilion once · give every page one strong monochrome photograph · caption every image · finish corners with one or two micro-details.

**Don't**: centre headlines · use shadows or gradients · round buttons or cards · put cards inside a dark box · use more than two accent hues in one view · put lime on paper · set paragraphs in uppercase · use `ink-faint` for small text · fill every column · use stock photos or clip-art · scatter marks off the grid · use more than three kinds of micro-detail in one view.
