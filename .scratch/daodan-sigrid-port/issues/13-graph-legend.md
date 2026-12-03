# 13: The key of a graph's lines

**What to build:** `GraphLegend` in the `/graph` entry: entries of a kind of line (its style and tone as `GraphCanvas`
takes them), its word and an optional `Count`; each sample drawn by the same definitions `GraphCanvas` draws its lines
with (one module both import); a list for screen readers that wraps on a narrow window. Spec: `spec-phase-2.md`,
stories 15–16.

**Blocked by:** None (can start immediately).

**Status:** done (2026-11-24), released in v5.0.0

- [x] Each entry shows its sample, its word and its count; a list with one item per entry
- [x] The samples take their stroke, dash and tone from the module `GraphCanvas` draws with
- [x] Wraps on a narrow window; no colour alone (the word is always there)
- [x] Tests; README, inventory, showcase; catalogue from CI; CI green

## Evidence

- Commits on Sigrid's `develop`: 9088071 (`GraphLegend` in `/graph`; `graph-lines.ts` holds every value a line is
  drawn with; `linesOf` puts them on each line as custom properties and one rule of graph.css draws lines and samples),
  6e86a3c (review fixes: the seven line classes no rule read are gone and the tests check the properties; fallbacks to
  the default line; the count says what it counts; `lineVars` returns the same object for the same look), aef20b5
  (catalogue).
- CI: runs 45294041933 and 45297415691 red only on the catalogue; run 45297921919 on aef20b5 green.
- Review: one reviewer on 9088071, who compared every state of a line before and after against React Flow 13.0.2: no
  visual change. Fixed in 6e86a3c (not reviewed again).
- Left: a screen reader hears the word twice («Calls, 12 calls»); route and apart lines still get a new `data` on each
  change of choice; Daodan writes its summary («N relazioni visibili») beside the legend with `Text`.
