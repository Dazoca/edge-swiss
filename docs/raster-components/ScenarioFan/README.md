# ScenarioFan

A forecast chart that shows the planning case as a solid line inside a grey band running from the low case to the high case, with each case labelled at its end.

**Markup**: as LineChart, plus `band` (the range from Stress to Upside, filled `paper-sunk`) and two `ln ln--alt` dashed edges. The Base line is `ln ln--main` with square markers at each modelled checkpoint.

**Rules**
- Always three cases, labelled at the right edge with their final value: high, planning (in the node colour), low.
- The band is flat `paper-sunk`, never a tint or gradient of an accent.
- Plot only modelled checkpoints and join them with straight lines; mark anything estimated in the caption.
- Use it wherever a plan has a Base, Upside and Stress case: audience, revenue, cash.
