# 08: Flags on nodes and edges, within Sigrid's rules

**What to build:** an app marks nodes as selected (several), highlighted, dimmed or external, and edges with a label (always or only when active), a dash and a tone, and the graph draws them within R2 and R4; node content is fixed props (name, up to two more lines, icon, count of hidden ones); parallel edges keep their own ids and every edge has an arrowhead.

**Blocked by:** None (can start immediately).

**Status:** done (2026-11-23)

- [x] Node flags: a selection of several, highlighted (accent), dimmed, external (an «external» word in the muted ink, no dashed border)
- [x] Edge flags: label always or when an end is chosen, dashed, a tone that is not the accent at rest; accent only on the highlighted flow
- [x] Node props: name, up to two more lines, an icon, a count of hidden ones
- [x] Two edges between the same nodes are two edges; every edge has an arrowhead
- [x] Tests; README, inventory and catalogue; CI green

## Narrowed (2026-11-23, after the owner's commits 183aa34, 4d1e43c, 8eb62e5)

The owner's own work on GraphCanvas already gives: an edge's `kind`, `label`, `style` (solid, dashed, dotted), `tone`
and `directed` (arrowhead); a numbered path (`steps`) with the selection tint, the accent on its lines and the rest
dimmed; a node's `detail`, `icon`, `color` and `openLabel`. Left for this ticket, to confirm with the owner: a selection
of several nodes (Daodan highlights every node of the chosen entity); the «external» word on an external node; the
count of hidden ones on a node in the graph mode (Daodan's closed groups); an edge label shown only when one of its ends
is chosen; two edges between the same nodes kept as two.

## Confirmed by the owner (2026-11-23, «sì 08»): acceptance criteria

- [x] A selection of several nodes: the app can mark more than one node as chosen (Daodan's entity drawn as several nodes), each with the selection tint, one of them holding the Tab stop
- [x] An external node says so in words: an «external» word in the muted ink (no dashed border, R4)
- [x] In the graph mode a node can carry the count of what it hides (Daodan's closed groups), said in its name
- [x] An edge's label can be shown only while one of its ends is chosen (or always, as today)
- [x] Two edges between the same two nodes stay two (their own ids), each with its label
- [x] Tests; README, inventory; CI green; starting from v4.2.0, the owner told first (done)

## Evidence

- Commits on Sigrid's `develop`: 1f9be08 (several chosen, external, hidden counts, labels on choice, edge ids), 83e2996
  (catalogue), a9a450e (review fixes: one announced choice and the others described, the plus on the primary, the 12px
  word, parallel lines drawn apart with an `apart` line, exact copies merged again, one accented line per step with
  its tone kept, `hiddenCount`, words on focus and on the path), 065d7f0 (catalogue).
- CI green on 065d7f0. Reviews: Spec and Standards on 1f9be08; fixed in a9a450e (not reviewed again).
- Left for the port (the map's Not yet specified): highlighted nodes without a numbered path, Daodan's dimming, two
  more lines, a mark and a stack row, tooltip-only labels, group frames; from three parallel lines their words may touch.
- Not yet released: it goes out with the next release of Sigrid.
