# The frame of a narrow window and the parts of a page

Type: grilling (HITL). Blocked by: none.

## Question

Daodan's pages fold the view tabs into a Views menu under 620px, hide parts of the sidebar on the rail, lay out page
sections as panels with a header, a body and a foot, and put a wrapping row of labelled filter fields above the graph.
Sigrid's `ToolbarTabs` does not fold, its rail hides only rows, and it has no panel or filter-row component. Which of
these does Sigrid take on, and in what form?

Found by the review of the layout slice (2026-11-23): every page of the App opens with a heading (`heading()` in
`app.js`: a kicker, an `h1`, a sentence and an action); no Sigrid part draws an `h1`, and Sigrid's CSS has no base style
for one. The page heading belongs to this question.

## Resolution (2026-11-23, decided by Fable on the owner's instruction, closed)

- Views menu: `ToolbarTabs` folds by itself. When its tabs do not all fit in the bar it becomes one button with the
  name of the view the person is in and a chevron, which opens a `DropdownMenu` of radio items (each view's icon, word
  and count). All the tabs fold at once, never some; the button stands where the tabs stood. Measured on the bar, with
  no breakpoint in the app; only for tabs in a row (`layout="inline"`).
- `OverflowList` is not used for it: it does not cover this.
- The rail: Sigrid gets `SidebarDetail`, a block of the sidebar for what is not a row (a sentence, a `Timeline`, a
  short list), on the sidebar's inks. It is not drawn on the rail. The headings of the groups are `SidebarGroup label`,
  which the rail already hides.
- Page sections: Sigrid gets `Card`: a raised surface with the lowest shadow and no border, a region named by its
  `title` (a heading of level 2 or 3), with `subtitle`, `icon`, `end` (a label, a count, an action), the body and a
  `footer` under a line. It is as tall as its content, and the cards of a `Grid` row are equal. `Panel` stays the
  layout of a region of the frame and `Section` a heading with its content on the page's own surface.
- Filter row: no new component. It is a `Cluster` named as a group («Filters») of `FormField`s, with the reset button
  last, always there and disabled when nothing is filtered, and the count of what is shown as `Text`; inside a `Panel`
  it goes in `tools`. The pattern is written in `docs/patterns.md`.
- Page heading: Sigrid gets `PageTitle`, for the `header` of `Page`: `kicker`, `title` (the `h1` of the screen, in
  `title-lg`), `description` (one sentence) and `actions` at the end of the row, which go under the words when the row
  is narrow. One on each screen.
- Stays out: a «Views» button that does not say the view, tabs cut one by one, views moved to the foot by the toolkit
  (the bottom bar stays an app's choice for a phone), a class for the app to hide things on the rail, a card with both
  a border and a shadow.

Reasons:
- Folding all at once: Imago hides every tab and shows the menu (`imago/css/primitives.css:449-471`;
  `viewer/src/main.tsx:396-397`, `viewer/app/app.js:1028`, `1039-1041`); a list of views cut in half hides where the
  person is. The name of the current view on the button keeps the place in sight (the owner's ADHD rule), which
  Imago's «Viste» did not.
- By itself, on the bar's width: «the frame gives way by itself: do not write breakpoints» (`sigrid/AGENTS.md`, «How to
  build a screen»); the toolbar already gives way on its own width (`sigrid/src/components/ui/toolbar.tsx:23-26`); the
  button keeps the tabs' place (DESIGN.md R14). The menu is the WAI-ARIA menu button with `menuitemradio`, which
  Sigrid's `DropdownMenuRadioGroup` already is.
- Not `OverflowList`: it cuts whole items from the end, makes them inert, keeps the first and shows «+2» as text, for
  what «must also be found where the whole item is» (`sigrid/src/components/ui/overflow-list.tsx:1-10`); a cut view
  would be out of reach. Its way of measuring (a row that wraps, one `ResizeObserver`) is what the fold reuses.
- Not the bottom bar: it is for a phone or a thumb, and «one place for the views on one screen»
  (`sigrid/docs/patterns.md`, «Views as tabs»; `sigrid/docs/mobile.md:124-128`); Daodan is a desktop page in a narrow
  window, and the app would have to move the views itself.
- `SidebarDetail`: the map's sidebar holds a sentence, the steps of the chosen flow and its gaps beside the rows
  (`main.tsx:135`, `145-154`), hidden on the rail by `data-im-rail-detail` (`imago/css/inspection.css:5`); Sigrid's rail
  hides only the header, the footer, the group headings and a row's second line
  (`sigrid/src/components/ui/sidebar.tsx:3-4`, `38-41`), and a group's children are list items, so a paragraph has no
  place there.
- `Card`: about 17 raised sheets in a grid, each with a header, a body and some a foot (`app.js:298-300`, `375-388`,
  `681-683`, `811`, `959-961`); `Panel` fills its region, scrolls its own body and «paints nothing»
  (`sigrid/src/components/ui/panel.tsx:1-7`), and `Section` paints nothing either
  (`sigrid/src/components/ui/layout.tsx:133-149`); DESIGN.md R4 (a raised surface has a shadow, never a border too) and
  «Typography» (`title-sm` for card titles). The lowest shadow keeps the surfaces calm.
- Filter row from existing parts: `Cluster` wraps and aligns (`layout.tsx:60-75`), `FormField` is a label over one
  control (`sigrid/src/components/ui/form-field.tsx:1-9`), `Panel` has `tools` (`panel.tsx:19-20`); a component would
  add nothing but a name. The reset button always there: DESIGN.md R14 and `sigrid/AGENTS.md` («a control never
  changes place between states»); today it comes and goes (`main.tsx:274`). Uses: `main.tsx:261-274`, `414-420`,
  `app.js:947`.
- `PageTitle`: `heading()` opens every screen of the App (`app.js:76`, `306`, `320`, `942`, `959`); Sigrid draws no `h1`
  (`ToolbarBrand` and `ToolbarTitle` are spans, `toolbar.tsx:262-297`; `Panel`, `Section` and `Inspector` start at
  level 2), so the levels had no first (Marionette's search: Accessibility / Heading Hierarchy; WCAG 1.3.1); DESIGN.md
  «Typography» (`title-lg` for an app's page title); `Page` already has the `header` it goes in (`layout.tsx:196`).
  The name: `ViewHeader` is refused as an app's concept (`sigrid/test/build.test.ts:263`).

## Filter by the one-look rule (2026-11-23, coordinator, on the owner's «sì»; open to the owner's correction)

- Dropped, all of it. On a narrow window the views are tabs at the foot (`AppShell` `bottomBar` with `ToolbarTabs`,
  Sigrid's pattern for every app, `docs/mobile.md`), not a Views menu; the sidebar's detail is `Sidebar` (its header
  and footer are not drawn on the rail) and `NavItem` `description`; a card is `Panel`; a page heading is `Page`
  `header` with `Text` `kicker` and `Section`; the filter row is a `Cluster` of `FormField`s.
