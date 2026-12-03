# 04: The keys that work now, in the window's foot

**What to build:** the foot of the window lists the keys of the commands the app names that are available now, and the list changes as they become available or not; on a phone it is not shown.

**Blocked by:** 03: Commands with keys, from one registry.

**Status:** done (2026-11-23)

- [x] A key-hints component shows, for each named command available now, its key and its label as plain text (R5)
- [x] A command that becomes unavailable leaves the list, and comes back when available
- [x] Hidden with a coarse pointer at phone widths
- [x] Tests, docs and catalogue; CI green

## Evidence

- Commits on Sigrid's `develop`: 12190f4 (KeyHints), 0c640f8 (a key that is not a command, `{ keys, label }`, for the
  frame's F6), with catalogues be5222d and 1fb6ba5.
- CI run 45186392992 on a5f98b2 green, with `test/key-hints.test.tsx` (order, availability coming and going, plain
  text, hidden on a phone by its class, the app's name, a key that is not a command).
- Reviews: Spec (F6 could not be named: fixed) and Standards. Left as judgement: the list cuts with `overflow-hidden`
  where `OverflowList` would count; an id named twice gives two items; with no `CommandsProvider` it draws nothing;
  the starter examples still write their keys by hand (they change with the default of `own-class`).
