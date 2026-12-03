# 15b: The Inspector does what its words promise (found by the port)

**What to build:** in Sigrid, the `Inspector` is «not modal: the rest of the window keeps working beside it». Found by the
reviews of ticket 16, two things break that: (a) as a drawer (under 1000px) a press outside closes it, so choosing another
thing on the canvas, or pressing the search field, closes the details and takes the focus; (b) docked, closing it by its
button or by Escape leaves the focus on a hidden button (the `body`); as a `Sheet` it goes back to what opened it.
Also (c) as a drawer it takes the focus on opening, though a selection, not a request, opened it. The owner asked that
Fable make this fix (2026-11-24).

**Blocked by:** None.

**Status:** done (2026-11-24), released in v5.0.3 or later (see below)

- [x] As a drawer it stays open on a press outside and on a selection that changes what it shows; Escape, its button and
      a swipe still close it
- [x] The focus stays where it is when it opens by a selection; closing it, docked or drawer, gives the focus back to
      where it was before it entered, or to the content
- [x] Other Sigrid sheets and the apps' own `Sheet` are unchanged; README, inventory, tests; catalogue from CI; CI green

## Review (2026-11-24)

Commit fda3108 (Fable) reviewed: not safe to release. Hard: a stale `inside` after a focused control is removed (the focus
jumps), Tab into the drawer gives a focus guard as the place to go back to; and Escape taken from fields (docked) or
from the content (drawer). Sent back to Fable with the fixes and the docs to write. `develop` is 652ee8f.

## Evidence

Commits by Fable: fda3108 (first version, released in 5.0.2 by another session, flawed), ef30384, 443e3b4, a85e626, and
51fb38d (catalogue); reviewed four times («safe to release» on a85e626). CI 45367742282 green; release PR #36.
