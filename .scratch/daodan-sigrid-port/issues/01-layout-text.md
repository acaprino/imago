# 01: Layout and text components

**What to build:** an app lays out and labels a whole page with Sigrid's components alone: a pile, a wrapping row, an automatic grid, two groups at the two ends of a row, a spacer, a named section with its icon, a bounded scrolling area, a page body, and muted, caption and kicker text, every space chosen from the scale.

**Blocked by:** None (can start immediately).

**Status:** done (2026-11-23)

- [x] `Column` (first named `Stack`), `Cluster`, `Grid`, `Split`, `Spacer`, `Section`, `ScrollArea`, `Page`, `Text` are exported from the main entry
- [x] Every gap and padding prop takes only `xs`, `sm`, `md`, `lg`, `xl`; none takes pixels or a free class
- [x] `Section` renders a heading of the given level with its icon slot (R6) and names its region
- [x] Tests render each component and assert its structure, its scale mapping and its accessible names
- [x] `DESIGN.md`, README, component inventory and the agents' catalogue describe them; the showcase shows them
- [x] Sigrid's CI is green

## Evidence

- Commits on Sigrid's `develop`: 48918dc (CI keeps the catalogue as an artifact), 4a6c155 (the parts), a3bcc30 (out of
  DESIGN.md, at its size limit), 2e738ef (`Stack` renamed `Column`: an app's concept the toolkit keeps out), d9e52d2 (the
  whole scale tested), 3c2c647 (review fixes), 1104c55 (catalogue from CI, test of the renamed tracks).
- CI run 45174875705 on 1104c55: DESIGN.md lint, design check, typecheck and every test green, the 10 of
  `test/layout.test.tsx` and the catalogue's check among them.
- Reviews: Spec (no wrong implementation; scale test partial, fixed; `Split` differs from the first wording, corrected in
  the spec, the ticket and item 15) and Standards (`Section`'s `title` narrowed to a string, fixed; heading sizes, list
  role, undocumented props, names of the tracks, `dvh`, showcase order, AGENTS.md: fixed).
- Not checked: the parts seen in a browser; the type-level refusal of `className` (tests are not type-checked in CI).
- Left: DESIGN.md does not name the parts (it is at its size limit); AGENTS.md step 3 still lets an app write token
  classes and its starter examples write classes: for ticket 02, with the rule. No page heading (`h1`) part yet: item 12.
