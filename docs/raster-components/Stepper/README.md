# Stepper

A row of numbered steps under 2px rules that shows where someone is in a multi-step flow.

**Markup**: `<ol class="rs-steps" style="--n:4"><li class="done">01 · Done<span>Follow</span></li><li aria-current="step">02 · Now<span>Details</span></li><li>03<span>Share</span></li></ol>`.

**Rules**
- 3 to 5 steps; each label is 1–3 words.
- Done steps have an ink rule, the current step a cobalt rule and `aria-current="step"`, future steps a grey rule.
- Put the stepper above the form, never inside it.
