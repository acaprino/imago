# Map: Daodan's viewer on Sigrid

## Destination

Both pages of Daodan's viewer (the map, `viewer/src`, and the App, `viewer/app`) run on a released Sigrid with no
`@acaprino/imago` dependency and no UI code of their own (no CSS, no classes of their own: Sigrid's components and
tokens only), `sigrid-check` in Daodan's CI in place of `imago-check`, the same functions and Italian words as today,
less what the list of `spec-phase-3.md` changes or drops under the one-look rule,
and Daodan's CI green (tests, rewritten UI tests, built pages taken from the CI artifact). Agreed with the owner on
2026-11-23.

**The owner's rule (2026-11-23), above every item:** every app of the suite (Daodan, Xiox, Shinatama, Mukade, Muro) has
the same look and feel: the same surfaces, shadows, spacing and parts for the same need (a file tree is the same
`Tree` everywhere). What differs is the layout, which follows the app's functions, the accent and the icon. An app
adapts to Sigrid; Sigrid changes only where a component or primitive that a function needs is really missing (as the
file tree was), never to keep an app's look from Imago.

## ARCHITECTURE, corrected by the owner (2026-11-24)

«imago è la shell base stile xiox like, che usa sigrid sapientemente, ed è la base di shinatama, daodan, muro, mukade ecc». Not retired. The
earlier reading («migrate Imago to Sigrid» = retire Imago) was the coordinator's error. Layers: Sigrid = components and theme
engine; Imago = the base shell in Xiox's style, built WITH Sigrid (window through the crate `imago-shell`, title bar, frame,
commands, palette, theme, notices, look); apps = only their screens. The Xiox look is Imago's theme preset on Sigrid's engine
(Ethel and Qamille do not change). Consequences: the frame Daodan writes in its two `main.tsx` moves into Imago; the Tauri
window of Daodan is Imago's; the rules written in eight repositories on 2026-11-23 («until ported from Imago to Sigrid…») must be
corrected; the merge of `port-sigrid` into Daodan's `develop` is on hold until the base is right. Studies retargeted: `look/` and
`tauri/` (with `spec-imago-shell.md`).

## LOOK, approved by the owner (2026-11-24, answer «ok» to «sì a tutto» / «ok regole»)

The five decisions of `look/questions.md`, all as recommended: boxed keys (preset only); the chosen row keeps the accent bar;
Xiox's blue slate with the Balanced tone; compact density and soft radii for every Imago app (reverses «Daodan uses normal
density», item 05); badges with a tone and a dot, and 3:1 borders on fields and outline buttons. The hooks in Sigrid are off by
default: Ethel and Qamille do not change. The rule «Imago is the base shell» is on `develop` of Daodan, Xiox, Shinatama, Mukade,
Muro, Sigrid and Imago, and on `port-sigrid`. Sigrid is at 6.0.0 (`port-sigrid` and Muro are on it). Shell decision 1 = B: Imago's old side is
deleted now, the apps on it stay on v0.4.1 without fixes until rewritten. Shell decisions 2 to 5: as
recommended (`tauri/spec-imago-shell.md`). Still open: the five of `tauri/questions.md` (Daodan's window). `port-sigrid` b20c05835 is green in CI.

## NO COMPATIBILITY (the owner, 2026-11-24)

«nessuno li usa, è wip nostro tutto quanto»: the apps are unreleased work in progress. No aliases, deprecations, migration tables or
caution for pinned versions. The proposed line «Imago stays at v0.4.1» in the apps' rules: refused («no ignora»). Pushing to
`main`, releases and the merge of `port-sigrid` stay the owner's.

State: Sigrid 6.2.0 is released with the four hooks (`theme-hooks` merged and deleted). Imago `shell-on-sigrid` (I9 + skeleton) green at 84d1434,
not merged; `shell-react` (I2 + I3, from it, worktree D:/Projects/imago-page) and `shell-plugin` (I1, worktree D:/Projects/imago-crate) done and green at 88e26c7, being merged into `shell-react`;
Daodan `port-sigrid` at 2fcf11edd: the 13 review findings fixed, develop merged, Viewer CI green; its Python tests were not run (Modal). The merge of the two Imago branches: `tauri/integration-shell.md`.

## TABS, decided by the owner (2026-11-24): variant B of `look/tabs.html`

«le tab sono ancora molto diverse … ed è ciò che rendeva moderno e figo xiox». The tabs of the bar and the segmented filters take Xiox's shape
(weight 500 and muted / 700 and ink, line that grows from the middle, segment with the accent at 16% and a 55% border) and the whole of
Imago takes Segoe UI (Windows' own), reversing «Sigrid's fonts» of `look/proposal.md` 3.4. The status strip grows to 40px. All opt-in hooks in
Sigrid (Fable, `theme-tabs`); the preset sets them; Ethel and Qamille do not change. `shell-react` takes them with the next Sigrid release.

## MOTION and DETAILS, decided by the owner (2026-11-24)

Imago turns Sigrid's motion on for the whole suite (off by itself under reduced motion). The last differences from Xiox (blue-gray muted ink,
segment corners and track, 14px strip text, quiet «Commands» button) are closed: Fable on Sigrid `theme-details`, opt-in, then the
preset. Sigrid is at 6.4.0 (another session released it with our tabs, its own icon set in place of Lucide and `Cell`; the owner
chose to release all of it). Imago `shell-react` is at f495028, green, with the plugin merged and proved on a real WebView2.
Daodan `port-sigrid` waits. Python tests of Daodan on Modal: «dopo» (before the merge).

## STANDING OK (the owner, 2026-11-24): «Sì x tutto»

To the question on Sigrid's small releases for the look and the shell: the coordinator may publish them alone (CI green, contents
reviewed). Read as: Sigrid's releases for this effort. Others' unreviewed work on Sigrid's develop is still said first. Releases of
Imago, Daodan and the apps, and the merge of `port-sigrid`, are asked apart.

