# 09: The app's places, sizes and edge routes

**What to build:** an app that lays out with its own engine (Daodan with ELK) gives each node its place and size and each edge its route, and the graph draws them there; given none, it lays out with dagre as today; after a new layout the view fits the graph again.

**Blocked by:** None (can start immediately).

**Status:** done (2026-11-23, released in Sigrid v4.2.0)

- [x] Nodes with a place and a size are drawn there, with that size; edges with a route follow it
- [x] With no places the layout is dagre's, as today
- [x] A new layout fits the view; a redraw on the same layout keeps it
- [x] Tests on what is rendered (places, sizes, routes as given); README, inventory and catalogue; CI green

## Evidence

- The implementer's commit dfac453 was merged into `develop` by another session on the owner's instruction (e2d3f2e,
  e82cc04 for the README's `direction`, 0fc7950 for the catalogue) and released as Sigrid v4.2.0 (PR #29).
- What the merge kept or changed: places, sizes, routes (`Route` line) and `layoutKey` are in; only things in sight get
  a place; the view is fitted by Sigrid's own fit (`minFitZoom`, refit on resize) and a new `layoutKey` refits in the
  same draw; the test checks the fit through `setViewport`.
- A later redo of this ticket on 4.1.0 (dropping `layoutKey` for `ref.fit()`) was stopped and discarded: the released
  form stands.
- Not reviewed by this effort's reviewers; to be checked when Daodan's map uses it.
