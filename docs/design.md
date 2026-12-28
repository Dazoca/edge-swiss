# Edge Swiss — Design System

> **Read me first.** This is the single source of truth for the Edge Swiss website's visual
> language: colours, type, spacing, components, and the rules that keep pages looking
> consistent. Tokens live in `styles/tokens.css`. Page-level overrides live in
> `src/app/globals.css`. If this document and the code disagree, the code wins — and this
> file should be corrected.

Edge Swiss runs **Spot the Ball** prize competitions for South African players. The site is
deliberately editorial: a warm bone ground, huge display type, tight hairline rules, square
corners, and one accent colour used sparingly. Think printed matter, not app chrome.

---

## 1. The one-paragraph version

Bone ground (`#f3f0e8`). Ink text (`#171614`). Hairline rules (`#d8d1c3`) do the structural
work — not shadows, not boxes. Display type is **Inter Tight** at enormous sizes with tight
negative tracking. Body is **Inter**; metadata/coordinates are **JetBrains Mono**;
the italic turn-line is **Instrument Serif**. Corners are **square** (0px) except pills and
chips. The accent is the deep green **persimmon** (`#1f3d2b`), used for large text and marks
only. Motion is a masked line-rise on load and restrained scroll reveals.

---

## 2. Colour

**Eight colours. Everything else is a variation of these.**

| Token | Value | Role |
| --- | --- | --- |
| `--bone` | `#f3f0e8` | The page ground. 60–70% of any screen. |
| `--stone` | `#e8e3d8` | Bands, image placeholders, raised surfaces. |
| `--green` | `#1f3a2e` | The single feature field (closing call to action). |
| `--sage` | `#a9bba3` | Second headline line; labels on green. |
| `--taupe` | `#6b665d` | Secondary text, labels, prices. |
| `--persimmon` | `#1f3d2b` | **The accent.** Large text and marks only. |
| `--rule` | `#d8d1c3` | Every hairline. `--rule-faint` is `#e4ded2`. |
| `--ink` | `#171614` | Primary text; also the action colour (buttons). |

### Semantic aliases (use these in components)

Always prefer the alias so the theme can change underneath:

```
--paper            → var(--bone)        page ground
--paper-raised     → var(--stone)       cards, panels
--paper-sunk       → var(--stone)       recessed wells
--ink              → #171614            primary text
--ink-muted        → var(--taupe)       secondary text
--ink-faint        → #8b867c            tertiary text
--rule / --rule-faint                   hairlines
--rule-strong      → var(--ink)         2px rules, focus outline
--signal           → var(--persimmon)   the accent
--signal-ink       → var(--ink)
--on-signal        → var(--ink)
--ok               → green status
--lime             → var(--sage)
--frame / --on-frame                    dark media frames
--scrim            → rgba(23,22,20,.55) text-on-photo scrim
```

### The accent, precisely

Two things are easy to get wrong:

- **`--persimmon` is `#1f3d2b` — a deep green, not orange.** The role is "the accent."
- **`--lime` is `#e8552b` — the orange.** It appears in a few places as the signal colour
  (e.g. the HUD pick count, some "on" states).

When you want the accent, use `var(--persimmon)`. If you want the orange, use `var(--lime)`.
The **live dot** uses `var(--persimmon)`.

### Dark fields

A dark block (photo, video, dark band) gets the class **`field-ink`**. It **redefines the
tokens for its subtree**:

```
.field-ink { --paper:#0a0a0a; --ink:#f2f1ed; --rule:#333; --signal:#2f4bff; ... }
```

> ⚠️ **The trap.** Inside `.field-ink`, `--bone` and `--ink` are swapped: `--ink` is now
> light text, `--bone` is dark. Any control that relies on tokens (a button, a pill, a
> countdown) can render **invisible** because its foreground and background resolve to the
> same colour. **Over dark media, set explicit hex colours** rather than tokens.

Other field classes exist (`field-cobalt`, `field-lilac`, `field-heat`, …) and are used for
prize-card colour fields.

---

## 3. Type

Four families: **Inter Tight** (display/headlines), **Inter** (body/UI),
**JetBrains Mono** (metadata, coordinates, timestamps), **Instrument Serif** italic (the
accent turn-line), plus **Anton** for the rare poster word.

| Class | Font | Size / line | Weight | Tracking | Use |
| --- | --- | --- | --- | --- | --- |
| `.mega` | Inter Tight | 160 / 0.86 | 600 | −0.05em | One per page. Covers. |
| `.display-xl` | Inter Tight | 112 / 0.9 | 500 | −0.045em | Hero headline. |
| `.display-l` | Inter Tight | 72 / 0.94 | 500 | −0.04em | Section openers. |
| `.headline` | Inter Tight | 44 / 1 | 500 | −0.03em | Frame-cell headlines. |
| `.title` | Inter Tight | 28 / 1.1 | 500 | −0.02em | Card/list titles. |
| `.stat` | Inter Tight | 120 / 0.85 | 600 | −0.06em | Big numerals, tabular. |
| `.poster` | Anton | 200 / 0.82 | 400 | 0 | Uppercase only. Never for sentences. |
| `.lead` | Inter | 20 / 28 | 400 | −0.01em | Intro paragraph, max 48ch. |
| `.body` | Inter | 16 / 24 | 400 | 0 | Running text, max 62ch. |
| `.small` | Inter | 13 / 18 | 400 | 0 | Captions, footnotes. |
| `.label` | Inter | 13 / 16 | 500 | +0.06em | Uppercase: buttons, labels, nav. |
| `.meta` | JetBrains Mono | 11 / 14 | 500 | +0.04em | Uppercase index, timestamps, coordinates. |
| `.meta-l` | JetBrains Mono | 14 / 20 | 400 | +0.02em | Larger metadata. |

