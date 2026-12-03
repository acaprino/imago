# Spec: Imago, the base shell, built with Sigrid

Status: scope, for the owner's decisions (at the end). Date: 2026-11-24. Nothing was changed, built or run.

The owner (2026-11-24): «imago è la shell base stile xiox like, che usa sigrid sapientemente, ed è la base di shinatama, daodan, muro, mukade ecc».

| Layer | What it is | Who uses it |
|---|---|---|
| **Sigrid** | Components and the theme engine. It knows no app | Imago, the apps' screens, Ethel, Qamille |
| **Imago** | The base shell in Xiox's style, **made of Sigrid's parts**: the window (crate `imago-shell`), title bar, frame, commands, palette, light and dark, notices, the theme preset | Shinatama, Daodan, Muro, Mukade, Xiox |
| **App** | Its screens and its data. No frame, no window code | — |

Read at: Imago 6a3f77a (crate = v0.4.1), Sigrid v6.0.0, Daodan `port-sigrid` c5c5e4fae, Xiox 3ebf1b1, Muro 86b9a4a, Mukade ca72a72, Shinatama e5bd8a0.

## Problem

The same shell is written in five apps. Lines that draw or wire the window and the frame, not the app's function:

| App | Native side | Page side |
|---|---|---|
| Xiox | `shell.rs` 172, `desktop.rs` 287, `chrome.rs` 103, `single_instance.rs` 212, ~90 of `main.rs` (place, build) | `frame.ts` 67, `look.ts` 25, part of `main.ts` (545) |
| Mukade | `shell.rs` 412 | `frame.ts` 116, `window.ts` 21, `look.ts` 10, part of `main.ts` (943) |
| Muro | `shell.rs` 347, `single_instance.rs` 209 | `App.tsx` 195, `window.ts` 101, `theme.ts` 62, `sigridTheme.ts` 80, `mount.tsx` 17, `ErrorBoundary.tsx` 35, `notices.tsx` 25 |
| Shinatama | `native_frame.rs` 96, `webview_recovery.rs` 300, part of `presentation.rs` (306) | `shell-frame.ts` 61, `desktop-shell.ts` 65, `window-controls.ts` 12, part of `presentation.ts` (264) |
| Daodan | none yet | `app/main.tsx` (148) and `src/main.tsx` (200): the frame twice |

Why the crate did not prevent it: it has no command, no state and no window events. It gives functions, and every app writes the same two commands (`set_window_theme`, `window_caption_maximize`:
Muro `shell.rs:152,167`, Xiox `shell.rs:41,55`, Mukade `shell.rs:31,49`, Shinatama `native_frame.rs:79`), the same map of overlays, the same recovery and the same wiring of the window's place
(Xiox and Mukade; **in Muro and Shinatama none was found that keeps the place**, and none in Shinatama and Mukade for one instance). On the page side Imago's shell is for strings and CSS classes, so Muro,
the one app on Sigrid, keeps a glue file that re-marks Sigrid's buttons for Imago (`Muro/apps/desktop/src/window.ts:61-67`).

**Premises of the brief, corrected:**

- Muro does *not* use `@acaprino/sigrid/tauri`: «not used yet: nothing of it has run against imago-shell» (`window.ts:5-9`). It uses Imago's `ts/shell`. So Sigrid's entry has never run on a real window of the suite **[verify]**.
- Xiox, Mukade and Shinatama are not React: they are strings and DOM on `@acaprino/imago/ui` (21, 34 and 59 different names imported). Their migration is a rewrite of the interface, not a change of the frame.
- The map and Daodan's destination say «no `@acaprino/imago` dependency». With the owner's correction it becomes «none but the new shell»; the rule written on 2026-11-23 in Xiox, Mukade, Daodan and the others
  («Until this app is ported from Imago to Sigrid…», e.g. Xiox `AGENTS.md:141`) is corrected too.
- Glass: Sigrid forbids it and the look proposal (`look/proposal.md`) takes the opaque surfaces, while the crate's window is glass only (`theme.rs:159`, `:186`).

## Solution

Two things with one version: the npm package `@acaprino/imago` (a React shell on Sigrid) and the crate `imago-shell` (the window, as a Tauri plugin). An app writes its identity, its views and its screens.

