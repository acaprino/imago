# Commands and keys in Sigrid

Type: grilling (HITL). Blocked by: none.

## Question

Both pages register commands with a title, a group, a key and a condition (Imago's `createRegistry` and `mountApp`):
the palette lists them, a key runs them, the foot of the window lists the keys that work now, F6 moves between the
regions, Ctrl+F searches the view. Sigrid has `CommandPalette` with a list of commands and `useCommandKey` for Ctrl+K.
What does Sigrid add so that the app only declares its commands: a registry with keys, the footer's list of keys, the
move between regions?

## Resolution (2026-11-23, owner, closed)

- Sigrid gets a registry of commands: an app declares each command once, near its state (a hook such as `useCommand`),
  and the palette and the keys read it; no list is passed by hand.
- A command may have any key or combination (Escape, F6, Ctrl+F), written in the system's words (Cmd on a Mac); it does
  not fire while the person types in a field; a command not available now neither fires nor shows in the palette.
- A Sigrid component lists in the window's foot the keys that work now, read from the registry; the app chooses which;
  hidden on a phone (R5).
- `AppShell` moves the focus between title bar, sidebar, content and inspector with F6 and Shift+F6, always, with no
  code of the app.
- Ctrl+K (the palette) is a command the registry already holds; Ctrl+F («Cerca in questa vista») is a command Daodan
  registers with its own search.
