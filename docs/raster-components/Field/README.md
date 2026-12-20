# Field

Square form controls: text input, select, checkbox and radio, each with a mono label above, a hint or error below, and a visible focus ring.

**Markup**: `<div class="rs-field"><label for="name">Full name</label><input class="rs-input" id="name"><span class="rs-field__hint">…</span></div>`. Select: `<select class="rs-select">`. Choice: `<label class="rs-check"><input type="checkbox">Text</label>` (radio the same with `type="radio"`). Error: `aria-invalid="true"` on the input plus `<span class="rs-field__error">`.

**Rules**
- Inputs are 48px tall, 16px text (no zoom on phones), square, 1px ink border on `paper-raised`.
- Labels are uppercase mono, always visible; placeholders are examples, never the label.
- Errors say what to do ("Enter all 10 digits"), in `signal-ink`, under the field.
- One primary button per form, ink, with a verb ("Join free", "Enter now").
- Consent checkboxes are never pre-ticked in production; the preview shows the checked state only.