### 1. The React shell: `@acaprino/imago` (a new root entry: there is none today)

```ts
import { defineApp, startApp, AppWindow, useNotify, useWindow, ScreenBoundary } from '@acaprino/imago'

export const DAODAN = defineApp({
  id: 'daodan', name: 'Daodan', lang: 'it',
  accent: '#006398',                       // the one colour; the preset makes light and dark from it
  words: WORDS,                            // Sigrid's words and Imago's own, in the app's language
  storage: { scheme: 'daodan.theme', zoom: 'daodan.zoom' },  // the keys the app already has
})

startApp(DAODAN, document.getElementById('app')!, <App />)

<AppWindow
  views={[{ id: 'analysis', label: 'Analisi', icon: 'layers', command: 'Vai ad Analisi' }, …]}
  view={view} onView={go}
  tools={…}                 // between the room that moves the window and «Comandi»
  status={…} sidebar={…} inspector={…} actions={…}
  footer={…} hints={['daodan.search', { keys: 'F6', label: 'Area successiva' }]}
  search={find}             // Ctrl+F; null: the view has none, and the shell says so
  contentLabel="Analisi"    // default: the view's label
><Screen /></AppWindow>
```

| It does, for every app | With what of Sigrid | In place of |
|---|---|---|
| Before the first paint: the kept scheme, the preset | `applyKeptScheme`, the theme engine | Daodan `app/main.tsx:144`, `src/main.tsx:197`; Muro `sigridTheme.ts`, `theme.ts` |
| Providers: words, commands, palette, one stack of notices | `WordsProvider`, `CommandsProvider`, `CommandPalette`, `Toasts` | Daodan `app/main.tsx:140,147`, `src/main.tsx:193,199-200`; Muro `notices.tsx` |
| Title bar: brand, views, room to drag, tools, «Comandi Ctrl K», the three buttons in a window | `TitleBar`, `Toolbar*`, `WindowControls` | Daodan `app/main.tsx:100-106`, `src/main.tsx:147-154`; Muro `App.tsx:140-153` |
| Views where the width puts them (decision 4 below) | `ToolbarTabs` in the bar, under it, or at the foot | Daodan `bottomBar` (620px), Muro `tabs` (860px): two rules today |
| A command for each view (checked), Ctrl+F, light/dark/system, the palette's key, F6 | `useCommand`, `useSchemeCommands`, `AppShell` | Daodan `app/main.tsx:89-95`, `src/main.tsx:73-85` |
| The frame: the sheet, `desktop` in a window | `AppShell frame="sheet"` | Daodan `:128` and `:178`; Muro `App.tsx:161` |
| The foot: the service's line and the keys that work | `KeyHints` | Daodan `app/main.tsx:122-126` |
| A window: where it runs, drag, buttons, snap layouts, zoom, the browser's keys off | `@acaprino/sigrid/tauri`, `useDesktopGuard` | Muro `window.ts`; Imago `ts/shell`, `ts/tauri.ts` |
| The theme told to the window: the choice *and* the scheme drawn | Imago's own hook (Sigrid's `useWindowTheme` sends only on a change of the scheme drawn) | Muro `window.ts:94` |
| `useWindow()`: title, progress and attention on the taskbar, the window shown again | the plugin | Xiox `chrome.rs`, Muro's `muro-shown` event |
| `ScreenBoundary`: a screen that fails says so in its place, the bar stays | `Note` | Muro `ErrorBoundary.tsx` |
| The focus kept when what held it goes | — (logic, nothing drawn) | Daodan `app/frame.tsx:35-47` |

It does **not** hold: screens, panels, what an inspector shows, the server of an app, settings pages, tray menus. Its source has no class, no style and no stylesheet: `sigrid-check` with `own-class` is clean on it, as on the apps.

**The role of `AppShell frame="sheet"`.** It stays Sigrid's and stays the only drawing of the frame; Imago chooses it, once, with its regions in one order. An app of the suite never writes `AppShell`, `TitleBar`, `WindowControls`,
`CommandPalette`, `CommandsProvider`, `Toasts` or `useSchemeCommands` itself (a rule of `imago-check`: `shell-import`). Ethel and Qamille keep using Sigrid's parts directly. `frame="line"` is not offered by Imago.

