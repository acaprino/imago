# 11: Light, dark and the system's look as commands of the registry

**What to build:** Sigrid declares three commands in the registry, in a group of their own: light, dark, the system's.
The app passes its theme and the key under which the choice is kept; the choice is applied at once, kept, shared by
the pages that use the same key, and the system's follows `prefers-color-scheme` live. The smaller form wins (a hook,
or a prop of `CommandsProvider`). Spec: `spec-phase-2.md`, stories 8–11.

**Blocked by:** None (can start immediately).

**Status:** done (2026-11-23), released in v5.0.0

- [x] Three commands in the palette, in their group, the one in use marked
- [x] A choice applies the app's theme in that scheme at once and is kept under the app's key
- [x] A second page (provider) with the same key reads the same choice
- [x] The system's choice follows a change of `prefers-color-scheme` while the page is open
- [x] The kept choice is applied before the first paint where it can be (no flash of the other scheme)
- [x] Tests through the palette and the registry; README, inventory; catalogue from CI; CI green

## Evidence

- Commits on Sigrid's `develop`: 39cde2f (`useSchemeCommands`, `applyKeptScheme`, `checked` on commands, the palette's
  check), 42eb11a (review fixes: storage read first, «Light theme», «Dark theme», «System theme», icons `sun`, `moon`,
  `appearance`, the README honest about the first paint and the window's frame with `useWindowTheme`, no storage read
  on the server, tests independent, a demo in the showcase's palette), f3d5785 (catalogue; a comment that named the
  shell reworded for `test/no-shell.test.ts`).
- CI: runs 45277657429 and 45281927421 red on the catalogue (and no-shell on the second); run 45282374248 on f3d5785
  green.
- Review: one reviewer for spec and standards on 39cde2f; fixed in 42eb11a (not reviewed again).
- Left: with a storage that is full, choosing does nothing (storage wins while readable); the first paint can show the
  system's scheme for a moment when the stylesheet paints before the entry file (the README says so); the showcase
  demo uses its own setter. Daodan's values under `daodan.theme` read as they are; `daodan.look` (ONI) is not read.
