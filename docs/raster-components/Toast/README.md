# Toast

A square ink message box with a small square marker: lime for confirmation, vermilion for errors.

**Markup**: `<div class="rs-toast" role="status"><div><b>Title.</b><span>One line of detail.</span></div><button aria-label="Dismiss">✕</button></div>`. Errors: add `rs-toast--error` and use `role="alert"`.

**Rules**
- Title is a short full sentence; detail says what happens next or what to do.
- One toast at a time, bottom of the screen on mobile, top-right on desktop; confirmations close themselves after 5 seconds, errors stay until dismissed.
- Never put the only copy of important information in a toast.
