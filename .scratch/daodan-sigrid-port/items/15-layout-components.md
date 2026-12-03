# Layout and text components in Sigrid

Type: grilling (HITL). Blocked by: Tailwind in Daodan, or Sigrid's components alone.

## Question

With no class in an app, Sigrid has to lay out a page: a vertical pile, a row that wraps, two columns, an automatic
grid, a spacer, a section with its margins, an area that scrolls, the content of a page, and text that is muted, a
caption or a kicker (the jobs of Imago's `im-stack`, `im-cluster`, `im-split`, `im-auto-grid`, `im-spacer`,
`im-section`, `im-scroll`, `im-page-content`, `im-muted`, `im-caption`, `im-kicker` and the others). Which components,
with which props (spacing only from Sigrid's scale), and how does an app's check tell that it wrote no class of its own?

## Resolution (2026-11-23, owner, closed)

- Sigrid adds `Stack`, `Cluster`, `Grid` (automatic columns with a minimum width), `Split` (main and side column),
  `Spacer`, `Section` (a heading with its icon, R6, and its content), `ScrollArea`, `Page` (Sigrid's maximum width) and
  `Text` (muted, caption, kicker).
- Spaces and margins only by the names of Sigrid's scale (`xs` 4, `sm` 8, `md` 12, `lg` 16, `xl` 24), never in pixels.
- `sigrid-check` gets a rule that reports, in an app, every `className` or `class` written by hand and every CSS file of
  its own; an exception is a comment that gives its reason.
- All of them in the main entry, `@acaprino/sigrid`.
- Correction found in the code while building (2026-11-23): Imago's `im-split`, as Daodan uses it, is two groups at
  the two ends of a row (a heading and its action), not a main and a side column. `Split` is built that way.
- Amended by the owner (2026-11-23): the `own-class` rule is born off; an app turns it on in its
  `sigrid-check.config.json` (Daodan does from the start). It becomes the default for every app once Sigrid has the
  missing parts and its starter examples are written without classes.
