# The inspector's stack of views in Sigrid

Type: grilling (HITL). Blocked by: none.

## Question

The App page pushes a detail view over the inspector's current view and goes back (Imago's `inspector(shell).push`),
moves the focus in and back to its opener, closes with Escape when docked, and asks once before leaving a form with
changes. Sigrid's `Inspector` is one view. Does Sigrid's `Inspector` get a stack of views with these behaviours?

## Resolution (2026-11-23, decided by Fable on the owner's instruction, closed)

- Q1, accepted. Sigrid's `Inspector` shows views over its own content: a prop `views` (a list of `InspectorView`: `id`,
  `title`, `children`, `footer`) and `onBack`. The last view of the list is the one in sight; the app keeps the list in
  its state (it adds a view, and takes the last one away when `onBack` asks).
- The heading of a view over another has «Back» at its start (an arrow with the name «Back to <title under it>», from
  `words.inspector.back`), then the view's title, which is also the name of the region; «Close» stays at the end, in
  the same place in every view. «Back» goes one view back, «Close» closes the whole inspector.
- A covered view stays mounted, hidden and inert, so its scroll place and what was typed in it are there on the way
  back. Views change with no motion unless the app turned `animated` on.
- Q2, accepted with two additions. A view put over another takes the focus on its heading; «Back» gives it to what had
  it when the view was put there, or, when that is gone or hidden, to the heading of the view that comes back.
- Opening the inspector: `autoFocus` says whether it takes the focus. `true` when a button opened it: the focus goes to
  the heading, and comes back to that button when the inspector closes. `false` when a thing chosen in a graph or a
  list opened it: the focus stays there, docked and as a drawer. Absent, each form does what it does today (docked: no
  focus; drawer: the sheet takes it), so no other app changes.
- Q3, accepted for the inspector, changed for the window. Escape with the focus inside the inspector goes back one view
  and, at the first, asks to close it (`onOpenChange(false)`), docked too; as a drawer the views take the key before
  the sheet closes. The key is marked as answered, so no command of the app runs on it too. It is left alone when a
  part inside already answered it (a search field that empties, an open menu or list of options), during the
  composition of a character, and on the repeats of a held key.
- Escape from anywhere else in the window is not the inspector's: an app that wants it (the map page's «Chiudi
  dettaglio», which clears the selection) declares that command in the registry.
- Q4, changed: no guard in Sigrid. «Back», «Close», Escape and the drawer's outside press only ask (`onBack`,
  `onOpenChange`), and nothing is taken away until the app's state changes; an app with a form that has changes asks
  once with Sigrid's `Dialog` before it answers. Daodan has no such form.
- Stays out: Imago's `open()` that replaces the content and `guard()` (both are the app's state now), the
  `data-im-covered` mark (the app knows its own list), a trail of the views (one «Back» is enough), and a file or an
  export with «stack» in its name: the code stays in `app-shell.tsx`.

Reasons:
- Q1: Daodan puts a view over another in two places (`viewer/app/app.js:1154`, `1200`, through `detail(…, true)` at
  `1112`), and Imago keeps the covered view's nodes and scroll (`imago/ts/ui/inspector.ts:19-20`, `123-139`); Sigrid's
  `Inspector` is one view (`sigrid/src/components/ui/app-shell.tsx`, `InspectorProps`).
- A list in the app's state: Sigrid's parts are controlled (`open`, `onOpenChange` of the same `Inspector`); «a node
  chosen wins over any view» (`app.js:1135`) and «a refresh never replaces another view» (`app.js:1133`) become an
  empty list and a new content of the first view, with nothing to ask Sigrid.
- «Back» and «Close» as two controls: one clear action each (the owner's ADHD rule); «Close» never moves (DESIGN.md
  R14); the way back is always in sight (`escape-routes`, Marionette's quick reference). Imago had one button that
  did either (`app.js:1108`, `inspector.ts:83-93`).
- Focus on the heading: a screen reader hears where it is (`focus-on-route-change`, Marionette's quick reference);
  Imago went to the first control (`inspector.ts:72-74`), which here would be «Back».
- Focus back to the opener, with a fallback: `inspector.ts:96-99`.
- No focus on opening: the inspector is not modal (`inspector.ts:1-4`), and Daodan opens the group's details while the
  person is on the graph (`app.js:1101-1103`, `1139`); a button that opens it passes itself as opener (`app.js:1144`,
  `1149`), which is `autoFocus`. The drawer's first focus is already a prop the sheet passes to Base UI
  (`sigrid/src/components/ui/sheet.tsx:112`, `142`); the default is kept because every app on Sigrid has that drawer.
- Escape: `inspector.ts:102-109` (the region claims the key, one view for each press, not while composing or when
  another part answered); Sigrid's
  registry leaves a key a part already answered with `preventDefault` (`sigrid/src/components/ui/commands.tsx:10-14`),
  so no claim of its own is needed; as a drawer the inspector already closes on Escape (`app-shell.tsx`,
  `InspectorProps.onOpenChange`), docked it is an `aside` with no key.
- Escape elsewhere stays the app's: `viewer/src/main.tsx:331` runs from anywhere while the details are open and clears
  the selection, which is the app's state; a key of any kind is a command of the registry (item 04).
- Q4: no call of `guard(` in `viewer/app` or `viewer/src` (grep, 2026-11-23), so it is not a missing part; a controlled
  part can already hold a request, and the question is Sigrid's `Dialog` (`sheet-dismiss-confirm`, Marionette's quick
  reference; `inspector.ts:23`, `47-62`).
- The name: Sigrid's build test refuses a source file whose name holds «stack» and an export named `Stack`
  (`sigrid/test/build.test.ts:263-267`).

## Filter by the one-look rule (2026-11-23, coordinator, on the owner's «sì»; open to the owner's correction)

- Dropped: the stack of views. Sigrid's `Inspector` shows what is selected; a related thing is opened by selecting it,
  and the inspector follows. Closing and Escape stay Sigrid's.
