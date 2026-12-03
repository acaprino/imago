# Spec, phase 3: Daodan's two pages on Sigrid

Part of the map «Daodan's viewer on Sigrid» (`map.md`). Phases 1 and 2 are released in Sigrid v5.0.0. Phase 3 rewrites
Daodan's two pages, the map (`viewer/src`) and the App (`viewer/app`), on Sigrid alone. Written 2026-11-24 from the
sources of Daodan (`origin/develop`, 76f1e2aa9) and Sigrid v5.0.0; nothing was run.

## Problem Statement

The viewer is drawn with Imago: a map page in React that writes Imago's classes and strings, and an App page of 1,257
lines of plain JavaScript that renders HTML strings. The owner's rule is one look for every app of the suite, with no
component of an app's own. The viewer is the first app moved from Imago to Sigrid.

## Solution

Both pages compose Sigrid's components only. The map page keeps its state, projection, worker layout and envelope
modules (pure, already tested) and changes what draws. The App page becomes React: its server protocol and its state
move to a model without interface, and each screen is a component on it. `sigrid-check` with `own-class` takes the
place of `imago-check`. The functions stay; what changes or goes is in the list below, for the owner.

## Seams

1. Node tests of pure modules (`node --test`, as today): projection, state, layout client, envelope, page, and the new
   App model and the mapping from Daodan's scene to `GraphCanvas` props.
2. One Playwright test in CI over the built pages (`viewer/test/browser.mjs`), rewritten with roles and names in place
   of Imago's classes and attributes. The contract is its behaviours, not its selectors.
3. Daodan's Python tests that read the pages or the package stay green.

## What stays, what changes, what goes

The acceptance list of the port. «Kept» is the same function; «changed» another way to do it, by Sigrid; «dropped» no
longer there (the owner approves this list once).

### Both pages

1. Kept: light, dark and the system's theme as palette commands, kept under `daodan.theme`, followed live by the other
   page (`useSchemeCommands`, `applyKeptScheme`).
2. Dropped: the ONI look and its commands; `daodan.look` is no longer read.
3. Kept: Ctrl+K, Ctrl+F («Cerca in questa vista», or the notice that the view has none), F6 and Shift+F6, the keys in
   the foot (`CommandsProvider`, `KeyHints`).
4. Changed: the Views menu under 620px becomes the tabs of the foot (`AppShell` `bottomBar`); the views are places
   (`aria-current`), not tabs with `aria-selected`.
5. Changed: the sidebar is a drawer under 620px and a rail from there to 850px, as Sigrid's frame does for every app;
   the person can also fold it. (Corrected on 2026-11-24: the first wording said it no longer folded by itself.)
6. Changed: a panel that loads shows `Progress` with no value at once, not a skeleton after a delay.
7. Changed: a reason kept in `title` (disabled controls, technologies) is written in words.
8. Kept: failure as `Note` error with «Riprova»; empty as `Empty`; one look for both.
9. Kept (the owner, 2026-11-24, «non vedo icone di servizi e framework»; first listed as dropped): the logos of services,
   frameworks and libraries (732 marks, `/api/app/mark?id=`) on the App page's graph nodes, rows and stack lists. On the
   graph: `GraphNode.image` (ticket 25); in rows: Sigrid's `Avatar` (picture, initials if it fails). The map page never had
   them: its server does not serve marks (a small server change, to be decided with the owner).
10. Kept: the selectable content text, the live region of the details, the skip link.

### Map page

11. Kept: runs list and chosen run, status line with the live event, export failure and retry, no-runs state.
12. Kept: filters (search, type), «Azzera filtri (N nascosti)», the place Sistema / Su, double press or › to enter.
13. Kept: ELK's places and routes in a worker; a wait says so; failure with retry; the direction by width.
14. Kept: several drawn places of one entity chosen together, external word, count of a closed group, uncertain and
    data lines dashed, labels on choice, two lines between the same two nodes.
15. Changed: a flow numbers its steps on the nodes (`steps`) and dims what is off it; a selection alone dims no line.
16. Kept: the flows list with its toggle and its steps (an ordered `ItemList`, no side line), where the proof stops.
17. Kept: the details of an entity and of the project in the `Inspector`; Escape closes it; «Entra in …»; related,
    evidence, gaps (a quiet `Note`, `announce={false}`).
18. Changed: «Apri altro export» opens a `Dialog` with `FileDrop` in place of the small file button.
19. Kept: the session and review in a `Disclosure`, whose content is drawn by the app only while it is open (Sigrid's
    `Disclosure` keeps its content mounted, and the session polls), with requests, findings that select their file,
    gaps and the two forms.

### App page

20. Kept: the three screens with the graph's count, the stage steps (`ItemList` with its state in words; a step that is
    not available says why), the status and the server's unreachable note.
