# Spec, phase 1: what Sigrid gains for Daodan, as decided so far

Part of the map «Daodan's viewer on Sigrid» (`map.md`). Phase 1 builds in Sigrid what is decided: the layout and text
components with the check that an app writes no class, the registry of commands and keys, F6 between the regions, and
the graph. The other items of the map (theme, file tree, messages and waiting, reading parts, inspector stack, steps,
small parts, narrow frame) are decided while this is built, and get a spec of their own.

## Problem Statement

The owner's apps should have no interface code of their own: every control, layout and colour comes from one shared
system. Daodan's viewer is the first app to move from Imago to Sigrid, and Sigrid lacks what an app needs to write no
class at all (layout and text), what makes an app's commands and keys work without wiring (a registry, F6 between
regions, the list of keys in the foot), and the directed graph at the centre of Daodan's map. Today an app would fill
these gaps with its own markup and classes, and nothing would tell it that it did.

## Solution

Sigrid gains nine layout and text components spaced only by its own scale, and `sigrid-check` reports any class or CSS
file an app writes by hand, once the app turns the rule on. Sigrid gains a registry: an app declares each command once, with any key and a condition,
and the palette, the keys and a list of the keys that work now all read it; Ctrl+K is built in; the frame moves the
focus between its regions with F6. Sigrid gains a graph in an entry of its own that draws a laid-out scene, is chosen
from and moved through with the keys, pans and zooms, and opens groups in place; the app computes the layout.

## User Stories

