# 06: A ring no root reaches is drawn

**What to build:** in any app, a graph whose nodes form a ring that no root reaches (A→B→A, with nothing pointing into it from outside) shows those nodes and their edges like the rest of the graph.

**Blocked by:** None (can start immediately).

**Status:** done (2026-11-23)

- [x] A graph with a ring that no root reaches renders every node of the ring and its edges
- [x] The keys reach the nodes of the ring
- [x] A test through `GraphCanvas`; CI green

## Evidence

- Commit 59085cb on Sigrid's `develop`; CI run 45183807975 green with `test/graph-ring.test.tsx` (the ring in sight
  after the rest, a thing hidden by a closed one still hidden, Down going on into the ring).
- No separate review: a fix of a few lines in `visibleGraph`, found and specified by the research of item 17.