Imago develop is e5060f0: the old side gone, the plugin crate, the React shell, the Xiox preset on Sigrid 6.5.0, motion on, the sidebar
that collapses. Owner's two notes on the real window (2026-11-24): the line of the chosen tab touches the content sheet (fix: Sigrid
`tab-line`, bar 46px, 3px of ground); text is drawn with ClearType where Xiox's was grayscale (fix: `shell-polish`, crate argument).

## LOOK ACCEPTED on the real window (the owner, 2026-11-25: «bellissima»)

Imago develop is 833ac74 (Sigrid 6.5.1, tab line clear of the sheet, gray text in the crate), Verify and demo green (45571486243). The work branches
are merged and deleted. Imago **v1.0.0** is released (PR #11, asset acaprino-imago-1.0.0.tgz). Running: `daodan-shell` (D6 + D3, branch `port-sigrid`,
worktree D:/Projects/daodan-port) and `daodan-desktop` (D1 + D2 + D4, branch `desktop`, worktree D:/Projects/daodan-desktop). Then D5, D7 (the owner's release).
Daodan's Python tests on Modal: still «dopo», before its merge.

## DAODAN STOPPED by the owner (2026-11-25: «fermiamoci qui con daodan»)

On Daodan's develop (main checkout only, the worktrees were removed by the owner): the viewer on Sigrid 6.6.0 and Imago 1.0.1, the Tauri window with its
start page, the analysis as a step process (fe225a029; Viewer 45600952494 and Desktop 45600952527 green; Python suite on Modal green at 00b5b7f39,
before the start page and the steps). Released meanwhile: Sigrid 6.5.2, 6.6.0; Imago 1.0.0, 1.0.1.

Why (the owner): «molto dipende dalle specifiche dell'engine che sono ancora wip». So what follows the engine (when the analysis starts, the phases,
retry of a phase, what the synthesis says) waits for those specs; do not resume it before the owner says so.

Open, not started: (1) when the analysis starts: A after the Pre-mappa (recommended; server change) or B at once (today); (2) the window closed cleanly
5 to 10 s after two launches by the coordinator: the owner or a defect, not known; (3) browser storage can be lost at a quick close (zoom, sidebar, screen): keep it in
the window, once, in Imago; (4) the green «Contesto pronto» badge when the analysis failed; «Riprova» only for the call graph; 390px path; English Windows errors;
(5) D7, the release of Daodan; (6) Muro on Imago.

