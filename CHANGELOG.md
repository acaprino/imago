# Changelog

One section per release, newest first: `## <version>` and what changed for whoever uses the app. The section of the
version the files hold is the release's notes on GitHub; the pull request into main is refused without it.

## 0.0.7

- Imago now requires Sigrid 0.0.34 or later. Existing apps retain the Xiox frame, system font and storage keys.
- `defineApp` accepts `preset`, `harmony` and `tone`. `useLook` previews a complete theme in one window and restores the
  app defaults without changing the saved scheme, glass, motion or sound. Optional icon packs load on demand.
- The native default ground matches the new palette. Sigrid's `TauriNative` sets host markers, syncs mobile system
  bars, sends haptics and handles Android Back. The exit prompt stays visible even in apps that keep ordinary
  notices in an inbox. Android root exit requires Tauri 2.12 or later.
- The responsive drawer closes when the rail appears. UI Studio demonstrates the five presets, editable colours,
  clipboard feedback, asynchronous actions, sortable tables, expandable cards and shared undo.
- `imago-check` detects duplicate frames, theme and motion providers, desktop controls and zoom management.

## 0.0.6

The release build failed before publication. Version 0.0.7 includes these changes.

The shell wires Sigrid's native Tauri desktop and mobile hooks once at the root so apps need no platform glue.

- **Native host markers and overscroll lock.** `ShellProvider` calls `useNativeHost()` automatically on Tauri desktop and mobile, stamping `data-native-host`, `data-tauri` and `data-platform` on the root.
- **Mobile haptics, Android Back and system-bars theme sync.** On Tauri mobile, the shell subscribes `useHaptics` to Sigrid's interaction events, intercepts Android Back (`useBackNavigation`: closes open Sigrid overlays first, walks history, then asks for a second press with a localized notice `backToExit` before exiting), and syncs mobile system bars (`set_system_bars`) with the resolved scheme and `--color-paper` ground colour.
- `imago-check` (`shell-import`) now flags direct app imports of `useNativeHost`, `useBackNavigation`, `useHaptics`, `useTauriNative` and `TauriNative`.

## 0.0.5

The shell takes more of Sigrid 0.0.25, so an app writes less of its own.

- **Language.** An app in English or Italian translates nothing: `lang` of `defineApp` chooses Sigrid's own words and the
  shell's, with the dates and numbers of that language. `words.sigrid` and `words.shell` stay, for a word the app says its
  own way. An app that passed a whole Italian translation of Sigrid in `words.sigrid` can delete it.
- **Motion is the person's choice.** The suite's motion (Calm, Fluent, at 90%) is where it starts; «No motion» and Sigrid's
  presets are commands of the palette in every app, and the choice is kept between starts. `useMotionChoice` gives the
  choice to an app's settings, for Sigrid's `MotionChoice`.
- **Sound is the shell's.** The shell plays Sigrid's interaction sounds once for the window, off until the person turns
  them on, and kept. `useSoundChoice` gives the choice to an app's settings, for Sigrid's `SoundSettings`. An app that
  mounted `InteractionSound` itself removes it: `imago-check` now reports it, with `useKeptSound`, `useKeptMotion`,
  `applyKeptMotion` and `useMotionCommands` (rule `shell-import`).
- `storage` of `defineApp` takes two optional keys, `motion` and `sound`; left out, they are the app's id with `.motion` and
  `.sound`.
- An undo that fails says so in the place of its notice, as an error that stays, with a button that tries it again
  (`undoFailed` and `retryUndo` of `ShellWords`).
- The width the person drags the sidebar to is kept, under `storage.sidebar` with `.width`.
- The documents name `sigrid-audit`, Sigrid's unified audit, as the check of an app's sources beside `imago-check`, and
  `auditPage` for a screen as drawn.

## 0.0.4

- Require Sigrid 0.0.25 or later. This brings Sigrid's updated Dreamdiver icon set and 16 new semantic icons to suite apps.

## 0.0.3

- The preset no longer asks Sigrid for strong control borders (`controls: 'strong'`): fields and outline buttons take
  Sigrid's own weight, so an app can use soft fields (`FieldDefaults variant="soft"`) with no dark outline.

## 0.0.2

- Require Sigrid 0.0.23 or later for its Neo-Tokyo icons and updated focus and contrast styles.
- The demo uses Sigrid's colour picker for custom accents and for automatic, custom or disabled spot colours. The `quiet`
  spot uses analogous harmony, and `balanced` and `loud` use complementary harmony.
- The shell starts with solid surfaces and uses glass when it is enabled in the window. The active view's underline follows
  Sigrid's updated Calm motion timings.

## 0.0.1

- The numbering starts again from 0.0.1: the earlier releases (1.x) were withdrawn and their downloads are gone.
- The package's peer `@acaprino/sigrid` is `>=0.0.6`: an app may take every later release of Sigrid.
