# 26: Daodan's map opens groups in place, moves and animates

**What to build:** on Sigrid's release of ticket 25: ELK lays the open groups out nested (`hierarchyHandling`), the
map's `›` opens and closes a group in place (`toggleGroup`, already in the state), «Entra» (go inside) stays in the
inspector's footer, in the element's control and in a command, things move and «Riordina» puts the layout back, the
motion is on (the toolkit's `animated`), the flow's own lines are `GraphEdge.path`. Also the review of ticket 17: the
wait is said live (`role="status"`), the flow or the choice is brought in view on a new layout, the test's private
selectors go, a browser test of a first double press. Spec: 12-16 as amended below.

**Blocked by:** 25 (released).

**Status:** ready-for-agent

- [ ] `›` and a press on it open and close in place; the rest stays; «Su» and «Entra» work as before
- [ ] Nested ELK layout in the worker, with its tests; things movable; the layout resettable; motion on
- [ ] The review's items of 17 fixed; CI browser test green
