# Accordion

A ruled list of uppercase rows that expand with `+`, for services, FAQs and process steps.

**Markup**: `<div class="rs-acc"><details open><summary>Planning &amp; feasibility</summary><div class="rs-acc__body"><p>…</p><img…></div></details>…</div>`. Native `<details>` gives keyboard and screen-reader support for free.

**Rules**
- Row titles are 1–4 words, Inter Tight 500, uppercase.
- The open row's marker turns to `−` in `signal-ink`; only one row should be open on load.
- The body is two columns: mono text on the left, an image or detail on the right. Text stays `ink-muted`.
- The list starts with a `rule-strong` line and each row ends in a `rule` hairline.
