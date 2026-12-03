# 07: A graph mode with nothing that closes, opened by the app

**What to build:** an app shows a graph whose edges are not «hangs from» (calls, imports, data): every node stays in sight with no chevron, the arrows move along the edges, Home and End reach the ends, Enter chooses, a double press or the › button asks the app to open the node, and +, − and 0 zoom.

**Blocked by:** None (can start immediately).

**Status:** done (2026-11-23)

- [x] A prop chooses the graph mode; the tree mode of today is unchanged and stays the default
- [x] In the graph mode no node closes, no chevron is drawn, and the canvas is not announced as a tree
- [x] The arrows move to the neighbour along an edge in their direction; Home, End and Enter work as in the tree mode
- [x] A double press or the › button of a node calls `onOpen` with its id; nothing opens by itself
- [x] +, − and 0 zoom in, out and fit, in both modes
- [x] Tests through `GraphCanvas`; README, inventory and catalogue; CI green

## Evidence

- Commits on Sigrid's `develop`: e167436 (the graph mode, by an implementer agent), ccce440 (the test asks for the
  canvas by name; catalogue), 4bc2c5f (review fixes: `openLabel` per node, one `onOpen` per double press, keys from the
  ›, a named group with a role description instead of a second application, `aria-current`, the detail in a node's
  name and its relations described, 44px with a finger, the plus's tooltip and word, a Map by id, `FIELDS` imported,
  README), 20ebd39 (catalogue).
- CI run on 20ebd39 green, with `test/graph-mode.test.tsx` and the tree mode's tests unchanged.
- Reviews: Spec and Standards on e167436; their findings fixed in 4bc2c5f (not reviewed again).
- Left: in the tree mode the plus and the chevron are 24px with a finger and the plus has no tooltip; tree items' names
  leave out the detail; React Flow's own `application` wrapper sits between the tree and its items (a limit of the
  library); one tooltip per openable node.
- API: `GraphNode.openLabel` decides whether a node opens; words `graph.roleDescription`, `graph.addAfter`,
  `graph.leadsTo`, `graph.comesFrom`.
