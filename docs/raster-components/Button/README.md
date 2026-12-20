# Button

Square, uppercase action buttons in ink, signal or ghost, plus a text link and the round arrow button.

**Markup**: `<button class="rs-btn">Add to cart</button>`. Modifiers: `rs-btn--signal`, `rs-btn--ghost`, `rs-btn--block` (full width), `rs-btn--sm` (32px). Text link: `<a class="rs-link">`. Round arrow: `<button class="rs-arrow" aria-label="Next">→</button>`.

**Rules**
- One primary action per view. Default primary is ink; use `rs-btn--signal` only when the button *is* the view's single signal moment (e.g. an entry CTA).
- Labels are verbs, 1–3 words, uppercase via the class (write them in sentence case in markup). A trailing `→` is allowed on navigational buttons.
- Corners stay square (`radius-0`). Height 48px, or 32px for `--sm`.
- Hover swaps instantly to signal (ink buttons) or ink (signal and ghost buttons).
- Focus shows a 2px `signal-ink` outline offset 3px; never remove it.
- The round arrow always needs an `aria-label`.
- Disabled uses `paper-sunk` fill with `ink-muted` text; say why nearby ("Sold out", "Opens 28 Nov").
