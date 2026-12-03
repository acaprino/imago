# Spec, phase 2: the four parts Sigrid still lacks for Daodan

Part of the map «Daodan's viewer on Sigrid» (`map.md`). Phase 2 builds in Sigrid only what the owner's one-look rule
lets in (2026-11-23): a part that a function needs and that no component of Sigrid gives. After the filter of items
05–12 and 19, four remain: a tree of rows, the commands that choose light, dark or the system's scheme, a message that
stays in the page, and the key of a graph's lines. Everything else Daodan does with the parts Sigrid has (each item
says which). Phase 3 is the port of Daodan's two pages.

## Problem Statement

Every app of the suite has Sigrid's look and takes every part from it; an app that meets a need with no part would
have to draw one of its own, which the rule forbids. Daodan meets four such needs, and so do other apps: Shinatama's
mock draws a file tree by hand, every app lets the person choose a light or a dark look, every app has a failure or a
warning that must stay in sight, and every graph with lines of several kinds needs a key. Sigrid has no tree of rows
(the tree mode of `GraphCanvas` is a graph), no choice of the scheme outside its showcase, no message that stays
(`Toasts` go away, `Empty` is an empty view) and no key of the lines.

## Solution

- `Tree`: a list of nested rows on Ark UI's `TreeView`, for files, folders and any hierarchy: names, icons, a short
  fact, branches that load their children when opened, one choice, and a field that filters it.
- The scheme's commands: light, dark and the system's are three commands of the registry, given by Sigrid to every app,
  that apply the choice at once and keep it where the app says.
- `Note`: a message that stays in the page, in one of four tones, said with an icon and a word, announced when it
  matters.
- `GraphLegend`: the key of a graph's lines, each sample drawn by the same definitions `GraphCanvas` draws with.

## User Stories

1. As a user, I want to open and close the branches of a tree with the arrows, so that I move through folders without the mouse.
2. As a user, I want to type the first letters of a name in the tree, so that I reach it at once.
3. As a user, I want to filter the tree by name, with the branches of what is found opened, so that I find a file in a large project.
4. As a user, I want the branches I opened to stay open when I clear the filter, so that I do not lose my place.
5. As a user, I want a branch to say that it is loading its children, and to say it if loading failed, so that I am never left before an empty branch.
6. As a user of a screen reader, I want each row to say its name, its level, whether it is open and whether it is chosen, so that the tree reads as a tree.
7. As an app author, I want to give the tree its nodes, an icon of the user's pack and a short fact per node, and a function that loads a branch's children, so that I write no tree of my own.
8. As a user, I want to choose light, dark or the system's look from the palette, with the one in use marked, so that the app looks as I want.
9. As a user, I want the system's look to follow my system when it changes, so that the app turns dark with the evening.
10. As a user, I want my choice kept between visits and shared by the pages of one app, so that I choose once.
11. As an app author, I want to say only where the choice is kept, so that I write no commands and no theme code.
12. As a user, I want a failure, a warning, a success or a note that stays in the page until its cause is gone, with its tone said in a word, so that I do not miss it and do not read it by colour alone.
13. As a user of a screen reader, I want an error or a warning announced when it appears, so that I hear it without looking for it.
14. As an app author, I want a message with a title, its text, an optional list and its actions, so that I explain a failure and offer what to do.
15. As a user, I want a key under a graph that shows each kind of line with its word and how many there are, so that I read what a dashed or a coloured line means.
16. As a maintainer, I want the key drawn from the same definitions as the lines, so that the key and the graph cannot part.

## Implementation Decisions

- `Tree` in the main entry, on Ark UI's `TreeView` (5.39.3, already a dependency): Ark's behaviour (arrows, Home, End,
  type-ahead, `*` and the open state, lazy children), the form in Park UI's manner with Sigrid's tokens and density
  (the row height, 44px with a finger, the indent on the 4px grid). Generic: a node has an id, a name, an optional icon
  (a name of Sigrid's icons, drawn in the user's pack), an optional short fact at the end in tabular figures, and either
  children or a flag that it has some to load. One chosen node, controlled or not. An optional search field filters by
  name: what is found is shown with the branches that lead to it opened, and what the person opened stays open when the
  filter is cleared. A branch that loads says so in words; one that failed says so and can be tried again. Words through
  `useWords`. It shares no code with `GraphCanvas`.
- The scheme's commands: Sigrid gives a hook or a prop of `CommandsProvider` (the implementer chooses the smaller form)
  that declares three commands in the registry, in a group of their own («Look» in English words): light, dark, the
  system's; the one in use is marked in the palette; choosing one applies the theme with the app's theme and the chosen
  scheme at once. The app passes its theme and the key under which the choice is kept in the browser's storage; two
  pages with the same key share it, and the system's choice follows `prefers-color-scheme` live. The choice is read
  before the first paint where it can be, so a page does not flash the other scheme. Words through `useWords`.
- `Note` in the main entry: four tones (info, success, warning, error) from the toolkit's status tokens, each with its
  icon and a word read with it, never colour alone (R2: no accent); a title, a body, an optional list and optional
  actions (R3: no solid button but the one primary of its screen). An error or a warning is announced when it appears,
  the others are not. It stays until the app removes it: no close button. The form of Park UI's Alert, under R4 (a
  border or a shadow, never both).
- `GraphLegend` in the `/graph` entry: a list of entries, each a kind of line (its style and tone as `GraphCanvas`
  takes them), its word and an optional count (`Count`). The sample of each entry is drawn by the same definitions
  `GraphCanvas` uses for its lines (one module both import), so a change to a line changes its key. It wraps on a
  narrow window and is a list for screen readers.
- Each part is documented in the README and `docs/component-inventory.md` (DESIGN.md is at its size limit: a rule it
  needs is written where the inventory says), listed in the agents' catalogue (`agents/` from the CI artifact), shown
  in the showcase, and covered by `sigrid-check`.

## Testing Decisions

- Tests drive the public components only, in jsdom, through the roles and names a person or a screen reader meets
  (`getByRole('tree')`, `treeitem`, `alert`, `list`), never through classes.
- `Tree`: keys (arrows, Home, End, type-ahead), one choice, lazy children with their loading and failed words, the
  filter and the open branches kept, the ARIA of rows (level, expanded, selected).
- The scheme's commands: the three in the palette with the one in use marked, a choice applied and kept under the
  app's key, a second provider reading the same key, the system's choice following a changed media query.
- `Note`: each tone with its word, error and warning announced and the others not, actions, the list.
- `GraphLegend`: each entry's word, count and sample, and one check that the sample takes its stroke from the module
  `GraphCanvas` draws with.
- Prior art: `test/commands.test.tsx`, `test/graph-mode.test.tsx`, `test/key-hints.test.tsx`. Nothing runs on this
  machine: CI runs every test.

## Out of Scope

- A virtual tree (thousands of open rows at once), dragging in the tree, several chosen rows, checkboxes in the tree.
- A visible control for the scheme (a switch in a bar): the owner chose the palette's commands.
- A `Note` that the person closes; a skeleton; a panel that waits (`Progress` with no value and `Empty` do it).
- A key of the nodes of a graph (only the lines).
- Daodan's port (phase 3), and any part the filter of the one-look rule dropped.

## Further Notes

- Shinatama's mock (`showcase/shinatama.tsx`) draws a file tree by hand with the note «GAP: a file tree»: once `Tree`
  is released, the mock takes it, as the rule asks.
- The four tickets are independent; they touch the same shared files (`src/index.ts`, `src/words.tsx`, the README, the
  inventory, the catalogue), so they are built one after the other.
