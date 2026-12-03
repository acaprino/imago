# What GraphCanvas lacks for Daodan

Type: research (AFK). Blocked by: none.

## Question

Daodan draws two graphs (the map page's diagram, and the App page's build preview and graph screen with group frames),
today with Imago's `graphView` on positions computed by ELK. Sigrid's `GraphCanvas` lays out with dagre and draws with
React Flow. For each behaviour Daodan uses, does `GraphCanvas` have it, and if not, what would it take?

## Resolution (2026-11-23, closed)

Covered today: direction right or down, label and detail line, select, clear, Home and End, Enter, the zoom words.
Missing: a graph model with no collapse (today every edge is «hangs from», with chevrons, a tree's keys and role),
positions and edge routes from the app, node and edge flags passed by the app (selection set, highlight, dimmed,
dashed, tone, labels), group frames, ids for parallel edges, arrowheads, +/−/0, open on a double press: about 300 to 500
lines over today's 558. A defect for every app: a ring no root reaches is never drawn. Two premises corrected: the App
page uses no ELK (its graphs are grids laid out by hand) and the map page draws no icons on the canvas. Detail:
`research/17-graphcanvas-gaps.md`.
