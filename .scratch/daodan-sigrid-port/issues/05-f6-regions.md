# 05: F6 between the regions of the frame

**What to build:** in any app on `AppShell`, F6 moves the focus to the next region (title bar, sidebar, content, inspector) and Shift+F6 to the previous one, skipping the ones that are absent or closed.

**Blocked by:** None (can start immediately).

**Status:** done (2026-11-23)

- [x] F6 and Shift+F6 cycle the focus through the regions present, in order, and wrap
- [x] A region absent or closed (a shut inspector, a sidebar in a closed drawer) is skipped
- [x] Nothing for the app to write: no prop, always on
- [x] Tests through `AppShell`; docs (patterns, README) and catalogue; CI green

## Evidence

- Commits on Sigrid's `develop`: 1a04727 (F6), 0c640f8 (regions of its own frame, the notices in the round, capture),
  dd6ef44 and 5c85297 (the frame the focus is in answers, the outermost with the focus nowhere; open surfaces keep F6;
  the first place that really takes the focus; the notices' own key becomes Ark's Alt+T), with catalogue a5f98b2.
- CI run 45186392992 green, with `test/regions.test.tsx` (the round both ways, the place the user is in, a closed
  inspector, a region the frame does not have, one with nothing to focus) and the notices' test on Alt+T.
- Reviews: Spec and Standards (above). Not tested in jsdom: the inspector and the sidebar as drawers (jsdom has no
  ResizeObserver, the frame is always wide), two frames with the focus nowhere, a place hidden by a style.
- A change for every app: the notices are reached with Alt+T outside a frame (F6 before).
