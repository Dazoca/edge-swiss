# DocumentPage

An A4 page template for reports, memos, briefs and one-pagers: running meta row, a title that states the finding, a lede, a three-cell stat frame, numbered sections on the 12-column grid (number in columns 1–3, text in 4–12), and a footer with the brand and page count.

**Markup**: `<article class="rs-page">` holding, in order, `rs-page__run`, `h1.rs-page__title`, `p.rs-page__lede`, an optional `rs-frame` of Stat cells, then one `div.rs-page__cols` per section (`.side` with the mono section number, `.main` with `h2` and body), and `rs-page__foot`. Pages repeat as sibling `<article>`s; print CSS sets A4 with no margin and one page per article.

The consumer provides the brand layer's mark and name in the footer (for Edge Media, the Lockup at 14px) and the seal once, on the last page.

**Rules**
- Body 13/20 Inter on paper; headings Inter Tight; meta in JetBrains Mono, uppercase.
- One accent per page: cobalt on the key figure, or vermilion on one warning, never both.
- Title 44px, at most three lines, stating the finding, not the topic.
- Every figure carries unit, period and source; placeholders stay in [brackets] until filled.
- Cards are never rounded or boxed: group with the ruled Frame or hairlines.
- For a slide deck use the Edge Media deck template (Slides) built on the same rules.
