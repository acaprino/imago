# 25: GraphCanvas: groups opened in place, things that move, motion, and what the port's review found

**What to build:** in Sigrid's `GraphCanvas` (React Flow stays: the owner, 2026-11-24, over Cytoscape.js: the nodes are
Sigrid's components, with keyboard and screen readers; React Flow has nested nodes and dragging ready-made):
the owner saw Daodan's map and asked that `›` opens a group in place with the rest still in sight, that the things can be
moved by hand, and that motion says what changed. All are functions of every app with a graph; each is opt-in.

**Blocked by:** None. Needs a Sigrid release (minor) before ticket 26.

**Status:** in progress (2026-11-24)

- [ ] Groups in place (graph model): a thing may be a group the app opens and closes; open, it is a frame with its name,
      its › closed as a way to close it, and its things inside, placed by the app (ELK nested) or by the canvas;
      closed, it is as today; the rest of the graph stays in sight; the keyboard and screen readers know the frame
- [ ] Things that move (opt-in): drag a thing and it stays where it is put until the layout changes or the person presses
      «Reset the layout»; keys move it too (a drag is not the only way, WCAG 2.5.7)
- [ ] Motion (opt-in, `animated` or `MotionProvider`): after a gesture, things and view glide to their new places, short,
      with the toolkit's tokens; none with reduced motion
- [ ] Review of ticket 17: arrows towards a thing not drawn (pan, then focus); the first press of a double press must not
      refit the view; the focus returns to the Tab stop when the focused thing leaves; step numbers fold to «+N»;
      `GraphEdge.path` marks the path's own lines (and dims the others); a graph's words for all of these
- [ ] README, inventory, showcase, tests, catalogue from CI; CI green
