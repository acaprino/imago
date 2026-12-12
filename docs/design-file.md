# Imago design file

The canon of Imago: who owns what in an app of the suite, and the rules of the shell. Every other document agrees with it.
Read it before UI work.

**The look and the components are Sigrid's. The shell is Imago's. The screens are the app's.** Imago has no CSS, no token
and no control of its own (decided by the owner on 2026-11-24): it puts Sigrid's parts together, once, and gives Sigrid's engine
the look of the suite.

## The documents

| Document | What it holds |
|---|---|
| This file | The rules, and what a program and a person check |
| [using-imago.md](using-imago.md) | How an app depends on the package, what it exports, the window's wiring, the icons, the check, and the table "Moving from 0.4.1" |
| [desktop-shell.md](desktop-shell.md) | The window: the techniques on Windows 11, the crate `imago-shell`, the wiring in order, WebView2 recovery |
| [verification.md](verification.md) | What has been run on a real window, and what has not |

The design system up to 0.4.1 (the CSS, the renderers, the two looks, the graphs) is gone; its removed names are listed in [using-imago.md](using-imago.md) ("Moving from 0.4.1").

## Who owns what

| Layer | What it is | Where |
|---|---|---|
| Sigrid | The components, the theme engine and the semantic interaction bridge: colour, type, spaces, density, motion, states, events, words. It knows no app | `@acaprino/sigrid`; its rules are its `DESIGN.md`, and its `agents/catalog.json` says which entry exports each name |
| Imago | The base shell of the suite: the window, the frame, the palette, the notices, the R12 undo bridge, the look as a theme preset, the icons, the identity of an app | `@acaprino/imago` and the crate `imago-shell` |
| App | Its screens, its data and its commands, made of Sigrid's parts | the app |

- A rule about how a part looks or behaves is Sigrid's. Imago does not restate it and does not override it.
- Imago re-exports nothing of Sigrid: an app imports a part from the entry of Sigrid that has it.
- Sigrid and React are peers, so that an app has one copy of each.
- A part the suite needs and Sigrid lacks is added to Sigrid, not to Imago or to an app.

The app calls, each once: `defineApp`, `startApp`, `AppWindow`. Inside: `useNotify`, `useNotices`, `useWindow`, `useGlass`, `useLook`,
`useMotionChoice`, `useSoundChoice`, `useFocusKept`, `focusContent`, and `ScreenBoundary` round a part that may fail.
[using-imago.md](using-imago.md), section 3, has them.

The `shell-import` rule keeps one owner for each window-wide component or controller.

- `AppWindow` owns the frame (`AppShell`, `ThemeShell` and `FrameShell` are all frame entry points), `TitleBar`, `WindowControls`,
  `CommandPalette`, `useWindowControls` and `useSnapLayouts`.
- `startApp` owns `CommandsProvider`, `InteractionProvider`, `useInteractionUndo`, `Toasts`, `useDesktopGuard` and `useZoom`.
  Use `useNotify` for notices and `useWindow` for zoom.
- The shell applies the theme once (`applyThemePreset`, `applyKeptScheme`, `useSchemeCommands`, `IconProvider`), owns motion
  (`MotionProvider`, `applyKeptMotion`, `useKeptMotion`, `useMotionCommands`) and plays sounds (`InteractionSound`, `useKeptSound`).
  Apps offer settings through `useLook`, `useMotionChoice` and `useSoundChoice`.
- The shell handles native integration through `TauriNative`, including `useTauriNative`, `useNativeHost`, `useBackNavigation`,
  `useHaptics` and `useWindowTheme`. A second listener can act twice on one gesture.
- Apps compose their own `Sidebar`, `Inspector`, `Panel`, theme previews, settings and commands (`useCommand`).

## Principles and philosophy (for developers and coding agents)

Imago adds a shell philosophy on top of Sigrid's design rules so both human developers and AI coding agents build calm,
consistent and visceral suite apps without inventing glue code or custom styles:

1. **One shell, zero visual code in apps.** An app composes only Sigrid's primitives, components, layouts (`Column`, `Cluster`,
   `Grid`, `Cell`, `Split`, `Panel`, `ContentSplit`, `SplitPane`, `Tabs`, `Card`) and assemblies inside `AppWindow`. It writes
   no class, no inline style and no stylesheet (`sigrid-check` with `own-class`, plus `imago-check`). When a screen needs a
   missing generic capability, add it to Sigrid instead of building a one-off control in the app.