21. Kept: repository check and branch, busy buttons, errors in words.
22. Kept: the pre-map (tree by directory or unit, search kept in the browser, tables, provenance). Changed: metrics are
    a `DescriptionList`; the tree is `Tree` (the filter matches the whole path through `match`).
23. Kept: the run's six pipeline steps, percent, logs, the map and link notices (announced when their tone changes),
    the preview diagram, the synthesis' paths page by page with writes without entry.
24. Kept: the graph's filters, relation kinds, legend (`GraphLegend`) with the count of visible relations, evidence of
    calls, symbols. Changed: groups open in place; a group closes from its own button in a row above the canvas
    («Chiudi Client»), and a node says the group it is in; no frames, no technology row on the node, two lines at most.
25. Changed: «Tutti i N file» is a `Disclosure` in the details in place of a pushed view; the details follow the choice.
26. Kept: the engine and its key, questions, the answer with its tools, the key's removal confirmed in a `Dialog` whose
    first focus is on «Annulla»; a busy «Chiedi» refuses the keyboard too.
27. Kept: the App's stored state and the events stream (its token, its reconnection, its errors).

## Implementation Decisions

- One release of Sigrid first (ticket 15): `GraphCanvas` `fill`, a canvas as tall as the region that holds it (an app
  that writes no class has no other way to give one a height; without it the box is 384px), and the icon names the
  elements of a code map need. It is the only Sigrid change the port has been found to need so far; a later one is a
  new ticket and a new release.
- Dependency by the release tarball (`.../v5.x.y/acaprino-sigrid-5.x.y.tgz`), never git; the lockfile is written in CI
  by a throwaway workflow on the port's branch (`npm install --package-lock-only --ignore-scripts`) and committed, then
  the workflow is deleted (Muro's precedent). No install on this machine.
- A short branch of Daodan, `port-sigrid`, with a draft PR to `develop`, in a worktree of its own: the Viewer workflow
  runs on PRs to `develop`; `develop` ships committed pages and another session works on it. Merged when green, branch
  deleted. The release is the owner's.
- The map page first, whole; the App page stays on Imago until it is done. Two Vite roots, so the two styles never meet;
  the «same CSS file» assertion goes, `imago-check` is narrowed to `app`, and `sigrid-check` runs on `src` first, then
  on both with `own-class` as an error.
- The Vite plugin that refuses a stylesheet that is not Imago's refuses one that is not Sigrid's; the pages import
  `@acaprino/sigrid/styles.css` and `@acaprino/sigrid/graph.css`. `applyKeptScheme` runs in the entry file.
- `npm run typecheck` (`tsc --noEmit`) joins the workflow (`typescript`, `@types/react`, `@types/react-dom` as
  development dependencies): nothing else checks a wrong prop, and nothing runs on this machine.
- In the workflow the assets comparison runs after `test:ui`, so one run shows both. `built-assets` stays the source of
  the committed pages.
- Italian: one `WordsProvider` with the Italian of every word a used component says; the app's own words as today.
- The theme: `colorTheme` from `#006398`, spot `balanced`; density normal.
- The App page is rewritten in TypeScript, in `viewer/app/`, with a model module (state, server protocol, storage,
  events; no interface) and one component per screen. `app.js` goes when the last screen lands.
- Daodan's content security policy already allows what Sigrid does (`style-src 'unsafe-inline'`, fonts from the same
  origin, the worker); the server serves `.woff2`.
- Licences (`LICENSES.txt`) keep the notices of what the bundler sees; the notices of what Sigrid bundles are out of
  scope for now (the owner: «ignora licenze per adesso»).

## Testing Decisions

- A good test asks for what a person meets: roles, names, words, the keyboard, the state announced; never a class, an
  attribute of Imago's, or a private prop. The Playwright test keeps its fixtures and routes, and its behaviours are
  mapped to the list above.
- Pitfalls found by reading: Sigrid's `Select` is not a native select (no `selectOption`); a view is `aria-current`; the
  scheme is written by `applyTheme`; a `FileDrop` may not take `setInputFiles`; the confirm is `role="dialog"`.
- The scene mapping (ELK places, several chosen ids, steps, dashes, tones, labels) has Node tests of its own.

## Out of Scope

- Daodan's server, its Python, its data model and its protocol; new functions; the licences of what Sigrid bundles; the
  other apps; the look after Xiox and Muro; retiring Imago.

## Further Notes

- Baseline: Daodan's Viewer workflow has been red on `develop` since 680b4dc60 (23 Nov) because the committed pages
  differ from the build, so `test:ui` has not run since. The first ticket commits the `built-assets` artifact (kept for
  three days) on the branch and gets one green run of today's pages before anything changes.
- Daodan's checkout has about 150 dirty or untracked files of another session, none of them in `viewer/` or the assets:
  the port works in a worktree of its own.
- Never in this phase: a build, an install or a test on this machine (the owner's rule).
