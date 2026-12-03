# 10: A tree of rows on Ark UI's TreeView

**What to build:** `Tree` in the main entry: nested rows on Ark UI's `TreeView` (arrows, Home, End, type-ahead, lazy
children), the form in Park UI's manner with Sigrid's tokens and density; nodes with a name, an icon of the user's
pack, a short fact, children or children to load; one choice; an optional field that filters by name and keeps what
the person opened. Generic, no code shared with `GraphCanvas`. Spec: `spec-phase-2.md`, stories 1–7.

**Blocked by:** None (can start immediately).

**Status:** done (2026-11-23)

- [x] The arrows open, close and move; Home and End; the first letters typed reach a row
- [x] One chosen node, controlled or not; the row says its level, open state and choice to a screen reader
- [x] A branch with children to load loads them when opened, says it is loading, says a failure and can try again
- [x] The filter shows what is found with the branches that lead to it opened; clearing it keeps what was opened
- [x] Icons by Sigrid's icon names, in the user's pack; the fact in tabular figures; 44px rows with a finger
- [x] Tests through roles and names; README, inventory, showcase; catalogue from CI; CI green

## Evidence

- Commits on Sigrid's `develop`: 1c27853 (Tree on Ark's TreeView), e6e73ad (review fixes: the rows of the toolkit from
  `rows.ts` with the chosen row's accent bar, closed branches not mounted, `folder`/`folderOpen`/`file` icons, the
  focused branch is the `treeitem` with its level and states, `query`/`onQueryChange`/`match`, the person's open
  branches kept, children loaded by the tree and tied to their node object, a second Enter ignored while loading,
  `count` with `Count`, «No results», the Sidebar's chevron), bb57cb4 (catalogue).
- CI: run 45261409211 on 1c27853 failed (a closed branch's rows mounted; catalogue); run 45271102930 on bb57cb4 green.
- Reviews: Spec and Standards on 1c27853; fixed in e6e73ad (not reviewed again). Shinatama's mock uses `Tree`.
- Left: Ark's own parts re-render on each focus move (row content memoised); an app that rebuilds `nodes` inline on
  every render drops its loaded children (the README says to build them once); a branch never loaded is not searched.
- Released in v5.0.0.
