# TabBar

A mobile bottom navigation of 3–5 sections under a 2px ink rule; the current tab is ink with a cobalt rule on top.

**Markup**: `<nav class="rs-tabbar" style="--n:4" aria-label="Main"><a href="/play" aria-current="page"><span aria-hidden="true">●</span>Play</a>…</nav>`.

**Rules**
- 56px tall targets, single-word uppercase mono labels, typographic glyphs as icons (`●` `◇` `→` `+`) until a line icon set exists.
- Mark the current section with `aria-current="page"`.
- Mobile only; on desktop use the Masthead.
