# MetaLabel

Uppercase mono metadata that indexes the page: section numbers, page counters, timestamps, brackets and tags.

**Markup**: `<span class="rs-meta">{04} About</span>`. Modifiers: `rs-meta--ink` (primary), `rs-meta--signal` (one per view). Row: wrap labels in `rs-meta-row` to spread them across a header. Live dot: `<span class="rs-dot"></span>`. Tag: `<span class="rs-tag">Commercial</span>`.

**Formats**
- Section index `{01}` · page `{N°01}` or `N°003` · counter `02 / 03` · bracket `[ Our vision ]` · time and place `15:33 JHB` · year `©2026` · coordinates `−26.2041 / 28.0473`.

**Rules**
- Default colour is `ink-muted`; set the most important label in a row to `--ink`.
- Use metadata at every corner of a poster or frame cell: it is the system's texture.
- Never more than one `--signal` label per view, and never when signal is already used elsewhere in it.