**Responsive display clamps** (mobile-first, in `--fs-*`):
`--fs-display-xl: clamp(56px, 15vw, 176px)`, `--fs-display-l: clamp(44px, 11.5vw, 128px)`.

**The hero headline** is set above display-xl — `clamp(64px, 12.4vw, 208px)`, line-height
0.84 — and rises out of a mask line by line on load (see §7).

**Rules:**
- Display type is **tight and negative-tracked**. Never letter-space display.
- The **turn-line** (e.g. "*or take the cash*") is smaller (≈0.32em of the headline),
  uses Instrument Serif italic or a sage/cobalt colour, and sits under the main line.
- **Labels/meta are uppercase with positive tracking.** Body is sentence case.
- Never set body copy in Inter Tight.

---

## 4. Space, grid, shape

### Spacing scale

`--space-1: 4` · `2: 8` · `3: 12` · `4: 16` · `6: 24` · `8: 32` · `12: 48` · `16: 64` ·
`24: 96` · `32: 128` (px).

Use the 4px scale. Don't invent values.

### Layout tokens

| Token | Mobile | Tablet (≥700) | Desktop (≥1100) |
| --- | --- | --- | --- |
| `--page-x` | 20px | 32px | 48px |
| `--section-y` | 96px | 120px | 160px |
| `--stack-l` | 48 | 64 | 96 |
| `--stack-m` | 24 | 32 | 48 |
| `--stack-s` | 12 | 12 | 16 |
| `--header-h` | 56 | 56 | 72 |
| `--tabbar-h` | 64 | — | — |
| `--actionbar-h` | 72 | — | — |
| `--tap` | 48 | 48 | 48 |

**Grid:** 12 columns desktop, 6 tablet, 4 mobile. Gutter 24 (16 mobile). Margin = `--page-x`.
The utility classes `.page` (page gutter), `.grid-12` (12-col grid), `.grid-4` are in
`globals.css`.

### Shape

> **Corners are square (0px) by default** — buttons, inputs, tables, images. Rounded
> corners are the exception.

| Token | Value | Use |
| --- | --- | --- |
| `--radius-0` | 0 | **default** for buttons, inputs, tables, images |
| `--radius-pill` | 999px | tags, chips, the round arrow button, status pills |

Recent admin/HUD panels introduced 10–14px radii — treat those as a **deviation**, not the
pattern.

### Rules & borders

| Token | Value | Use |
| --- | --- | --- |
| `--rule-hair` | 1px | every hairline (in `--rule` or `--rule-strong`) |
| `--rule-bold` | 2px | masthead base + focus outline |

Hairlines do the work. Avoid drop shadows (a small lift shadow exists for sheets/drawers).

### Ratios

`4/5` portrait (people, product) · `2/3` tall · `1/1` square · `16/9` wide · `2/1` pill.

### Tap targets

**Minimum 48px** (`--tap`). Buttons, chips, arrows, tab bar items all ≥44–48px tall.

---

## 5. Components

All primitives live in `src/components/raster/`. Import and use them — don't rebuild.

### Button — `components/raster/Button.tsx`

```tsx
<Button href="/prizes" variant="ink" size="md">See the prizes →</Button>
<Button variant="ghost" onClick={…}>Cancel</Button>
```

- **Variants**: `ink` (default — ink fill, bone text), `signal` (ink fill, accent hover),
  `ghost` (ink outline, transparent), `bone` (bone fill — for use on dark/green fields),
  `lime`.
- **Sizes**: `lg` (56px), `md` (52px), `sm` (40px).
- Props: `href` (renders a `Link`), `onClick`, `disabled`, `block` (full width),
  `type`, `ariaLabel`, `className`.
- 16px medium, tracking −0.01em, full-height, square corners, focus-visible outline.

> ⚠️ On a dark field, a token-based variant can go invisible — see §2. Pass explicit colours.

### Countdown — `components/raster/Countdown.tsx`

```tsx
<Countdown to={iso} variant="blocks" size="md" />
```

- Variants: `plain`, `rule` (a rule above), `blocks` (day/hour/min/sec blocks).
- Sizes: `sm`, `md`, `lg`.

### Masthead — `components/raster/Masthead.tsx`

