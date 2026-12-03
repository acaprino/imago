# The graph in Sigrid

Type: grilling (HITL). Blocked by: none.

## Question

The map page's centre is a directed graph that is panned, zoomed and chosen from with keys (Imago's `graphView`, on
`d3-zoom` and `d3-selection`; the layout is computed in Daodan with ELK and stays there). How does it enter Sigrid: as a
port of Imago's view in an entry of its own (as `/table` is), with the two d3 packages pinned and listed in
`THIRD_PARTY.md`, or in another form?

## Resolution (2026-11-23, owner, closed)

- Imago's graph view becomes a React component of Sigrid in an entry of its own (`@acaprino/sigrid/graph`, as `/table`),
  with `d3-zoom` and `d3-selection` pinned and listed in `THIRD_PARTY.md`: an app that draws no graph loads no d3.
- Every behaviour of today stays: pan and zoom, the keys (+, −, 0, Home/End, arrows along the edges), selection,
  opening with a double press or ›, dimmed and highlighted nodes, dashed and toned edges with their labels, groups that
  open in place, the focus found again after a redraw.
- Sigrid draws nodes and edges where it is told: the layout (ELK) stays in Daodan.
- Imago's graph editor stays out.
- Colours from Sigrid's tokens only; the accent on selection and highlight alone (R2).

## Reopened (2026-11-23)

Sigrid's `develop` already has `@acaprino/sigrid/graph` with `GraphCanvas` (commit ac88bf7, 10:53 UTC, from another
session): React Flow (`@xyflow/react` 13.0.2) draws, pans and zooms, dagre (`@dagrejs/dagre` 3.1.3) lays out in ranks,
branches open and close, the keyboard is a tree's, a search dims the rest, `editable` draws. The inventory did not see
it. The resolution above (port Imago's d3 view, layout left to the app) is suspended until the owner decides between
one graph in Sigrid (`GraphCanvas`, grown for Daodan) and two.

## Resolution after reopening (2026-11-23, owner, closed)

One graph in Sigrid: `GraphCanvas` (React Flow and dagre, entry `@acaprino/sigrid/graph`) grows what Daodan's two
graphs need; Imago's d3 view is not ported. What it lacks is found by «What GraphCanvas lacks for Daodan».