## Notes

- Nothing is compiled, built, linted or tested on this machine (the owner's rule, in the AGENTS.md of Imago, Sigrid's
  machine and Daodan): write code and tests, push to `develop`, read the CI run.
- Sigrid's checkout `D:\Projects\sigrid` is shared with another active session: commit only this effort's files, pull
  with rebase before pushing. Sigrid's `agents/catalog.json` is written by `npm run agents` (tsc + esbuild): it cannot
  be run here; mirror it by hand and let `agents --check` in CI verify it.
- Daodan's built pages (`daodan/assets/viewer`, `daodan/assets/app`) are committed; when they differ, the Viewer
  workflow keeps them as the artifact `built-assets`, which is downloaded and committed.
- A missing part goes into Sigrid, never into Daodan (Q2 of the destination).
- Owner, 2026-11-23 («ok impl»): execution is carried into this map. What is decided is specified and built in Sigrid
  while the other items are decided.
- Sigrid v3.3.8 (released 2026-11-23, assets `acaprino-sigrid-3.3.8.tgz`, `manifest.json`, `SHA256SUMS`) already holds
  `NavItem`'s second line and row actions and the Shinatama example.
- Sigrid v3.3.9 (2026-11-23) changes only the focus ring of fields: nothing on this map's gaps.
- Grilling items: use the grilling and domain-modeling methods. Every item is answered by the owner.
- Facts found so far: the map page is React (1,100 lines); the App page is plain JavaScript (1,257 lines) on Imago's
  string renderers (shell frame, file tree, inspector, steps, segmented control, metric, confirm, graph legend,
  progress, text field, tab navigation, roving focus). Imago's graph uses `d3-zoom` and `d3-selection`.

## Decisions so far

- Destination (2026-11-23): both pages; no UI code of their own; `sigrid-check` in CI; done when Daodan's CI is green on a
  Sigrid release made by the owner.
- [What each page uses and what Sigrid has](items/01-inventory.md): 127 items, 51 covered, 22 by tokens, 29 partial, 25
  gaps; the largest gaps are the graph, the file tree and the note.
- [The graph in Sigrid](items/03-graph.md): one graph, Sigrid's `GraphCanvas` (React Flow and dagre), grown for Daodan;
  Imago's d3 view is not ported.
- [What GraphCanvas lacks for Daodan](items/17-graphcanvas-gaps.md): a graph model with no collapse, places from the app,
  flags on nodes and edges, group frames, small keys and arrows; a ring no root reaches is never drawn (a defect).
- [GraphCanvas for Daodan: places, model, opening, drawing](items/18-graphcanvas-for-daodan.md): dagre or the app's
  places; a graph mode with nothing that closes; opening is the app's; R2 and R4 kept; fixed node props.
- Slices of the graph approved by the owner (2026-11-23): 06 the ring, 07 the graph mode, 08 flags, 09 the app's places;
  order 04, 05, then 06, 07, 09, 08.
- Phase 1 done (2026-11-23): slices 01–09 on Sigrid's `develop`; 01–07 and 09 released (v4.2.0, v4.3.0), 08 in the next
  release.
- [Daodan's colour and the choice of theme](items/05-theme.md): `colorTheme` from `#006398`; light, dark and system as
  commands Sigrid gives every app; today's storage keys; normal density.
- [The file tree in Sigrid](items/06-file-tree.md): a generic `Tree` on Ark UI's `TreeView`, with its own filter, in the
  main entry.
- [Messages, waiting and empty states in Sigrid](items/07-messages-waiting.md): `Note` (four tones) and `PanelState`
  (empty, skeleton after 300ms, failed with Retry); no spinner.
- [Measures, facts, timeline and legend in Sigrid](items/08-reading-parts.md): `Metric`, `Facts`, `Timeline` with no side
  line, `GraphLegend` in `/graph`.
- Items 09–12 decided by Fable on the owner's instruction (2026-11-23), each with its reasons in the item, open to the
  owner's correction: [the inspector's views](items/09-inspector-stack.md) (`views`, `onBack`, Escape back one view, no
  guard: the app holds closing while it asks); [steps](items/10-steps.md) (`Steps` grows: a status per step, `select="any"`,
  `unavailable` with its reason in words); [small parts](items/11-small-parts.md) (`pressed` and `wrap` on rows, `Badge`
  `status`, `StatusDot`, `FileButton` on Ark, `Disclosure` on Base UI; icons through `IconPackProvider`); [the narrow
  frame](items/12-narrow-frame.md) (`ToolbarTabs` folds into a menu named by the view, `SidebarDetail`, `Card`, `PageTitle`;
  the filter row is `Cluster` and `FormField`).