1. As an app author, I want a vertical pile of parts with a gap from the scale, so that I lay out a column without a class.
2. As an app author, I want a row that wraps, with a gap and an alignment, so that buttons and fields sit side by side without a class.
3. As an app author, I want an automatic grid with a minimum column width, so that tiles reflow with the window.
4. As an app author, I want two groups at the two ends of a row (a heading and its action), so that a title and what acts on it sit apart without a class. (Corrected on 2026-11-23 from «a main column with a side column»: Imago's `im-split`, as Daodan uses it, is this; a page and its aside are a `Grid`.)
5. As an app author, I want a spacer, so that what follows it goes to the end of the row.
6. As an app author, I want a section with a heading and its icon (R6), so that a page's parts are named and anchored for the eye.
7. As an app author, I want an area that scrolls inside a bounded height, so that a long list does not push the page.
8. As an app author, I want a page body with Sigrid's maximum width and margins, so that every app's content sits alike.
9. As an app author, I want text that is muted, a caption or a kicker, so that I set the weight of a line without a class.
10. As an app author, I want spaces named only by the scale (`xs` to `xl`), so that I cannot write a size off the grid.
11. As a maintainer, I want `sigrid-check` to report every class written by hand and every CSS file of an app, so that "no interface code of its own" is checked by CI and not by a person (the app turns the rule on in its configuration).
12. As a maintainer, I want an exception to that rule to need a reason in a comment, so that each one is visible and argued.
13. As an app author, I want to declare a command once, near the state it acts on, with a title, a group, a key and a condition, so that I write no list for the palette and no key handler.
14. As a user, I want every available command in the palette, under its group, with its key shown, so that I find what the app can do and learn its keys.
15. As a user, I want a command's key to work anywhere in the window, so that I act without the mouse.
16. As a user, I want keys not to fire while I type in a field, so that typing a letter never runs a command.
17. As a user, I want a command that is not available now neither to run nor to show, so that the palette never offers what cannot happen.
18. As a user on a Mac, I want keys written with Cmd, so that the hints match my keyboard.
19. As a user, I want Ctrl+K to open the palette in every app, so that the way in is the same everywhere.
20. As a user, I want the window's foot to list the keys that work now, so that I see what I can press.
21. As a user on a phone, I want no key hints, so that the foot keeps its room (R5).
22. As a keyboard user, I want F6 and Shift+F6 to move between the title bar, the sidebar, the content and the inspector, so that I cross the window in one press.
23. As a user of Daodan's map, I want the graph drawn where the app laid it out, with nodes, edges and their labels, so that I read the system's structure.
24. As an app author, I want the graph laid out for me when I give no places, and on my places, sizes and edge routes when I give them, so that an app with its own layout engine keeps it.
25. As a user, I want every node of a graph in sight, with nothing that closes, so that calls, imports and data links are not read as a tree.
26. As a keyboard user, I want the arrows to move along the edges, Home and End to the first and last node, Enter to choose, so that the graph works without a mouse.
27. As a user, I want to open a node with a double press or its › button, the app deciding what opening does, so that I go deeper where the app leads.
28. As a user, I want to zoom with +, − and 0, so that the keys work as the controls do.
29. As a user, I want highlighted and dimmed nodes, an «external» word on external nodes, and dashed, labelled edges in tones that are not the accent at rest, so that a flow stands out within Sigrid's rules (R2, R4).
30. As a user, I want a ring of nodes that no root reaches drawn like the rest, so that no part of a graph goes missing.

## Implementation Decisions

- Layout and text: nine components in the main entry: `Column` (first named `Stack`, a name the toolkit keeps out as an app's concept), `Cluster`, `Grid`, `Split`, `Spacer`, `Section`,
  `ScrollArea`, `Page`, `Text`. Gaps and paddings are props named by the scale (`xs` 4, `sm` 8, `md` 12, `lg` 16,
  `xl` 24); no prop takes a pixel or a free class. `Grid` takes a minimum column width from a short closed set.
  `Section` takes a heading, its level and its icon. `Text` takes a variant (muted, caption, kicker) and renders an
  inline or a block element as asked. Each is documented in `DESIGN.md` and the README, listed in the agents' catalogue
  and shown in the showcase.
- The check: `sigrid-check` gains a rule, `own-class`, off by default and turned on by an app in its `sigrid-check.config.json` (the owner's amendment of 2026-11-23: on for every app once the toolkit has the missing parts and its starter examples write no class), that reports a `className` or `class` attribute in
  a source file and a CSS file in the checked folder. The existing ignore comment, with its required reason, excepts a
  line. The toolkit's own sources are not checked by this rule.
- Commands and keys: a provider of the registry and a hook with which a component declares a command for as long as it
  is mounted: an id, a label, a group, an optional key, an optional condition, an action. Keys are written as
  combinations (`Ctrl+F`, `Escape`, `F6`, `Shift+F6`) and shown in the platform's words. One listener on the window runs
  the command of a key; keys typed into a field, an editable area or a terminal-like element that claims its keys are
  left to it, unless the command says otherwise. `CommandPalette` reads the registry when no list is passed (a passed
  list keeps working). Ctrl+K opening the palette is a command of the registry itself. A key-hints component reads the
  commands the app names and shows those available now; hidden with a coarse pointer at phone widths (R5).
- F6: `AppShell` moves the focus to the next region in the order title bar, sidebar, content, inspector (Shift+F6
  back), skipping regions that are absent or closed, always, with no prop.
- Graph (amended on 2026-11-23: Sigrid already has `GraphCanvas` in `@acaprino/sigrid/graph`, React Flow and dagre; the
  owner chose one graph and decided item 18): `GraphCanvas` gains a graph mode with nothing that closes, the arrows
  along the edges and not a tree's role; places, sizes and edge routes from the app when given (dagre otherwise), the
  view fitted again after a new layout; opening left to the app (`onOpen` on a double press or ›); flags passed on
  nodes (selection set, highlighted, dimmed, external) and on edges (label always or when active, dashed, a tone that is
  not the accent at rest), ids for parallel edges and arrowheads; +, − and 0. A node's content is fixed props (name, up
  to two more lines, icon, count of hidden ones). A ring no root reaches is drawn. Group frames wait for the App page.

## Testing Decisions

- A good test drives a public component or hook as an app would (render, press, type) and asserts what a person or a
  screen reader meets: roles, names, focus, what runs, what shows. It does not reach into internals.
- Seams: the public exports of the main entry and of `/graph`, rendered with Testing Library in jsdom, as Sigrid's
  existing tests do (prior art: the tests of `AppShell`, the sidebar, the command palette, navigation and form controls).
  For `sigrid-check`: the command run on small fixture folders, asserting its findings and exit code.
- The graph's layout and zoom geometry are not judged in jsdom (React Flow measures the page); its model, keys, choices, opening, flags and the places it is given are, through what it renders.
- Scale props: a test asserts that every spacing prop maps to the scale and that no prop accepts a free class.
- Everything runs in Sigrid's CI; nothing on the owner's machine.

## Out of Scope

- The items of the map not yet decided: Daodan's theme and its choice, the file tree, messages and waiting states, the
  reading parts (metrics, facts, timeline, legend), the inspector's stack, steps with a state each, the small parts, the
  frame of a narrow window.
- Daodan's own rewrite, its tests and its CI: later phases.
- Group frames of the graph (the App page's graph screen), with the App page. A layout engine other than dagre in Sigrid; the ONI look, glass, licence notices.

## Further Notes

- Sigrid's checkout on the owner's machine is shared with another session: commit only these files and pull with rebase
  before pushing.
- Sigrid's agents catalogue is written by a script that compiles; it cannot run on the owner's machine. Each slice writes
  it by hand to match, and CI's check of the catalogue is the judge.
