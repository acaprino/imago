# 03: Commands with keys, from one registry

**What to build:** an app declares a command once, near its state, with a label, a group, a key and a condition; the key runs it from anywhere in the window except while typing in a field, the palette lists it when it is available, and Ctrl+K opens the palette in every app.

**Blocked by:** None (can start immediately).

**Status:** done (2026-11-23)

- [x] A provider and a hook register a command for as long as the declaring component is mounted
- [x] Any key or combination runs its command (`Ctrl+F`, `Escape`, `F6`, `Shift+?`); keys are shown in the platform's words
- [x] A key typed into a field, an editable area or an element that claims its keys does not run a command
- [x] A command whose condition is false neither runs nor shows in the palette
- [x] `CommandPalette` reads the registry when given no list; a passed list keeps working
- [x] Ctrl+K (Cmd+K on a Mac) opens the palette as a command of the registry
- [x] Tests drive these behaviours through the public provider, hook and palette; docs and catalogue updated; CI green

## Evidence

- Commits on Sigrid's `develop`: c32790b (the registry), b7e0308 (catalogue), 84d4ae5 (review fixes), 8d466ee
  (catalogue).
- CI run 45181916427 on 8d466ee: green, with the 7 tests of `test/commands.test.tsx` (keys from anywhere, fields,
  controls, surfaces, widgets, `ownKeysIn`, `when`, unmounting, `+`, `Shift+?`, AZERTY digits, Cyrillic, AltGr, Mac,
  the palette's order, groups, dimmed commands and the latest `run`, `palette={false}`, `formatKeys` with words).
- Reviews: Spec and Standards. Fixed: the stale `run`, Escape in fields, `+`, Mac and layouts, widgets' keys, dimmed
  commands (docs/patterns.md), key words, the inspector as a sheet, order, SSR, `palette={false}`, paired `open`.
- Left as judgement: a surface keeps every plain key; two available commands on one key do not fail (the last declared
  runs); `ownKeysIn` is given to the guard and the registry apart; `Command` and `CommandDeclaration` stay two types.
- For Daodan's port: the App page declares its screens in a loop; with a hook that is one component per command (a list
  form may be wanted then).
