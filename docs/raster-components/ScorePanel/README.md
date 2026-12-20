# ScorePanel

The in-game status bar on the frame ground: three big tabular numbers divided by hairlines, the live score in lime, and a thin lime timer.

**Markup**: `<div class="rs-score"><div><span class="rs-meta">Score</span><b class="hot">1,284</b></div>…<div class="rs-timer"><i style="width:64%"></i></div></div>`.

**Rules**
- Exactly three numbers: the live one (lime), a target or best, and rank.
- The timer drains left to right; at under 10% it may switch to vermilion.
- Numbers update in place without animation under reduced motion.
