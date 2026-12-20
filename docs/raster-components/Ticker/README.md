# Ticker

A full-width vermilion band of short repeating phrases separated by dots, drifting slowly sideways.

**Markup**: `<div class="rs-ticker" aria-label="Full sentence for screen readers"><div class="rs-ticker__track" aria-hidden="true"><span class="rs-ticker__item">28 Nov 2026</span>…</div></div>`. Repeat the item set twice inside the track so the loop is seamless (the animation moves it −50%).

**Rules**
- A ticker *is* the view's signal: nothing else in the same viewport is vermilion.
- Items are 1–3 words: dates, places, status. No sentences.
- Text is `on-signal` (ink). Speed about 40px per second; it stops under reduced motion.
- At most one ticker per page, usually between the hero and the first section.