- Filter by the owner's one-look rule (2026-11-23, on the owner's «sì», above the decisions of items 07–12 where they
  differ): Sigrid gets only what a function needs and no part has — `Tree`, the theme commands (no part chooses light,
  dark or the system's), `Note`, `GraphLegend`. Everything else is dropped and Daodan adapts to the parts Sigrid has:
  `PanelState`, the skeleton, `Metric`, `Facts`, `Timeline`, the inspector's stack, steps with a state each, `Badge`
  tones, `StatusDot`, `FileButton`, `Disclosure`, the folding tabs, `SidebarDetail`, `Card`, `PageTitle`, and the parts
  of [item 19](items/19-uncovered-parts.md). Each item says what takes its place.
- One look for a failure (2026-11-24, after the review of `Note`): `Note` error with «Retry», the circled X everywhere;
  `Empty` only for «nothing here» ([item 07](items/07-messages-waiting.md), amended).
- Phase 2 (Sigrid's four parts): [spec](spec-phase-2.md), tickets [10 Tree](issues/10-tree.md), [11 the scheme's
  commands](issues/11-scheme-commands.md), [12 Note](issues/12-note.md), [13 GraphLegend](issues/13-graph-legend.md),
  built one after the other; approved by the owner («ok impl», 2026-11-23). Phase 3: Daodan's port.
- Phase 2 done (2026-11-24): tickets 10 `Tree`, 11 the scheme's commands, 12 `Note` (with one look for a failure), 13
  `GraphLegend` and 14 one icon set, on Sigrid's `develop` with CI green (aef20b5). Not released: the release is
  `release:major` (14 removes names), and Ethel and Qamille drop the pack choice before or with it.
- Sigrid v5.0.0 released (2026-11-24): phase 2 is in it. It also adds parts made by other sessions that take the place
  of some replacements of the filter, read in the source of v5.0.0: `Card` (surfaces, no border; not for every group),
  `Heading` (titles and kickers), `Dot` (a state, never alone), `DescriptionList` (the facts of one thing),
  `Disclosure`, `Separator`, `SettingRow`, `SidebarRow`, `DrawerButton`, `ContentSplit`; `ItemRow` takes a control and
  facts. For Daodan: name and value pairs are `DescriptionList` (not `Table`), a disclosure is `Disclosure`, a page
  heading may be `Heading`, a panel stays `Panel`. `usePageDrop` left the exports.
- Phase 3: [spec](spec-phase-3.md), tickets [15](issues/15-sigrid-graph-fill-icons.md) (Sigrid: `GraphCanvas` `fill` and
  icon names, then an owner release 5.1.0) to [24](issues/24-daodan-merge.md), approved by the owner («ok impl», 2026-11-24) with
  the list of what changes and what goes. Branch `port-sigrid` of Daodan, draft PR to `develop`.
- Ticket 15 released in Sigrid v5.0.1 (another session, 2026-11-24); ticket 17 may use it. Ticket 15b (the Inspector) is for the
  next release; the owner authorised it (2026-11-24) when CI and the review are green.
- The graph engine (the owner, 2026-11-24, over Cytoscape.js which they suggested): React Flow stays, its ready-made features are
  turned on. Tickets [25](issues/25-sigrid-graph-open-move-animate.md) (Sigrid, by Fable) and [26](issues/26-daodan-graph-in-place.md)
  (Daodan): groups open in place, things move, motion after a gesture. This replaces «no frames» of the filter.
- Sigrid 5.0.3 released (the Inspector, corrected). Tickets 17 (graph) done on the branch, 18 (session) done, 19 running.
- The owner (2026-11-24): «la gui nativa di daodan non è rispettosa dello stile xiox», «ha ancora un frame nativo». Two decisions: (1) Daodan becomes a
  Tauri app with a window of its own (Sigrid's title bar), after the port's merge; (2) the look of Sigrid follows Xiox (light and
  dark, dark by default), for the whole suite, shown to the owner as a comparison to approve before any change in Sigrid.
  Work: `look/` (proposal) and `tauri/` (spec).
- [One icon set](issues/14-one-icon-set.md) (the owner, 2026-11-23): Sigrid has one icon set of its own, Lucide; the
  other five packs, the person's choice of a pack and an app's own icons go. An app's «icon» in the one-look rule is its
  own mark, not the icons of its interface. A major release; Ethel and Qamille adapt.
  Daodan's icons (item 11 said «through `IconPackProvider`», which is gone): folder, folderOpen and file are Sigrid's
  (ticket 10), the arrows and the document map to names Sigrid has; `branch`, `code`, `external`, `graph` and `layers`
  are added to Sigrid's names in the port, when a screen needs them.
- [How Daodan receives Sigrid](items/02-consumption.md): the release `.tgz` by URL, `styles.css` with `applyTheme`
  before the first render; `styles.css` lacks utilities Sigrid does not use.
- [Commands and keys in Sigrid](items/04-commands-keys.md): one registry declared by the app with any key, the palette
  and a foot list of keys read from it, F6 between regions built into `AppShell`, Ctrl+K built in.
- [Tailwind in Daodan, or Sigrid's components alone](items/13-tailwind-or-components.md): everything in Sigrid; Daodan
  writes no class, compiles no Tailwind and imports Sigrid's `styles.css`.
- [Layout and text components in Sigrid](items/15-layout-components.md): nine components on Sigrid's spacing scale, in the
  main entry, and a `sigrid-check` rule against classes and CSS of an app's own.

## Not yet specified

- GraphCanvas against Daodan's two diagrams (found by the review of slice 08), under the one-look rule: Daodan adapts
  (a flow is `steps`, the dimming and the one `detail` line are GraphCanvas's, a label is drawn or not, no group
  frames). Only a function no prop gives goes to Sigrid, found when the map page is ported. The gaps found: highlighted nodes
  without numbering a path (`steps` numbers and tints them as the selection), Daodan's dimming (everything off the
  flow; a selection alone dims the lines), two more lines on a node, a mark and a stack row (the App page), labels that
  live only in a tooltip, the App page's group frames, parallel lines without routes drawn apart. To be settled when
  the map page is ported, against the real scene it passes.
- A flaky test seen in CI on 2026-11-23: `test/calendar.test.tsx` «Space on a day chooses it too» failed once (run
  45210169491) and passed on the next run with nothing changed: timing of the focus after ArrowRight.
- When `own-class` becomes the default of `sigrid-check` for every app: after Sigrid has the missing parts and its
  starter examples (`agents/examples`, written by the showcase's app editor) are written without classes.
- How Daodan's UI tests (`test/browser.mjs`, 71 `im-` selectors) find the parts once the markup is Sigrid's: the test
  seams, agreed in the spec.
- How many Sigrid releases the port needs and in which order: waits on the component list.
- Daodan's AGENTS.md and CLAUDE.md lines for the interface: their Sigrid form.

## Out of scope

- The ONI look and the glass: not in Sigrid, not wanted (destination Q3).
- Retiring Imago, and the other four apps (Shinatama, Xiox, Mukade, Muro): another effort.
- Daodan's server and its API: the port changes the pages, not what they call.
- [Sigrid's look after Xiox and Muro](items/16-sigrid-look.md): an effort of its own after phase 1 (owner, 2026-11-23):
  it changes every app on Sigrid.
- [Licence notices of the built pages](items/14-licences.md): set aside by the owner on 2026-11-23 («per adesso»); the
  finding (Sigrid's release should ship the notices it bundles and the fonts' OFL text) waits for a later effort.

## Items

| Item | Type | Blocked by |
|---|---|---|
