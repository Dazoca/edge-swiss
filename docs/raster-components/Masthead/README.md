# Masthead

The top bar: wordmark on columns 1–3, numbered nav on 4–9, one small action on 10–12, closed by a 2px rule.

**Markup**: `<header class="rs-mast"><a class="rs-mast__mark">Raster</a><ul class="rs-mast__nav"><li><a aria-current="page"><span>{01}</span>Work</a></li>…</ul><div class="rs-mast__act"><button class="rs-btn rs-btn--ghost rs-btn--sm">Contact →</button></div></header>`.

**Rules**
- Nav labels are single nouns, prefixed with a `{NN}` index in `ink-muted`.
- The current page is marked with `aria-current="page"` and turns `signal-ink`.
- One action only, ghost and small. The wordmark is type until a real logo exists.
- On mobile, the nav collapses into a `Menu` ghost button; the bottom rule stays.