2. **ADHD-first calm and clarity.** Neutral surfaces keep focus on content; the app's single hue (`defineApp`) marks only
   action, selection and state. Keep at most one solid primary `Button` per screen (solid red only to delete), keep shared
   controls stationary across views, avoid decorative icons, gradients or loops, and ensure every press acts immediately
   without waiting for motion (`< 250 ms` gesture-only transitions; zero motion under reduced motion).
3. **One declarative interaction bridge over ad-hoc wiring.** Declare every user action once with `useCommand` (sync or async
   `run`, optional `cue`, `undo`, `tone`) inside the shell's `CommandsProvider`, which mounts `InteractionProvider` automatically:
   - **Declarative controls, never split handlers:** bind buttons directly with `Button` (`command` for registered commands,
     `onAction` for local actions with automatic busy lock and `confirmText`, and `hold` for hold-to-confirm destructive
     actions). Never pair `command` or `onAction` with a parallel `onClick` (`sigrid-check` enforces `command-with-onclick`),
     and optionally augment `SigridCommands` and `SigridCues` so command and cue ids are checked at compile time.
   - **Undo-first for reversible actions (R12):** attach `undo` to `useCommand` or `Button` (`onAction`) instead of asking with
     a dialog or building manual toast and keyboard listeners. Imago's shell mounts `useInteractionUndo` once: every commit
     carrying `undo` opens a notice through `useNotify` with the `Z` hint, keeps up to ten entries in reverse time order,
     blocks double undo and binds `Z` outside text fields and `ownKeysIn`. An undo that fails (it throws, rejects or
     returns `false`) says so in the place of its notice, as an error that stays, with a button that tries it again.
     Reserve `ConfirmDialog` for irreversible destruction only.
   - **Cross-component cues over prop drilling:** link an action to a distant `Count` (`cue` prop), badge or section with `cue`
     and `useInteractionCue` (coalesced within `CUE_COOLDOWN_MS`, 160 ms, so bulk updates stay calm) rather than effect chains.
   - **Single root observer for feedback, haptics and sound:** the shell mounts Sigrid's `InteractionSound`, `useNativeHost`,
     Android `useBackNavigation` (overlay dismissal plus double-press root exit notice), mobile `useHaptics` and mobile
     `set_system_bars` theme sync once for the window; an app offers the sound choice in its settings with `useSoundChoice` and
     Sigrid's `SoundSettings`, and plays no sound or haptic by hand. Subscribe once with `useInteractionEvents` only for custom
     analytics or extra native commands (`useInteractionFeedback` from `@acaprino/sigrid/tauri`).
4. **Built to be verified by people and coding agents.** Never guess a component name or prop: read Sigrid's `agents/catalog.json`
   and run `npx imago-check` and `npx sigrid-audit` (Sigrid's unified audit: `sigrid-check`, the theme, the scale and the
   flows) before finishing UI work. For end-to-end verification, Playwright and coding agents can read the active bridge's
   trace and orphan diagnostics from `window.__sigridInteractions` alongside accessible roles, and measure a screen as it is
   drawn with `auditPage` of `@acaprino/sigrid/page-audit`.

## Shell behaviour
- The person collapses the sidebar to its rail, and opens it again, with the button at its head and with a command of the palette.
  It is open at first, and the choice is kept under the app's own storage key, as is the width the person drags it to. Its
  head is the name of the list and its count.
- An app with an engine that takes the keys for itself (a terminal, a code editor) gives `ownKeysIn` to `defineApp`: the selector
  of those engines, `'.xterm, .cm-editor'`, and no other. In them the shell takes away no key of the browser and runs no key of a
  command, so Ctrl+R, F and K reach the engine; everywhere else the shell's keys stay as they are. An app never calls
  `useDesktopGuard` or `CommandsProvider` itself.
- The zoom is the shell's: `useWindow` gives its level (`zoom`) and `setZoom`, for a setting of the app. An app starts no `useZoom`
  of its own, and keeps no level of its own.
- An app whose screen must stay clear keeps its notices: `keepNotices` in `defineApp`, and `useNotices` for the place it draws them
  in (a drawer, behind a bell with the count of those to read). A notice that asks for nothing then does not float; an error, and a
  notice with a button, float in every app.