**Sigrid's `/tauri` or Imago's `ts/shell`?** One way for each need (Imago's rule): Sigrid's hooks, which are React, tested with fake windows and already speak the crate's commands (`tauri/snap-layouts.ts:20-23` names them). Imago's
`ts/shell` and `ts/tauri.ts` (559 lines) go when the last app on strings goes. They stay in Sigrid because Ethel and Qamille use no Imago. Imago re-exports nothing of them.

**The preset** (`look/proposal.md`): Imago's, applied through `defineApp`, so that Sigrid's defaults, Ethel and Qamille do not change. Until the owner approves it the shell uses `colorTheme(accent)`, and nothing else waits for it.

### 2. The crate: `imago-shell` as a Tauri plugin

```rust
tauri::Builder::default()
    .plugin(imago_shell::plugin())                         // commands: set_theme, caption, ready, chrome
    .setup(|app| {
        imago_shell::open_main(app.handle(), Options {
            material: Material::Opaque { dark: GROUND_DARK, light: GROUND_LIGHT }, // or Material::Acrylic, as today
            origins: origins.clone(),                      // Origins: more can be allowed later (Daodan's server)
            reload_label: "Ricarica l'interfaccia".into(),
            ..Options::for_app(app)                        // data folder, minimum size, place kept, recovery
        })
    })
    .build(tauri::generate_context!())?.run(imago_shell::on_run_event);

imago_shell::single_instance::launch(&data_dir, background)   // First | Running | Closing, from Muro's
```

- As a plugin its commands have permissions of their own (`imago-shell:default`), so a page that is not local (Daodan's) is granted them in its capability with no application manifest (`tauri 2.12.5`, `webview/mod.rs:2080`: an app's command from a
  remote page is refused unless it is declared). Sigrid's `useSnapLayouts({ command: 'plugin:imago-shell|caption', … })` takes the name as a string: no change there. A plugin's name is its crate's (`tauri-plugin 2.7.4`, `build/mod.rs:150-162`: no underscore, `links` set and equal to the name), so `links = "imago-shell"` goes in `Cargo.toml` **[verify]**.
- The wiring moves in, once: overlays by label, recovery and rebuild (Mukade's, the fullest), the reload item, the theme for the first frame, the place, hidden until the page has drawn, the taskbar.
- The functions of today stay public while an app calls them: this step is additive.
- New: `Material::Opaque`, `Origins`, `single_instance`, `open_main`, `on_run_event`. A hook for an app that has something to save before a reload (Shinatama's `interface-reload-requested`, Mukade's pending writes).
- Not in: a tray, start with Windows, child processes and job objects (Muro and Shinatama have their own; Daodan gets one). To look at when a second app needs the same.
- The pins stay (`tauri = "=2.12.5"` and the WebView2 bindings): every app moves together.

### 3. What leaves Imago

| What | Lines | When |
|---|---|---|
| `css/` and `css/looks/` (tokens, controls, surfaces, ONI, glass) | 3,837 | when Shinatama leaves the old side |
| `ts/ui/` (string renderers, layers, palette, registry, sheets, tiling…) | 5,987 | same |
| `ts/graph*.ts`, with `d3-zoom` and `d3-selection` | 571 | same; only Shinatama imports `/graph` |
| `react/` (`Shell`, `Workbench`, `ListAction`, on the old classes) | 93 | with the new React entry: no app imports it |
| `ts/shell/`, `ts/tauri.ts` | 559 | with the last app on strings |
| the gallery of the old classes | 3,041 | replaced by the shell's own demo (below), then removed |
| `imago-check`'s rules on CSS and classes | most of 3,507 | become `sigrid-check`; what stays: `pin-mismatch` (npm and crate at one version), the removed names, `shell-import` |
| `tokens/` | — | replaced by the preset, when the look is approved |

Stays: the crate, the icons of the five apps (`icons/`), the demo program (`examples/demo`, now a sample app on the new shell), the capture. Every removed name gets its row in «Moving from…» of `docs/using-imago.md` and its entry in `removed.mjs` (Imago's `AGENTS.md`).

**Superseded by decision 1 = B (2026-11-24): the old side is deleted now; the «When» column above is void.** The earlier reasoning: until then the old side is frozen: fixed, not grown. It must stay in the repository, because Imago has two branches only and the apps pin it (Xiox, Mukade and Muro a tag, Shinatama a commit): deleting it first would leave Xiox, Mukade and Shinatama without fixes of the crate (they could not move to a tag that has the new crate but not the old CSS).

### 4. How an app receives it

Today `git+https://…#v0.4.1`, which runs `prepare` (`tsc`) at install: a compile, forbidden on the owner's machine. Proposed: a release asset `acaprino-imago-<v>.tgz`, as Sigrid's, already built; the crate by tag as today; `imago-check` keeps the two at one
version. Sigrid and React 19 are peers (`@acaprino/sigrid ^6`, `react ^19`: Sigrid 6 asks for 19), so that an app has one copy of each.

### 5. The order of the apps

| # | App | Why here | What it takes |
|---|---|---|---|
| 1 | **Daodan** | Already on Sigrid; no native window, so nothing to undo; two frames to merge; proves the remote-page case | D4–D6 of `tickets.md` |
| 2 | **Muro** | Already on Sigrid's `AppShell`; loses its glue file and its theme files; proves the embedded-page case and the tray | ~480 lines of page side and 347 of native out; keys `muro.theme` and `muro.zoom` kept |
| 3 | **Xiox** | 3,275 lines of page code; the look's reference: the first full rewrite on React, judged against its own screens | interface rewritten on Sigrid |
| 4 | **Mukade** | 5,836 lines; same shape as Xiox plus the reader and the chat | interface rewritten |
| 5 | **Shinatama** | 13,926 lines; terminals, tiling, browser tabs, code view: parts Sigrid may lack | interface rewritten, after the parts exist |

### 6. What of `port-sigrid` moves into it

| In Daodan now | Goes to |
|---|---|
| `viewer/app/main.tsx:8-10, 73-75, 89-110, 122-148` and `viewer/src/main.tsx:60-62, 72-85, 147-158, 168-200` (bar, tabs, narrow bar, commands, scheme, palette, notices, footer, root) | `AppWindow`, `startApp` |
| `viewer/src/page.ts` (look and key) | `defineApp` in `viewer/src/page.ts` (the accent and the keys stay Daodan's) |
| `viewer/app/frame.tsx:35-47` (`focusContent`, `useFocusKept`) | Imago; `ScreenPanel`, `FrameContext` and `Detail` stay (they are about Daodan's server and details) |
| Parts of `viewer/test/browser.mjs` on the bar, palette, F6, theme, narrow frame | Imago's demo tests; Daodan keeps those on its screens |
| `viewer/src/words.ts`: the words of Sigrid and of the shell | split: the shell's go through `defineApp` |
| Everything else (model, server, screens, scene, details, navigation, explorer) | stays |

Nothing of the port is thrown away. The merge of the port waits for it (the map).

## Seams and tests

- **React shell:** a host object (`readHost`, the Tauri `api`, storage, media) is passed by tests, as Sigrid's hooks already take theirs. Node tests with a fake window; a browser test (Playwright, in CI) of the demo at the widths where it changes; `sigrid-check` with
  `own-class`; a test that the demo's bar does not move between views (R14).
- **Crate:** the decisions stay pure functions with their tests (place, recovery, theme, origins); the plugin's command tests with `tauri::test` mock runtime **[verify: it compiles for the plugin]**; clippy and format in CI as now.
- **The window itself:** `npm run capture` on the demo built by CI, plus the owner's eye on snap layouts. Sigrid's hooks have never met the crate: that is I1's first box.
- **Documents:** `docs/design-file.md` and `using-imago.md` describe the new shell, `tests/docs.test.ts` compares names (it stays).

## Tickets

- **I1. The crate is a plugin.** Commands, permissions, `open_main`, `Origins`, `Material::Opaque`, place, recovery, first-frame theme, single instance. The demo program uses it in place of its 240 lines. *Blocked by:* none.
  - [ ] The demo's window, from a run's artifact: drag, buttons, snap layouts, zoom and the theme work through Sigrid's `/tauri` hooks (the owner)
  - [ ] A page on `http://127.0.0.1` with a remote capability can call the four commands; without one it cannot (a test of the resolved capability)
  - [ ] Opaque window: no flash in either theme; today's functions still there, v0.4.1 apps unaffected (they pin a tag)
  - [ ] `cargo fmt`, clippy with warnings denied and the crate's tests green in Verify
- **I2. The React shell.** `defineApp`, `startApp`, `AppWindow`, `useNotify`, `useWindow`, `ScreenBoundary`; the demo is a sample app on it; `sigrid-check` in Verify; the tgz in the release. *Blocked by:* none (I1 for the window's parts).
  - [ ] No class, no style, no CSS in its source (`own-class` clean); every export documented (`tests/docs.test.ts`)
  - [ ] In a browser it loads nothing of Tauri; in a window the bar has the buttons (tests with a fake host)
  - [ ] At 340, 500, 620, 860, 1000 and 1440px nothing overflows and the shared controls keep their order
  - [ ] `npm ci` of an app compiles nothing of Imago (the tgz has `lib`; no `prepare`); Imago's own `package-lock.json` comes from a run's artifact
- **I3. The preset.** Xiox's look as a theme. *Blocked by:* the owner's answer in `look/`.
- **I4. Daodan on it** = D4, D5, D6 of `tickets.md`. *Blocked by:* I1, I2.
- **I5. Muro on it.** *Blocked by:* I1, I2. Keeps its tray and its pages; `window.ts`, `theme.ts`, `sigridTheme.ts`, `mount.tsx`, `ErrorBoundary.tsx` go; its git dependency on Imago becomes the tgz (both pins move together).
- **I6. Xiox on it** (the interface on React and Sigrid). *Blocked by:* I3, and its own spec.
- **I7. Mukade on it.** *Blocked by:* I6 (the patterns it settles).
- **I8. Shinatama on it.** *Blocked by:* I7, and the parts Sigrid lacks (a tiling workspace among them).
- **I9. The old side leaves.** FIRST, by decision 1 = B. `css/`, `ts/ui`, `ts/graph`, `react/`, the gallery, the tokens, the check's CSS rules (and `ts/shell`, `ts/tauri.ts`, if decision 2 says so); a major version; rows in «Moving». *Blocked by:* decisions 2 and 3 only.
- **I10. The rules say it.** Imago's `AGENTS.md` and canon, and the paragraphs of 2026-11-23 in the eight repositories. *Blocked by:* the owner's answers.

## Risks

| Risk | What is done |
|---|---|
| Sigrid's `/tauri` has never run against the crate | I1's first box, before any app moves |
| Three layers with three versions: a change of a bar needs Sigrid, then Imago, then each app | Sigrid is a peer with a range; Imago's releases follow its majors; the apps move one at a time |
| A shell that tries to fit five apps grows options | A prop is added only when a second app needs it; otherwise it is a region (`tools`, `status`, `footer`) |
| Xiox, Mukade and Shinatama get no fix before their rewrite (decision 1 = B) | Accepted by the owner; a serious defect there is reported to the owner before anything is done |
| Shinatama may never be worth its rewrite | It stays on v0.4.1 for good |
| Two looks meet while apps move one by one | Only the preset and the frame differ; the owner's rule of one look holds again at I8 |

## Out of scope

The interfaces of Xiox, Mukade and Shinatama (each needs its own spec); new Sigrid parts; glass and ONI; the look itself (`look/`); tray and start with Windows; Ethel and Qamille; macOS and Linux windows.

## Decisions for the owner

1. **DECIDED (2026-11-24): B, the old side is deleted now.** Xiox, Mukade, Shinatama (and Muro and Daodan's `develop`, until they move) stay on v0.4.1 with no fixes, of the page or of the window, until they are rewritten. The new shell lives in `acaprino/imago`. Checked on each app's `develop`: every pin is the tag v0.4.1 (Shinatama: its commit 3dbbe92), so the deletion breaks no install.
2. **DECIDED: Sigrid's `/tauri` hooks are the one way to the window; Imago's `ts/shell` and `ts/tauri.ts` go.**
3. **DECIDED: the crate becomes a Tauri plugin that also opens and watches the window.**
4. **DECIDED: one rule for the views on a narrow frame:** in the bar from 860px, in a row under it from 620 to 860 and in any narrower window, at the foot only under 620 in a browser.
5. **DECIDED: the order Daodan, Muro, Xiox, Mukade, Shinatama.**

Decided by the owner on 2026-11-24, all as recommended except 1 (B).
