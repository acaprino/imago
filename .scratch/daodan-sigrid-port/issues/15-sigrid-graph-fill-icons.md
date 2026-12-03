# 15: What the port needs of Sigrid: a canvas that fills, and the icons of a code map

**What to build:** in Sigrid, (a) `GraphCanvas` `fill`: the canvas as tall as the region that holds it, as
`VirtualList` `fill` and `Page` `fit` are, so an app with no class can give it a height; (b) icon names an app of a
code map needs, generic and in the one set (Lucide): `branch`, `code`, `external`, `graph`, `layers`, `package`,
`key`, `device`, `gateway`, `globe` (each only if no name Sigrid has says it). Then a release by the owner (minor).
Spec: `spec-phase-3.md`.

**Blocked by:** None (can start immediately). An owner release (5.1.0) is needed before tickets 17 and 22.

**Status:** done (2026-11-24), released in v5.0.1

- [x] A canvas with `fill` takes the height of its region and gives it up with it; without it the box is as today (384px)
- [x] The icon names are drawn by Lucide, listed with the others, and no existing name says the same thing
- [x] README, inventory, showcase, tests, catalogue from CI; CI green

## Evidence

- Commits: c7dd8ef (fill, icons), 9f79694 (review fixes: the canvas never covers what follows it, floor 224/232px, a
  moved view survives a resize with `layoutKey`), 23c9c16 (catalogue). CI 45358779998 and 45359271189 (green).
- Review: one reviewer for spec and standards; fixed. Released in v5.0.1 (another session's release PR #34).

