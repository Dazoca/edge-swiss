# DataGraphics

Bold, simple data marks in the Acid Signal colours: a triangle delta beside a big number, a dot matrix that shows a share at a glance, and a strip of category tabs.

**Surfaces**: wrap a panel in `rs-dark` (frame ground; marks in `lime`) or `rs-light` (paper; marks in `cobalt`). Add `rs-gridbg` for the faint 96px background grid.

**Markup**
- Delta: `<div class="rs-delta"><span class="rs-tri rs-tri--up" aria-hidden="true"></span><b>22.5%</b></div>`. `rs-tri--down` points down; add `rs-tri--bad` to a down marker to make it vermilion when the drop is bad news.
- Dot matrix: `<div class="rs-dots" role="img" aria-label="7 of 32"><i class="on"></i>…<i></i></div>`. Set `--cols` (default 8), `--d` dot size (28px) and `--g` gap (12px) on the element.
- Tabs: `<div class="rs-tabs"><span class="on">Economic</span><span>Social</span></div>`.

**Rules**
- One delta per view, the number at `display-xl` size or larger. The triangle sits left of the number, its height about half the number's cap height.
- Up is `lime` on dark and `cobalt` on paper. Down is the same colour, or vermilion (`rs-tri--bad`) only when down is bad.
- Dot matrices count something real: one dot per unit, or per percent band, and the `aria-label` says the count. Lit dots come first, reading left to right, top to bottom.
- Lime never sits on paper as the only carrier of meaning; on paper the lit colour is cobalt.
- Tabs are labels or filters, uppercase mono, 1–2 words each; exactly one is `on`.