Sticky top bar. Currently a **solid bone bar** with a hairline bottom; logo centred;
nav + account + basket on the right (desktop), wordmark left + basket right (mobile).
`MastheadAdaptive` samples the media behind it and sets `data-nav="dark|light"` (used when
the nav floats over a hero; with the solid bar it has no visible effect).

### Other primitives

`Logo` (4 bars + centre square), `MetaLabel` (uppercase mono label), `Field`/`TextInput`,
`Stat` (big numeral), `Stepper`, `Leaderboard`, `Ticker`, `TabBar`, `MobileTabBar`
(fixed bottom, 64px), `ImageFrame`, `PrizeGrid` / `PrizeCard`, `Toast`, `Section`,
`TextPage`, `TrustBar`.

### Game surfaces

- **Desktop play**: `components/game/SpotTheBall.tsx` — canvas with zoom, crosshair, a
  **line tool** and a pick tool.
- **Mobile play**: `components/game/MobileGame.tsx` — full-screen `data-stb-mobile`, a
  minimal HUD: top bar (close · prize · count · **Tools**), stage with crosshair +
  magnifier, bottom one-button action bar. Nudge pad, grid and line tool live in the
  **Tools sheet**.
- **Pick** = one ticket = one pin on the image, placed on the ball-removed photo, locked,
  scored by pixel distance to the judges' mean.

---

## 6. Imagery & media

- Photography is the hero. Prize photos are shot on a seamless studio ground.
- **Text on media**: use a **scrim** (gradient) + **text shadow**. Do **not** put copy in a
  frosted plate/box — it reads as a widget.
- The whole page carries a subtle **paper grain** overlay (`body::after`, fractal noise,
  multiply on bone; **screen** on dark grounds). It makes flat colour read as stock.
- Video: muted, looping, plays only while on screen, poster under reduced motion.

---

## 7. Motion

- **Easing**: `--ease: cubic-bezier(0.16, 1, 0.3, 1)`. Use it for transitions.
- **Load reveal**: headline lines rise out of a mask (`translateY(105%) → 0`),
  staggered per line. The hero uses its own keyframes **`edge-hero-rise`**.
  > ⚠️ `@keyframes edge-rise` is declared **three times** in `globals.css`. Same-name
  > keyframes replace each other, so a new animation must use a **unique name**.
- Restrained scroll reveals; nothing bounces.
- **Always respect `prefers-reduced-motion: reduce`** — show the final state, no motion.
- Sound (`lib/sound.ts`) is on by default, toggle in the footer, with `tick("add"|"lock"|"snap"|"win")`.

---

## 8. Writing the CSS — conventions

1. **Tokens over literals.** `color: var(--ink)`, not `color: #171614`.
2. **One theme per subtree.** Themes are set with `data-theme="…"` on a wrapper; tokens
   cascade. Current themes: `paper` (default, `<html data-theme="paper">`), `graphite`
   (dark), and the preview `charcoal-test`.
3. **High specificity is normal here.** `globals.css` uses `html body .class { … !important }`
   patterns for page-level overrides. Match the existing pattern when adding overrides.
4. **Don't hard-code light colours in shared components** — e.g. the prize grid forces
   `#f7f4ec !important` cells and `.edge-pc__name` is hardcoded `#141414`. Any new theme must
   override those explicitly.
5. **Prefer `align-self: flex-start`** when a flex child should hug its content (a flex
   column stretches children by default).
6. **Don't stretch layout with magic numbers** — use the spacing tokens and `.page`/`.grid-12`.

---

## 9. Accessibility & compliance (non-negotiable)

- **18+ · South Africa.** Every game/checkout surface carries "18+ · SA residents · Play
  responsibly" and a link to `/responsible-play`.
- **Tap targets ≥ 44–48px.** Focus-visible outlines everywhere (2px, `--rule-bold`).
- **Text contrast**: ink on bone, bone on ink/green. Never light grey on bone for body copy.
- **Reduced motion**, **reduced transparency**, and **sound toggle** all honoured.
- Prize-photo alt text describes the photo; the game image alt says "ball removed".

---

## 10. Quick reference — the tokens

```css
/* Surfaces */        --bone #f3f0e8  --stone #e8e3d8  --green #1f3a2e  --sage #a9bba3
/* Text */            --ink #171614   --taupe #6b665d  --ink-faint #8b867c
/* Accent */          --persimmon #1f3d2b (green accent)   --lime #e8552b (orange signal)
/* Rules */           --rule #d8d1c3  --rule-faint #e4ded2
/* Type */            --font-display "Inter Tight"  --font-text "Inter"
                      --font-mono "JetBrains Mono"  --font-accent "Instrument Serif"
                      --font-poster "Anton"
/* Ease */            --ease cubic-bezier(0.16, 1, 0.3, 1)
/* Space */           4 8 12 16 24 32 48 64 96 128
/* Radius */          0 (default)  ·  999px (pill)
```

---

*This document describes the live site as of 28 December 2026. Tokens: `styles/tokens.css`.
Overrides & page CSS: `src/app/globals.css`. Component source: `src/components/raster/`.*