- What ends while the person is elsewhere is said on the desktop (`tell` of `useWindow`), only for what they wait for, and the app
  has a setting to turn it off. It is never the one place a thing is said: what it says is on the page too.
- The app names its language (`lang` of `defineApp`) and translates nothing of Sigrid or of the shell: where Sigrid speaks it
  (English and Italian) its parts and the shell's own words are in it, with its dates and numbers (`WordsProvider` with
  `WORDS_BY_LANGUAGE` and `LOCALE_BY_LANGUAGE`). `words` of `defineApp` is for a word the app wants to say its own way.
- How the app moves and how it sounds are the person's choices, kept between starts under the app's own storage keys, and the
  shell puts them on the whole window. Motion is a group of commands of the palette in every app (no motion, and Sigrid's
  presets); an app's settings offer both with `useMotionChoice` into Sigrid's `MotionChoice` and `useSoundChoice` into
  Sigrid's `SoundSettings`. An app starts no `useKeptMotion`, `InteractionSound` or `useKeptSound` of its own.
- A prop is added to `AppWindow` when a second app needs it. Until then the need is met by a region.

## The look

The default is the suite's Xiox appearance. `ts/preset.ts` extends Sigrid's Dreamdiver with the system font, inherited
headings and a slate ground. Giving the ground explicitly asks Sigrid to generate both surface ladders, including the
glass levels. The title bar and sidebar sit on the ground, with a single sheet above it. The system face on Windows is
Segoe UI. The default loads no font files or optional icon packs.

- The app gives one accent as `#rrggbb`. Sigrid resolves it for each scheme, generates the surfaces and maintains contrast.
  `themeSpec` gives consumers the resolved `ThemeDef`. The complete preset drives the window, including its type,
  density, region tints, icon pack, sound pack and motion. The startup path and live updates use the same preset.
- A spot marks something that needs attention, such as a due date. It follows the preset's harmony by default.
  `quiet` uses an analogous spot, `balanced` and `loud` use a complementary spot. An app can supply a colour or `none`.
  A state has a `Badge` with a tone and a word.
- The defaults are Balanced tone, compact density, boxed keys, divider borders, 4/6/10 px corners and bold tabs.
  Controls are 32 px high on desktop. Touch layouts use Sigrid's larger targets. A plain text tab label reserves
  room for its bold weight even when another view is active. The status strip is 40 px high.
- Apps can choose Dreamdiver, Neo-Tokyo, Margin, Kinetic or Ashfall. Each keeps the Imago sheet, navigation, shortcuts
  and app identity. Ashfall's quiet chrome in Sigrid 0.0.34 uses 3 px corners on checkboxes and segmented controls
  and 4 px on navigation. Its small radius in Imago matches the smallest of those controls. Larger corners stay as defined.
- Use `useLook` for a live preview. The app supplies its initial appearance in `defineApp`. Reset restores those choices
  for this window. Scheme, glass, motion and sound have independent storage and survive a visual reset.
- The default motion is Calm with Fluent curves at 90% duration. The palette and settings share one saved choice.
  Reduced motion on the system takes precedence. Interaction sounds start off. Settings preview the same pack the
  shell plays. Never play a second sound or haptic for the same action.
- Start in dark. The palette offers light, dark and system. The title bar switch before Commands names the opposite
  of the drawn scheme, including when following the system. The switch chooses and saves that scheme.
- Browsers use solid surfaces. The main Windows window uses the person's glass preference, initially the program's
  `Options::glass`. The Glass command and `useGlass` update it without a reload. Sigrid supplies the translucent
  levels. Windows can replace acrylic with a solid colour. A secondary window uses the clear material.
- The Windows startup ground for the default preset follows Sigrid's `--color-sidebar-paper` in both schemes.
  `tests/preset.test.ts` checks the native constants against the engine. A custom native material belongs to the host.
- Check normal text at 4.5:1 and control boundaries at 3:1. Keep the sources free of app stylesheets, classes and inline
  styles. Run `sigrid-audit` on the sources and `auditPage` on the rendered page.

## The frame

- One frame: Sigrid's `AppShell` with `frame="sheet"`, and `desktop` in a window. The regions are its own: title bar, views,
  status, sidebar, content, inspector, actions, footer. The inspector is docked at the end, or beside the sidebar when the app asks for it
  (`inspectorAt="sidebar"`: details chosen in the sidebar open next to it); as a panel under 1000px it covers the end.
