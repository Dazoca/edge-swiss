# Stat

A big numeral with a dash-led mono label and one sentence that says what the number means.

**Markup**: `<div class="rs-stat"><p class="rs-stat__value">12%</p><span class="rs-stat__label rs-meta rs-meta--ink">MoM growth</span><p class="rs-stat__body">…</p></div>`. Use `rs-stat__value--ink` for every stat after the first.

**Rules**
- Only one stat per view is in `signal`; the others are `ink`.
- Numbers are short: 2–4 characters plus a unit (`12%`, `8.4M`, `23K`, `28`). Shorten with K and M rather than shrinking the type.
- Always pair the number with a meaning sentence (`small`, ≤36ch). A number without a sentence is decoration.
- Tabular figures are on by default.
