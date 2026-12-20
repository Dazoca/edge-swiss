# Leaderboard

A ranked table with mono rank numbers, a thin progress bar toward a target and tabular figures; the leader gets a cobalt node and bar, the viewer's own row is tinted.

**Markup**: `<table class="rs-board">` with rows `<tr class="lead">` (first place) and `<tr class="me">` (the viewer). Rank cell `class="rk"`, figures `class="n"`, progress `<div class="rs-bar"><i style="width:70%"></i></div>`.

**Rules**
- Show the top 3 to 10 plus the viewer's own row, even when they rank lower.
- Only the leader carries colour (cobalt); everyone else is ink.
- Name the target and the prize in the header row.
- Use handles or first names only; never show phone numbers, emails or ID numbers.
