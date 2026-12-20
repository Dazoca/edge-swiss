# LineChart

A flat line chart: hairline gridlines, an ink baseline with mono month ticks, one series that matters drawn thick in the node colour with square markers, and its last value set large at the line's end.

**Markup**: an inline `<svg>` in `<figure class="rs-chart">`, with classes `gl` (gridline), `ax` (axis), `tk` (tick), `ln ln--main` (the series that matters), `ln` (other series, ink), `ln--alt` (dashed comparison), `pt` (6–8px square marker), `text.k` (key label), `text.v` (end value). Inside `rs-dark` the chart flips to frame colours and the main line turns lime.

**Rules**
- One main series per chart: cobalt on paper, lime on dark. Others are ink, grey or dashed.
- Label lines directly at their ends; no legend boxes.
- Square markers only at real data points, never smoothing between them: draw straight segments.
- Y axis: 3–5 gridlines with short labels (500k, 1M). X axis: 4–6 ticks.
- Say where the data comes from in the header row or a caption.
