# Rows, chips and small controls in Sigrid

Type: grilling (HITL). Blocked by: none.

## Question

Smaller partials from the inventory: rows that toggle (`aria-pressed`) and open on a double press; chips in the ok and
info tones and a status dot (R2 limits the accent on data); a small button that opens a file input; a styled
disclosure whose content mounts only when open; ten icon names Daodan needs (arrow, back, branch, code, document,
external, file, folder, graph, layers). For each: a change to Sigrid, or something Sigrid already allows (an app's own
icons through `IconPackProvider icons`)?

## Resolution (2026-11-23, decided by Fable on the owner's instruction, closed)

- Rows that toggle: `NavItem` and `ItemRow` get `pressed` (`aria-pressed`), with the selection tint and the stronger text and
  without the accent bar, as a pressed `ToolbarButton`. `pressed` is a thing switched on or chosen, and several rows
  may be; `current` is the one place the person is in, and alone has the bar. A row has one or the other. `Button` gets no pressed look.
- Rows whose words must be read whole: `NavItem` and `ItemRow` get `wrap`, and the name and the second line then wrap
  in place of the ellipsis.
- Double press: no change. `NavItem` already passes `onDoubleClick`; `ItemRow` gets none, since no row of Daodan's needs
  it. Rule for `docs/patterns.md`: a double press is a shortcut of the pointer and never the only way, a button in
  sight does the same.
- Chips: `Badge` gets `status` (`success`, `warning`): a 14px icon in the status colour before the word, the word in
  the ink, on the `secondary` or the `outline` badge. A state that failed is the `destructive` badge Sigrid has, and
  Imago's `info` is the `secondary` badge with no status. No accent chip: Daodan's four become `secondary`.
- Status dot: `StatusDot` comes back, still. An 8px dot in `success`, `warning`, `error` or `neutral` with its word
  beside it as its children, always; it never pulses.
- File button: Sigrid gets `FileButton`, an outline `Button` that opens the system's picker, on Ark UI's `FileUpload`
  as `FileDrop` is, with the same `accept`, `maxFileBytes`, `multiple`, `onFiles` and `onRefuse`. It keeps no list of
  files, and the same file can be chosen again.
- Disclosure: Sigrid gets `Disclosure` on Base UI's `Collapsible`: a row with a chevron that turns, the label, an icon
  slot and an `end`, `aria-expanded`, open or closed by the app or by itself. Its content is mounted only while it is
  open; `keepMounted` keeps it.
- Icons: no change to Sigrid. Daodan passes its ten names, and the icons of its node types, as one `IconSet` to
  `IconPackProvider icons`.
- Stays out: a `<details>` element, a pulse or any loop, a status said by colour alone, new names in `ICON_NAMES`.

Reasons:
- `pressed`: the flows switch on and off and the visible elements are chosen, several at once
  (`viewer/src/main.tsx:139-141`, `195-197`); neither is a place, which is what `aria-current` says
  (`sigrid/src/components/ui/nav-list.tsx:2-3`); WAI-ARIA, the button pattern (`aria-pressed` for a toggle).
- The look: a switch that is on has the selection tint (`sigrid/src/components/ui/toolbar.tsx:94`;
  `sigrid/docs/patterns.md`, the toolbar's rules); DESIGN.md R1 gives the accent bar to the chosen row, one for each
  view, and the map's sidebar shows a flow on and several elements chosen at once (`main.tsx:139`, `196`), so the bar
  stays the mark of `current`.
- `ItemRow pressed` in place of a pressed `Button`: the flows through a node are a list of things with one on
  (`main.tsx:111-113`); «do not use the solid variant for a switch» and a switch has the selection tint
  (`sigrid/docs/patterns.md`, the toolbar's rules), so a second pressed look on `Button` would be a second way.
- `wrap`: Imago wraps these titles (`imago/css/inspection.css:22-23`); a finding's line is its file and its sentence
  (`viewer/src/session.tsx:78-80`), and a tooltip may not hold what the row cut (DESIGN.md «Tooltip»).
- Double press: `nav-list.tsx:92-94` spreads the button's props; the same action has a button, «Entra in…»
  (`main.tsx:109`); WCAG 2.1.1 (everything by keyboard).
- `Badge status`: DESIGN.md «Status» («pair `success` or `warning` with a word») and its tokens `status-success`,
  `status-warning`; the success and warning variants were removed because
  nobody used them (`sigrid/src/components/ui/badge.tsx:8-10`), and Daodan does; one way to say a failure, the
  `destructive` variant (`badge.tsx:27-28`); the word in the ink keeps 4.5:1 in every theme, the icon needs 3:1
  (Marionette's search: Color Only, Color Contrast). Uses: `session.tsx:70`, `viewer/app/app.js:1058-1060`.
- No accent chip: DESIGN.md R2 and `badge.tsx:5` («labels never take the accent»); Daodan's are `app.js:791`, `913`,
  `947`, `960`.
- `StatusDot`: the state of the service in the foot and the kind of each event (`app.js:571`, `1031`, `1064`); DESIGN.md
  R10 and R7 (8px dots, round allowed for dots); it was removed for its looping pulse (`badge.tsx:9-10`; DESIGN.md
  refuses loops), which stays out; the word is DESIGN.md «Status».
- `FileButton`: «Apri altro export» is a small control at the end of a row (`main.tsx:419`); `FileDrop` is a 96px zone
  (`sigrid/src/internal/file-drop.tsx:1-12`) and already stands on Ark's `FileUpload`, whose trigger is a real button.
- `Disclosure`: the WAI-ARIA disclosure pattern; `Collapsible` is already in the bundle with no form
  (`sigrid/src/components/ui/headless.ts:4`), and its panel is unmounted while closed by default (Base UI 1.9.0,
  `CollapsiblePanel.keepMounted`, default false); the fold of the map page holds `Session`, which asks the server every
  2s while it is mounted (`main.tsx:423-425`, `session.tsx:33`). Imago's is `react/index.js:16-21`.
- Icons: `IconPackProvider icons` is «how an app draws a meaning of its own» (`sigrid/src/icons.tsx:497-498`, `532`),
  and a set of drawings is data, not interface code; `ICON_NAMES` are the meanings the toolkit itself uses
  (`icons.tsx:171-253`). Daodan's names: `viewer/src/parts.tsx:8`, `viewer/src/icons.ts:2-32`.

## Filter by the one-look rule (2026-11-23, coordinator, on the owner's «sì»; open to the owner's correction)

- Dropped, all of it: a row that is chosen is `ItemRow current` (or a `TableRow` selected); `Badge` stays as it is
  (Sigrid removed success, warning and `StatusDot` on purpose): a state is a word; choosing a file is `FileDrop`; a
  disclosure is `Collapsible`; Daodan's icons go through `IconPackProvider`, with no change to Sigrid.
