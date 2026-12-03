# 17. What GraphCanvas lacks for Daodan

Research for [items/17-graphcanvas-gaps.md](../items/17-graphcanvas-gaps.md). Read only: nothing was built, run or tested.
Every claim comes from reading the code at:

- Sigrid `develop` `1104c55`, equal to the local `origin/develop` ref (nothing was fetched). The working tree has staged changes from another session, but
  none in the files read here (`git diff HEAD` is empty for them).
- Daodan `develop` `e397df2f7`.
- Imago `develop` `6a3f77a`.

Claims marked **not verified** need a browser.

**Size scale.**

- **S** is a prop or a few lines in `GraphCanvas.tsx`, plus a test and a line of docs: under about 30 lines.
- **M** is a new node or edge drawing, or a change to one part of the component's model: about 30 to 150 lines plus
  tests.
- **L** is a change to the layout step or to the whole model: over 150 lines, or a design decision that must come
  first.

The rows marked *(flags)* are **one change**. The app passes per-node and per-edge flags, and the canvas draws them.
Together they are M, not S several times.

## Table

### A. Layout and geometry

| # | Behaviour | Daodan uses it where | GraphCanvas today | What it would take |
|---|---|---|---|---|
| 1 | **Positions from the app.** The map page lays out with ELK in a worker. | `viewer/src/main.tsx:221-228`, `layout.worker.ts:7-28` | Lays out by itself with dagre: `layoutGraph` (`GraphCanvas.tsx:149-165`), called at `:273`. There is no prop for positions. | Optional `x`/`y` per node, or a `positions` prop, that skips `layoutGraph`. The places feed the drawing (`:368`) and the centring of focus (`:287`, `:295`). **M**. If dagre is kept: no work, but ELK's options are lost (decision 1). |
| 2 | **Right or down by the frame's width.** Below 850px the shell turns vertical. | `main.tsx:207-216` | `direction` `'right' \| 'down'` (`:69`, `:152`) | **Covered.** The width watch stays in the app. |
| 3 | **The App page lays out by hand, not with ELK.** The preview is a 3-column grid; the graph screen is a grid with frames. | `viewer/app/app.js:666-667`, `:842-873` | dagre ranks only | Same as row 1, with positions given. Or accept ranks instead of the grid (decision 1). |
| 4 | **Node sizes** of 224×64 on the map, 232×74 on the App page and 178×62 in the preview | `main.tsx:22`; `app.js:868`, `:667` | Fixed at 208 wide and 44 or 56 tall (`:89-91`, `:205-206`). The constants are private, so an outside layout cannot use them. | A per-node `width`/`height`, or exported sizes for the app's ELK. **S** once positions are given. |
| 5 | **Edge points from the layout** (ELK's orthogonal bends) | `main.tsx:246`, `layout.worker.ts:24-27` | Every edge is `smoothstep` between fixed handles: left/right or top/bottom (`:388`, `:213`, `:249`). dagre's own edge points (`dagre.d.ts:88`) are not read. | A custom edge that draws the given polyline. React Flow has `BaseEdge` (`@xyflow/react` `index.d.ts:1791`). **M**. With no points, the App page today routes to the nearest facing sides (`imago/ts/graph.ts:52-66`). Fixed handles on a grid route badly between nodes in one row (**not verified**). |
| 6 | **Fit after a new layout; keep the camera on a plain redraw** | `main.tsx:54-57` (refits when `layoutKey` changes). `app.js:886-906` recreates the view when the open groups or the filters change. | `fitView` only at mount (`:448`) and on the Fit button (`:486`). `focus()` re-centres one node (`:293-296`). | A `fitKey` prop, or a fit whenever the positions change. **S**. |
| 7 | **Zoom range.** Imago allows 0.01 to 4 and fits up to 1.1. | `imago/ts/graph.ts:105`, `:143` | `minZoom` 0.2, `maxZoom` 1.5, fit up to 1 (`:450-451`, `:256`) | A 300-node map may need under 0.2 to fit (**not measured**). A prop or a lower minimum. **S**. |

### B. Node content

| # | Behaviour | Daodan uses it where | GraphCanvas today | What it would take |
|---|---|---|---|---|
| 8 | **Label and a detail line** (`nodeMeta`) | `main.tsx:239`, `:30-37` | `label` and `detail`, cut with an ellipsis (`:45-48`, `:221-224`) | **Covered.** No tooltip with the full name (Imago sets `title` = label, `imago/ts/graph.ts:263`): **S**. |
| 9 | **Icon by type.** The map page draws **no icon on the canvas** (`main.tsx:238-243`); its icons are in the side list and the details (`:194-196`, `:93-100`). The App page card has a mark `<img>` from the server, or an `external`/`layers` icon, plus a row of framework tiles with marks and a third line of facts. | `app.js:615-620`, `:646` | `icon?: IconName` from Sigrid's closed list (`:50`, `:214-217`). The list (`src/icons.tsx:171-254`) has no plain folder (only `newFolder`), file, database, globe or layers. A colour dot is the other option. | A slot for an image (the mark) and a row of tiles, as fixed props (`image`, `tags`) or a content slot (decision 5). **M**. Nothing is needed for the map page. |
| 10 | **Count of hidden children** | `main.tsx:242`, `projection.ts:111-112` | A `Count` only from its own collapse model: `hidden` from `visibleGraph` (`:242`, `:131-144`) | A `count` given by the app. **S**, tied to rows 11 and 24. |
| 11 | **The «›» open button and a double press call the app.** On the map, open is a change of scope (`state.ts:34-38`). On the App page, it opens the group in place and fetches again (`app.js:882-885`). | `main.tsx:242`, `:279`; `app.js:645`, `:903` | The chevron toggles the canvas's own collapse (`:230-248`). There is no `onOpen` and no double-press handler (`zoomOnDoubleClick={false}`, `:452`). React Flow has `onNodeDoubleClick` (`index.d.ts:552`). | `openLabel` per node, an `onOpen` prop, a button and `onNodeDoubleClick`. **S**. **M** together with row 24. |
| 12 | **External nodes drawn dashed** | `main.tsx:240`; `app.js:644` | Nothing. A node is a shadowed surface with no border (R4: `GraphCanvas.tsx:9`, `:205`; `DESIGN.md:43`). | An `external` flag. **S** in code, but a design decision comes first (decision 4). |

### C. Node states

| # | Behaviour | Daodan uses it where | GraphCanvas today | What it would take |
|---|---|---|---|---|
| 13 | **Selected, as a set.** One entity stands for several visible nodes. The App page uses a single id. | `main.tsx:182`, `:240`; `app.js:644` | One id, `selected` (`:71`, `:278`), drawn with the selection tint (`:207`) | Several ids, or a per-node flag. *(flags)* |
| 14 | **Highlighted along a flow** | `main.tsx:232`, `:240` | Nothing | A per-node flag. Imago draws a warn border (`imago/ts/graph.ts:259`, `css/graph.css:25`). *(flags)*, plus decision 4. |
| 15 | **Dimmed by the app's rule:** off the flow, or not a neighbour of the selection. Only projection edges count. | `main.tsx:231`, `:241` | The canvas works it out: a search miss, or more than one step from the chosen node over all edges (`:281`, `:363`). A dimmed node stays dim on focus (`:208`); Imago lifts the dimming on `:focus-within` (`css/graph.css:27`). | A per-node `dimmed` that replaces the canvas's own rule. *(flags)* |

### D. Edges

| # | Behaviour | Daodan uses it where | GraphCanvas today | What it would take |
|---|---|---|---|---|
| 16 | **Edge labels.** Shown always on a flow edge or an active one, otherwise only as a tooltip. On the App page, a tooltip only. | `main.tsx:247-248`; `app.js:664`; Imago `imago/ts/graph.ts:238-250` | No labels (`:380-394`) | React Flow's edge `label` (`index.d.ts:292`), or the custom edge of row 5: the label at the middle of the longest segment, plus a `<title>`. *(flags)* |
| 17 | **Dashed** for uncertain and data links | `main.tsx:249`; `app.js:662` | Nothing | A flag mapped to a stroke dash. *(flags)* |
| 18 | **Tone.** Warn for uncertain or flow edges, accent for active ones. On the App page, accent marks observed or sampled edges at rest. | `main.tsx:249`; `app.js:663` | Only `sigrid-graph-near` on the chosen node's lines (`:392`, `graph.css:32-35`) | A flag mapped to a class with `--color-warning` or the accent. *(flags)*, plus decision 4 (R2). |
| 19 | **Dimmed edges** | `main.tsx:250` | Nothing | A flag. *(flags)* |
| 20 | **Arrowheads.** Imago puts a marker on every directed edge. | `imago/ts/graph.ts:234` | No `markerEnd` (`:380-394`) | `markerEnd: MarkerType.ArrowClosed` (`@xyflow/system` `index.d.ts:750-752`). **S**. |
| 21 | **Parallel edges between one pair.** There can be up to four at once: the projection edge `a->b` and `a->b uncertain` (`projection.ts:133`), plus either the data links `data:a->b` and `data:a->b uncertain` at rest (`:170`) or the flow steps `flow:a->b` and `flow:a->b uncertain` while a flow is focused (`:154`). Data links are empty while a flow is focused (`main.tsx:180`). | `projection.ts:133`, `:154`, `:170`; `main.tsx:180-181` | The edge id is `` `${from}→${to}` `` (`:385`), so they all get the same id. `links()` drops repeats (`:103`). | An `id` on `GraphEdge`: **S**. Given ELK points keep the parallels apart. Without points, drawing them apart is **M**. |
| 22 | **Edges that end on an open group's frame** | `app.js:834`, `:627`; Imago boxes include the groups (`imago/ts/graph.ts:218-219`, `:226`) | Nothing | Part of row 23. |

### E. Group frames

| # | Behaviour | Daodan uses it where | GraphCanvas today | What it would take |
|---|---|---|---|---|
| 23 | **Groups that open in place (App page).** A frame is drawn round the members, nested, with a header: the name, the stack tiles and a Close button. A press on a frame does not clear the selection. | `app.js:842-873`, `:870`, `:1173`; Imago `imago/ts/graph.ts:221-223`, `:162`, `css/graph.css:18` | Nothing. Its collapse hides; it does not frame. | A frame node type drawn under the cards at given boxes. React Flow nodes take `zIndex` and `parentId` (`@xyflow/system` `index.d.ts:109-110`). It needs a header slot, handles for edges, and no clearing on a press. **M** with given positions. **L** if dagre must lay out the frames: compound mode (`dagre.d.ts:44`), unused today, and Daodan's ADR rejected dagre for this (`docs/adr/2026-11-07-codebase-explorer.md:55`). |

### F. The graph model

| # | Behaviour | Daodan uses it where | GraphCanvas today | What it would take |
|---|---|---|---|---|
| 24 | **Containment is not an edge.** Daodan's edges are relations (calls, imports, data, flow steps); `contains` and `defines` are left out. | `projection.ts:16`, `:126` | Every edge is read as «hangs from» (`links`, `:94-108`):<br>- any node with an outgoing edge gets a chevron (`:191`, `:230`, `:374`);<br>- closing it hides what it points to (`:124`);<br>- Left on an open node closes it instead of going back along an edge (`:345`);<br>- `aria-level` is the depth along edges (`:198`). | A switch that turns the tree model off (everything in sight, no chevron, plain keys), or a hierarchy taken from a `parent` field. **M**. |
| 25 | **Rings with no way in from a root vanish.** If A→B→A is reached from no root while another root exists, neither node is drawn. Line `:130` walks a leftover node only when every node above it is already in sight, which a ring never satisfies. This contradicts its own comment (`:129`). The test covers only a graph that is all one ring (`test/graph.test.tsx:53-57`). | Daodan keeps cycles; it drops only self-loops (`projection.ts:131`). | A defect | Fix line 130 and add a test. **S**. Found by reading, not run. |

### G. Keyboard

| # | Behaviour | Daodan uses it where | GraphCanvas today | What it would take |
|---|---|---|---|---|
| 26 | **Up and Down in the scene's order** | `imago/ts/graph.ts:189-190` | The tree order of `visibleGraph` (`:337-338`) | Scene order once the tree model is off. **S**, part of row 24. |
| 27 | **Right and Left along the first outgoing and first incoming edge** | `imago/ts/graph.ts:191-198` | Right opens a closed node or goes to the first child; Left closes an open node or goes to the first parent (`:341-346`) | The same as Imago once the tree model is off. **S**, part of row 24. |
| 28 | **Home and End** | `imago/ts/graph.ts:187-188` | Yes (`:339-340`) | **Covered.** |
| 29 | **+, −, = and 0** zoom and fit, also from the focused pane (Imago's pane is a Tab stop, `imago/ts/graph.ts:81-84`) | `imago/ts/graph.ts:184-186` | Nothing. The box takes no focus (`:427`); keys work only on the nodes (`:329`). | Three keys calling `flow.zoomIn`, `flow.zoomOut` and `flow.fitView`. **S**. |
| 30 | **Enter chooses** | `imago/ts/graph.ts:276` (the button's click) | Enter and Space call `onSelect` (`:347`) | **Covered.** |
| 31 | **Open from the keyboard.** The «›» button is a Tab stop beside its node. | `imago/ts/graph.ts:120`, `:279-285` | The chevron has `tabIndex={-1}` (`:233`); Right opens (`:342`) | Follows rows 11 and 24. **S**. |
| 32 | **Keys claimed**, so no app command also runs | `imago/ts/graph.ts:202` (`claimKey`) | `preventDefault` and `stopPropagation` (`:350-351`) | Enough for a listener that bubbles. It depends on Sigrid's registry (item 04): **S** if needed. |
| 33 | **Role.** Imago uses a region whose buttons carry `aria-pressed`. | `imago/ts/graph.ts:83-84`, `:267` | `tree` and `treeitem`, with level and expanded state (`:194-201`, `:427`) | A call graph is not a tree. A role to match the model of row 24. **S**, decision 2. |

### H. Callbacks

| # | Behaviour | Daodan uses it where | GraphCanvas today | What it would take |
|---|---|---|---|---|
| 34 | **Select** | `main.tsx:278`; `app.js:900-902` | `onSelect(id)` (`:72`, `:435`, `:347`) | **Covered.** |
| 35 | **Open on a double press** | `main.tsx:279`; `app.js:903` | Nothing | Row 11. |
| 36 | **Clear on a press of the empty ground** | `main.tsx:280` (`onClear`) | `onPaneClick` calls `onSelect(null)` (`:436`) | **Covered.** A press on a frame must not clear (row 23). |

### I. Zoom controls and words

| # | Behaviour | Daodan uses it where | GraphCanvas today | What it would take |
|---|---|---|---|---|
| 37 | **Zoom controls in the app's words** (Ingrandisci, Riduci, Inquadra tutto) and the graph's name | `viewer/src/page.ts:8`; `main.tsx:50` | Words from `WordsProvider`: `graph.zoomIn`, `zoomOut`, `fit` and `view` (`:261`, `:474-490`; `src/words.tsx:184-203`, `:366-378`). The name is the `aria-label` prop (`:65`). | **Covered.** Daodan wraps the canvas in `WordsProvider`. Only the placement differs: top right (`:473`) against Imago's bottom left (`css/graph.css:42-45`). |
| 38 | **No library name on the canvas** (Imago draws none) | none | React Flow's attribution sits at the foot (`:27-28`, `:455`, `graph.css:44-52`) | Not a gap: it is something visible that Imago's view does not show. |

### J. Focus

| # | Behaviour | Daodan uses it where | GraphCanvas today | What it would take |
|---|---|---|---|---|
| 39 | **Focus kept after a redraw**, on the node or on its «›» button. On the App page, the app finds it again after its `innerHTML` render. | Imago `imago/ts/graph.ts:210-212`, `:294-297`; `app.js:1074-1084` | React keeps a node's element while its id stays. `focused` keeps the Tab stop (`:277-279`); `wanted` focuses after an open or an add (`:283-301`). | **Covered** for a React page while the node stays mounted. Three risks:<br>- **(a)** The map page draws an empty scene while ELK runs (`main.tsx:233`, `:238`, `:244`), so the node unmounts and the focus is lost. Fix it in Daodan by keeping the old scene: **S**.<br>- **(b)** `onlyRenderVisibleElements` (`:447`) may unmount a focused node once it leaves the view (**not verified**).<br>- **(c)** The App page is plain JavaScript (decision 6). |

### K. Legend

| # | Behaviour | Daodan uses it where | GraphCanvas today | What it would take |
|---|---|---|---|---|
| 40 | **A legend of the lines under the graph** | `app.js:947-949`; Imago `ts/ui/graph-legend.ts:10-12` | Nothing, and no legend anywhere in Sigrid's `src` (a grep for «legend» found none) | It sits outside the canvas: item [08](../items/08-reading-parts.md). Its samples must match the lines chosen in rows 16-20. |

### L. Size of the graphs

| # | Behaviour | Daodan uses it where | GraphCanvas today | What it would take |
|---|---|---|---|---|
| 41 | **App page:** tens of nodes at module level (phazly-app, 2,408 files: 20 nodes and 26 relations), plus the members of a group once it opens. **Map page,** benchmarked on the viewer of the React Flow era, before Imago:<br>- 100 nodes and 241 edges: ELK took 1.38 s;<br>- 300 nodes and 721 edges: ELK took about 4-5 s;<br>- 1,000 nodes and 2,413 edges: over the 5 s budget.<br>That is about 2.4 edges per node. | `docs/verification/2026-11-16-registro-difetti.md:4621`; `benchmarks/codebase-explorer/README.md:52-54` | Its own measures: dagre about 30 ms for 200 nodes in sight, 200 ms for 1,000, close to 1 s for 3,000 (`:24-26`). The header says only «measured», without naming the graph; the only large sample in the repo is the showcase's tree of 1,000 nodes and 999 edges (`showcase/data.tsx:261-262`). Only what is in view is drawn (`:447`). | No gap at the App page's sizes. For the map page, two things need a measurement in a browser:<br>- dagre's cost on denser graphs;<br>- the cost of a selection. The old React Flow viewer had a p95 of 265 ms at 100 nodes; the README guesses, without a profile, that every node is rebuilt (`README.md:52`, `:59`). GraphCanvas also rebuilds every node's data when the chosen node changes (`:357-379`). |

**Rough total.** In `GraphCanvas.tsx` and `graph.css`, about **+300 to +500 lines**, against today's 506 and 52:

| Change | Rows | Size |
|---|---|---|
| Flags | 13-19 | M |
| Positions, sizes, polyline edges and refit | 1, 4, 5, 6 | M |
| Tree model off, with its keys and role | 24, 26, 27, 33 | M |
| Frames | 22, 23 | M with given positions |
| Open, count and double press | 10, 11 | S |
| Content slot | 9 | M |
| Small items | 7, 8, 12, 20, 21, 25, 29 | S |

Tests (jsdom only for keys, roles and callbacks), docs and the catalogue come on top. This is an estimate, not counted.

## Open decisions for the owner

1. **dagre inside GraphCanvas, or positions from the app** (ELK stays in Daodan). The facts that decide it:
   - **The App page uses no layout engine.** It builds its grids and frames by hand (`app.js:666-667`, `:842-873`). With
     dagre the App page changes look (ranks instead of a grid), and its frames need dagre's compound mode. Daodan's ADR
     already turned dagre down because of «subflow collegati all'esterno» (`adr/2026-11-07-codebase-explorer.md:55`).
   - **The map page uses ELK options dagre lacks:** orthogonal routes, connected components packed apart, and an aspect
     ratio of 1.8 or 0.6 (`layout.worker.ts:12-18`). dagre's graph options have no aspect ratio and no component
     packing (`dagre.d.ts:41-55`), so the many separate externals and stores may line up in one long rank (**not
     verified**).
   - **Node sizes differ by page** (224×64, 232×74, 178×62) from GraphCanvas's fixed 208 × 44/56 (`:89-91`). Only one
     card has three lines of text: the App graph screen's (title, the stack row when the group declares a stack, the
     facts; `app.js:617`, `:646`). The map card has two (`main.tsx:239`), and the preview drops the stack row
     (`app.js:646`).
   - **Cost:** ELK takes about 1.4 s for 100 nodes, in a worker. dagre runs on the main thread, about 30 ms for 200
     nodes (the only large sample is a tree); it has not been measured on Daodan's graphs.
   - **Both are possible:** dagre when no positions are given, the app's places when they are. That makes two ways to
     place nodes in one component. Whether Sigrid has a «one way for each need» rule like Imago's was not checked.
2. **Tree model or graph model** (rows 24-27, 33). Either GraphCanvas gains a mode with no collapse (all in sight, plain
   arrow keys along the edges, not a `tree` role), or its hierarchy moves from edges to a `parent` field.
3. **Who opens.** Daodan's «open» is the app's: a change of scope on the map, a fetch and frames on the App page. Is the
   canvas's own collapse kept beside an app-driven `onOpen`, or replaced by it?
4. **Sigrid's rules against today's drawings:**
   - **External nodes dashed** (Imago `css/graph.css:23`) against R4: raised surfaces have a shadow, no border
     (`DESIGN.md:43`).
   - **The highlighted flow** (Imago: a warn border, `imago/ts/graph.ts:259`) and **warn or accent edges.** On the App page,
     observed and sampled edges carry the accent at rest (`app.js:663`), and the legend says so (`app.js:947-948`).
     Spec story 30 asks for the accent on selection and highlight alone (`spec-phase-1.md:55`); R2 is at
     `DESIGN.md:41`.
5. **Node content:** a free content slot, as Imago's `content?: Node` (`imago/ts/graph.ts:16`), or fixed props (an image, tiles,
   up to three lines). The destination's «no UI code of their own» (`map.md:5-7`) points to fixed props.
6. **The App page is plain JavaScript** (`map.md:27-28`) and GraphCanvas is React. The App page needs a React root for
   the canvas, or a port to React. This is outside this item, but it blocks using GraphCanvas there.
7. **Stale documents:**
   - `spec-phase-1.md` stories 23-30 (`:48-55`), the Graph line (`:77-80`) and «any layout engine in Sigrid» under Out of
     Scope (`:99`) still describe the port of Imago's d3 view.
   - So do issues `06-graph-draw-choose.md` and `07-graph-pan-zoom.md` (both suspended).
   - They can be rewritten once decisions 1-5 are made.
8. **The vanishing ring** (row 25) is a defect of GraphCanvas for any app, Daodan or not. It can be fixed first, on its
   own.

## Evidence

### What the map page passes Imago

At `viewer/src/main.tsx:237-252`, each node carries:

- its box: `...SIZE, ...layout.value.nodes[id]`, with `SIZE` at `:22`;
- `label`, and `detail: nodeMeta(node)`;
- `selected: selectedIds.has(id)`, where `selectedIds` is the visible nodes standing for the selected entity
  (`:182`);
- `highlighted: flowNodes.has(id)`;
- `external: location === 'external'`;
- `dimmed`: off the flow, or neither selected nor a neighbour (`:231`, `:241`);
- `count` and `openLabel`, set only when the node is collapsed (`:242`).

Each edge carries:

- `points`, ELK's route for that edge id (`:246`);
- `label`, the kinds plus «prova insufficiente» (`:247`);
- `showLabel` on a flow edge or an active one (`:248`);
- `dashed` when uncertain or a data link (`:249`);
- `tone`, warn when uncertain or on a flow, accent when active (`:249`);
- `dimmed` (`:250`).

While ELK works, `busy` empties both lists (`:233`, `:238`, `:244`). The callbacks are at `:277-280`, and `draw(scene,
refit)` refits when the layout key changes (`:54-57`).

### ELK

- `layoutClient.ts:23` sets a 5 s timeout and ends the worker when it runs out.
- `layout.worker.ts:12-18` sets the options: layered, `ORTHOGONAL` routing, spacing, `separateConnectedComponents`,
  `aspectRatio` 1.8 or 0.6 and padding.
- `layout.worker.ts:24-27` returns each edge as its start point, bend points and end point.

### What the App page passes Imago

- **`sceneNode`** (`app.js:642-646`) sets the box, `selected` (the graph root, not in the preview), `external`,
  `openLabel` (when the group has files or members), and a DOM `content`: the icon or mark (`:620`), the title, the
  stack row (`:617`) and the facts (`:613`).
- **`sceneEdge`** (`:661-664`) sets `dashed` for conflict, uncertain or sampled, a `tone` of warn or accent, and a label
  that is only a tooltip, since no `showLabel` is set.
- **`previewScene`** (`:666-667`) places the nodes in a 3-column grid.
- **`mapScene`** (`:842-873`) lays out a grid with nested frames, each holding a Close button (`:870`) that the page's
  click handler reads (`:1173`).
- **`mountDiagram`** (`:886-906`) recreates the view when the run, the open groups or the filters change, and only
  redraws otherwise.
- **`render`** (`:1068-1084`) gives the focus back through `data-im-node` and `.im-graph-open`.

### Open on the map is a change of scope

`state.ts:34-38`: `case 'open'` sets `scope: action.ref, selected: null, open: []`. `toggleGroup` exists (`:52`), but
`main.tsx` never dispatches it. Containment never becomes an edge: `projection.ts:16`
(`STRUCTURE = contains, defines`) and `:126` (`continue`).

### GraphCanvas's tree model

- `links()` (`GraphCanvas.tsx:94-108`) turns every edge into «what hangs from what».
- `visibleGraph()` (`:115-146`) walks from the nodes no edge points to.
- Every node with an outgoing edge has `children > 0` and a chevron (`:191`, `:230-248`, `:374`).
- The keys are a tree's (`:329-353`).
- The roles are `tree` and `treeitem` (`:194-201`, `:427`).

### The ring that vanishes (`GraphCanvas.tsx:126-130`)

```ts
const roots = graph.nodes.filter((node) => (above.get(node.id) ?? []).length === 0).map((node) => node.id)
for (const id of roots.length > 0 ? roots : graph.nodes.slice(0, 1).map((node) => node.id)) walk(id, 1)
// What no root reaches (a ring beside the rest) is read after it.
for (const node of graph.nodes) if (!level.has(node.id) && ![...above.get(node.id)!].some((id) => closed.has(id) || !level.has(id))) walk(node.id, 1)
```

Take the nodes R, A and B, with the edges A→B and B→A. R is a root and is walked. A's only parent, B, is not in sight,
so `.some(... !level.has(id))` is true and A is skipped; the same holds for B. Neither gets a place (`layoutGraph` places
only `shown`, `:154`), and neither is drawn (`drawn` maps `sight.order`, `:359`).

### Edges in GraphCanvas

```ts
.map((edge) => ({ id: `${edge.from}→${edge.to}`, source: edge.from, target: edge.to, type: 'smoothstep', focusable: false, selectable: editable,
  className: chosen && (edge.from === chosen || edge.to === chosen) ? 'sigrid-graph-near' : undefined }))
```

That is `GraphCanvas.tsx:384-393`, condensed; it sets no label, marker, dash or tone. `GraphEdge` is only `{ from, to }`
(`:56`).

### React Flow and dagre as installed in Sigrid

- `@xyflow/react` is 13.0.2 (`package.json:115`). It provides `onNodeDoubleClick` (`dist/index.d.ts:552`), `BaseEdge`
  (`:1791`), `EdgeLabelRenderer` (`:1957`), and edge `label` and `markerEnd` (`:292`, `:389`).
- `@xyflow/system` provides node `parentId` and `zIndex` (`dist/index.d.ts:109-110`) and `MarkerType.ArrowClosed`
  (`:750-752`).
- `@dagrejs/dagre` is 3.1.3 (`package.json:103`). It has `compound` (`dist/dagre.d.ts:44`) and edge `points` (`:88`),
  but no aspect ratio or component spacing in `GraphLabel` (`:41-55`).

### Imago's graph today

- **Scene types:** `ts/graph.ts:8-37`.
- **Keys:** `:178-204`.
- **Focus kept:** `:210-212`, `:294-297`.
- **Groups:** `:221-223`.
- **Edge drawing:** `:225-253`.
- **Open button and double press:** `:276-286`.
- **Zoom range and fit:** `:105`, `:139-147`.
- **CSS:** external dashed (`css/graph.css:23`), selection (`:24`), tone (`:25`), dimmed (`:26-27`), frame (`:18`).
- **Docs:** `docs/graphs.md:30-63`.

### Words

`src/words.tsx:184-203` (the types) and `:366-378` (the defaults) hold `view`, `zoomIn`, `zoomOut`, `fit`, `find`,
`map`, `open`, `close`, `closed`, `add` and `newNode`. Sigrid's test of the app's own words is `test/graph.test.tsx:171-180`.
