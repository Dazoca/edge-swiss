# SpecTable

A two-column label/value table divided by hairlines, for product, project and deal specifications.

**Markup**: `<table class="rs-spec"><tr><th scope="row">Material</th><td>Textured wool blend</td></tr>…</table>`.

**Rules**
- Labels are single nouns (Style, Material, Edition, Timeline, Team). Values are short facts, two lines at most.
- The first row gets a `rule-strong` top rule; every row ends in a `rule` hairline.
- Uppercase, Inter 500, 15px. Keep it in a 4- or 5-column span; wider tables lose the catalogue feel.
- Put the product name above in `display-l` or `display-xl` and the primary button below at full width.
- Consumer provides the rows; the component provides only the rules and type.