- The title bar holds, in this order: the brand, the views, the room that moves the window, the view's tools, the switch of
  light and dark, "Commands" with its key, and in a window the three buttons. The switch stays at every width, an icon alone. The shared controls keep their places from one view to the next.
- The views use `ToolbarTabs` in the title bar from 860px and in a row under it from 620px to 860px and in any narrower window.
  Under 620px in a browser, they use `BottomTabs` at the foot.
- Every view is also a command, the one in use checked. `Ctrl+K` opens the palette; `Ctrl+F` is the search of the view, and where
  there is none the shell says so; `F6` goes to the next region.
- A phone (under 620px in a browser) has no foot; from 1000px the foot also names the keys that work now (`KeyHints`).
- What had the focus and goes gives it to the content; a view opened from the palette does too, one opened from the bar keeps it.
- The notices are one stack. One goes by itself, an error stays until it is closed, and one with the id of another takes its
  place and is read again.
- A screen that fails while it is drawn says so in its place, with a button that draws it again; the bar stays, and another view is drawn.
- The shell throws no screen away: the app decides what each view mounts, and what two views share stays when the view changes.
- Nothing overflows sideways, at any width from 340px.

## The window

- The page asks where it runs (`readHost`). Desktop Tauri gets window controls, drag regions and the desktop guard.
  The main window communicates with the `imago-shell` crate through `@acaprino/sigrid/tauri`. A browser loads no Tauri code.
- On mobile Tauri, Sigrid syncs the system bars and sends haptics. Android Back closes an overlay first, then uses
  history. At the root the first press shows a localized prompt for two seconds, even with `keepNotices`.
  A second press within that interval exits.
- The window is hidden until the page has drawn and its theme was told, and has the ground of the look, or its glass, until then,
  so that no start flashes. An app passes `on_run_event` to the run loop: without it a window built again ends the app.
- The choice of light, dark or the system's and the scheme drawn are both told, when either changes.
- A window of the app's own besides the main one (a notice that floats over the desktop) is started with `startApp(..., { secondary: true })`: the
  shell asks the plugin nothing, which serves the main window alone, the page paints no ground (Sigrid's material `clear`) and follows the
  scheme the main window keeps. It is the app's to build and to show; it has no frame, no commands of the shell and no glass.
- A call the person asked for (a window button, the zoom) that fails is said in a notice. What the page tells the window by itself
  is written in the console when it fails.

The techniques and the wiring are in [desktop-shell.md](desktop-shell.md).

## The icons of the executables

Each app has one icon, in `icons/`: its colour as a rounded square, and the capital initial of its name. The window program,
the command-line program and a page served in a browser all use it. An app copies the files and never draws its own.

## What a program checks

`imago-check` is a program of the package. An app runs `npx imago-check` before it says UI work is done, and in its CI. It
reads the `"imago"` block of the app's `package.json` ([using-imago.md](using-imago.md), section 6), prints each finding as
`file:line  rule  message` and exits 1 on any finding. What an app draws is checked by Sigrid's tools: `sigrid-audit` on its
sources (`sigrid-check` is one of its parts), and `sigrid-look` or `auditPage` on its pages as drawn.

| Rule | What it reports |
|---|---|
| `shell-import` | A part of Sigrid the shell draws, imported by the app's own sources |
| `removed-name` | A name the package removed (the table "Moving from 0.4.1"), with what replaces it, in the app's sources and tests |
| `pin-mismatch` | An npm pin of Imago that is not the asset of a release, a Cargo pin that is not a tag, or the two at different versions |
| `app-icon` | An icon file that is not the package's, byte for byte |
| `agent-rules` | An explicitly configured agent file without the path of this file in the installed package |

An exception is a comment on the line or the line above, `imago-check: allow <rule> — <reason>`; without a reason it allows
nothing. The program prints every exception it accepted. Every rule fails the run.

## What a person checks

- The confirming button of a destructive action carries the verb and the object, and the dialog names the consequence.
- At most one primary action is in sight, and it is not destructive without Undo or a dialog.
- The words are in the app's language, Sigrid's own included.
- The real window, in both themes: the buttons, the drag, Snap Layouts, the zoom, the first frame. What has been seen so is
  in [verification.md](verification.md).
