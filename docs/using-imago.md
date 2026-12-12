# Using Imago in an app

How an app of the suite depends on Imago, what it imports and what it wires. The rules are in
[design-file.md](design-file.md); the window techniques are in [desktop-shell.md](desktop-shell.md). The names that are gone
are the table [Moving from 0.4.1](#7-moving-from-041) at the end.

## 1. Depend on it

The npm package is `@acaprino/imago` and the Rust crate is `imago-shell`. Both come from a release of the repository
`acaprino/imago`, at one version (`imago-check` reports pins that differ: rule `pin-mismatch`). The npm package is the asset of the
release, already built: nothing is compiled when it is installed.

`package.json` of the app, with the peers of the package beside it:

```json
"dependencies": {
  "@acaprino/imago": "https://github.com/acaprino/imago/releases/download/v<x>/acaprino-imago-<x>.tgz",
  "@acaprino/sigrid": "https://github.com/acaprino/sigrid/releases/download/v0.0.34/acaprino-sigrid-0.0.34.tgz",
  "@tauri-apps/api": "2.12.4",
  "react": "19.3.1",
  "react-dom": "19.3.1"
}
```

`Cargo.toml` of the app's Tauri crate:

```toml
[dependencies]
imago-shell = { git = "https://github.com/acaprino/imago", tag = "v<x>" }
```

- Sigrid (`>=0.0.34`), React 19 and `@tauri-apps/api` are peers: the app has one copy of each. An app that runs only in a browser has
  the last one too: it is loaded only in a window, but its bundler must find it.
- **The app's `tauri` must resolve to exactly 2.12.5.** The crate pins `tauri = "=2.12.5"`, and with it `serde = "=1.0.229"`,
  `serde_json = "=1.0.154"`, `webview2-com = "=0.39.1"`, `windows-core = "=0.62.2"`, `windows-sys = "=0.61.2"` and
  `tauri-winrt-notification = "=0.8.1"`, so that
  the apps of the suite link one copy of each. The app's own `tauri` requirement must allow 2.12.5 (`"2"` and `"2.12"` do,
  `"2.13"` does not). A newer Tauri waits for a release of Imago that raises the pins.
- The package carries `lib/`, its documents under `docs/`, its check under `scripts/check/`, and `icons/`. The demo app
  (`examples/demo/`) and the tests are in the repository only.

## 2. What the package has

| Import | What it is |
|---|---|
| `@acaprino/imago` | The shell (section 3) |
| `@acaprino/imago/icons/<app>/<file>` | The icons of the executables (section 5) |

The parts of a screen are imported from Sigrid: `@acaprino/sigrid/primitives`, `/components`, `/layout` and `/assemblies`.

## 3. The app

```tsx
import { AppWindow, defineApp, startApp, useNotify } from '@acaprino/imago'
import '@acaprino/sigrid/styles.css'

const MURO = defineApp({
  id: 'muro', name: 'Muro', lang: 'en', accent: ACCENT,
  storage: { scheme: 'muro.theme', zoom: 'muro.zoom', sidebar: 'muro.sidebar' },
})

function Muro() {
  const notify = useNotify()
  const [view, setView] = useState('sync')
  return (
    <AppWindow
      views={[{ id: 'sync', label: 'Sync', icon: 'refresh', command: 'Go to Sync' }, { id: 'projects', label: 'Projects', icon: 'structure' }]}
      view={view} onView={setView}
      status={<Status />} footer={<Text>Automatic sync on</Text>} search={find}
    >
      <Screen />
    </AppWindow>
  )
}

startApp(MURO, document.getElementById('app')!, <Muro />)
```

| Export | What it is |
|---|---|
| `defineApp` | The app: `AppDefinition` in, `App` out, which has the `theme` made from the one colour and every key of its `storage`. `lang` is its language: where Sigrid speaks it (`en`, `it`) Sigrid's parts and the shell say their own words in it, with its dates and numbers, and the app translates none of them. `words` is for a word the app says its own way: `words.sigrid` in place of Sigrid's, `words.shell` in place of the shell's (`ShellWords`: among them `glass`, the name of the command of glass, `toLight` and `toDark`, the names of the switch of the title bar, and `undoFailed` and `retryUndo`, the notice of an undo that failed). It refuses an accent that is not `#rrggbb` |
| `defineApp` `storage` | The keys of the browser's storage the person's choices are kept under: `scheme` (light, dark or the system's), `zoom`, `sidebar` (whether it is collapsed and, with `.width` after it, how wide the person dragged it), and optionally `motion` and `sound`, which are the app's id with `.motion` and `.sound` when left out |
| `defineApp` `ownKeysIn` | An optional CSS selector for the places of the app that run their own keys and menu, `'.xterm, .cm-editor'` for a terminal and a code editor. In them the shell leaves alone the browser's keys it takes away in a window (Ctrl+R, F, D, N, P, U, H and the others of `useDesktopGuard`) and the keys of every command, the palette's Ctrl+K among them, so they reach the engine. It is handed to `useDesktopGuard` and to `CommandsProvider` of Sigrid. The app writes the selector of its engines and nothing wider: what it names has none of the shell's keys, and an empty one is refused |
| `defineApp` `keepNotices` | Optional. What `useNotify` says is kept for `useNotices`, at most thirty, the newest first, while the page is open. A notice that asks for nothing does not float over the page, and a screen reader hears it; an error, and one with `undo` or `actions`, float as in any app. Without it every notice floats and none is kept |
| `startApp` | Puts the look on the page and draws the app in a root, inside the shell. Returns how to take it away. Providers of the app go inside, round its own component. A fourth argument, `StartOptions`, is for a page that is not the app's window: `secondary` (section 4, «A second window») |
| `AppWindow` | The window: `AppWindowProps`. `views` are `AppView` (`id`, `label`, `icon`, and, when wanted, `command`, the name of its command, and `count`, the number after its word). Regions: `tools`, `status`, `sidebar`, `inspector` (docked at `'end'` by default or `'sidebar'` via `inspectorAt`), `actions`, `footer`, and the screen as children. `sidebar` is a function that is given the state of the sidebar (`SidebarState`: its drawer, whether it is collapsed, and the button of that at its head): `(state) => <Sidebar {...state} />`, the same in every view. `hints` are the app's keys in the foot. `search` is what Ctrl+F does, absent where the view has none. The children are the screen, and the app decides what each view mounts: what two views share stays as it is when the view changes, and a screen that must start again has the view as its `key`. `contentLabel` names the content, when the view's label does not |
| `useNotify` | `Notify`: says something in a notice. Its options are those of Sigrid's notice: `kind: 'error'`, `undo`, `actions`, `id`. One with the `id` of another takes its place: it is read again and its time starts again, also when the text is the same, so an app says it when there is something to hear |
| `useNotices` | `Notices`: the notices kept (`items`, each a `KeptNotice`: `id`, `text`, `kind`, `at`, `unread`), how many are to read (`unread`), `read` when the person has them before their eyes, and `clear`. An app with `keepNotices` draws them in a place of its own, a drawer behind a bell |
| `useWindow` | `WindowHandle`: whether the app runs in a window of its own, its title, the progress on the taskbar, a call when it is shown again, a notice on the desktop (`tell`: a title, a text and what to do when it is pressed; said only with the window not in front, and it resolves to whether it is said), and the zoom: `zoom` (1 is 100%, from 0.5 to 2) and `setZoom` (a level in, to the nearest tenth; 1 is back to 100%; it resolves to whether the window took it) for the app's settings (a picker of the zoom). They are the zoom the shell already controls with the keys and the wheel, and the level is kept under `storage.zoom`: an app never starts a second `useZoom`, which would be a second controller. In a browser `zoom` is 1 and `setZoom` does nothing |
| `useGlass` | `Glass`, `[on, set]`: whether the window is glass, and how to make it so or not, for the app's settings (a `SettingRow` with a `Switch`). The palette has the same choice as a command of the look. In a browser it is off and `set` does nothing: an app draws the setting only where `useWindow().own` is true |
| `useLook` | The current window's `Look` exposes `preset`, `accent`, `spot`, `tone`, `soundPack`, `theme`, `scheme` and `own`. Use `set` for a preview and `reset` to restore the app's definition. |
| `useMotionChoice` | `MotionKept`, `[kept, change]`: how the app moves, the person's choice, for the app's settings: `<MotionChoice value={kept} onChange={change} />` of `@acaprino/sigrid/assemblies`. It is the suite's motion (Calm, Fluent, at 90%) until the person chooses, the palette has the same choice as commands («No motion» and Sigrid's presets), and it is kept under `storage.motion`. The shell puts it on the whole window: an app starts no `useKeptMotion` of its own |
| `useSoundChoice` | `SoundKept`, `[kept, change]`: how the app sounds, the person's choice, for the app's settings: `<SoundSettings value={kept} onChange={change} pack={look.soundPack} />` of `@acaprino/sigrid/assemblies`. Off until the person turns it on, kept under `storage.sound`. The shell plays the sounds of what a command or a control does, once for the window: an app mounts no `InteractionSound` and plays none by hand |
| `ScreenBoundary` | What fails while it is drawn says so in its place. When its `of` (what it draws) changes, what failed is drawn again and what did not is kept. `AppWindow` has one round the screen, of the view; an app puts one round an inspector that may fail |
| `useFocusKept` | When one of its arguments changes and what had the focus has gone, the content takes it. `AppWindow` does it for the view; an app with steps of its own passes the step |
| `focusContent` | Gives the focus to the content: after a press whose own control goes away with what it did |

### Appearance and settings

An existing app can keep its accent and storage keys. By default the suite uses the system font and a generated slate
ground. Set `preset` in `defineApp` to opt into one of Sigrid's bundled designs. The app keeps its name, accent and
Imago frame. The optional `tone` and `harmony` override the preset's colour settings. An invalid definition fails at startup.

| Preset | Typeface | Icons | Sound pack |
|---|---|---|---|
| Omitted | System | Dreamdiver | Precision |
| `dreamdiver` | Instrument Sans | Dreamdiver | Precision |
| `neotokyo` | Exo 2 | Neo-Tokyo | Telemetry |
| `margin` | IBM Plex Sans | Lucide | Mechanical |
| `kinetic` | Figtree | Phosphor | Chrono |
| `ashfall` | Inter | Lucide | Felt |

```tsx
import { useLook, useSoundChoice } from '@acaprino/imago'
import { SoundSettings } from '@acaprino/sigrid/assemblies'
import { Button, Cluster, Column } from '@acaprino/sigrid/primitives'

function AppearanceSettings() {
  const look = useLook()
  const [sound, changeSound] = useSoundChoice()
  return (
    <Column gap="lg">
      <Cluster>
        <Button onAction={() => look.set({ preset: 'margin', tone: 'balanced', harmony: 'analogous' })}>
          Preview Margin
        </Button>
        <Button variant="outline" onAction={() => look.set({ spot: null, harmony: null, tone: null })}>
          Automatic colours
        </Button>
        <Button variant="outline" onAction={look.reset}>Reset look</Button>
      </Cluster>
      <SoundSettings value={sound} onChange={changeSound} pack={look.soundPack} />
    </Column>
  )
}
```

Omitted fields keep their current values. `preset: null` selects the suite default. `spot: null` restores automatic
selection and `spot: 'none'` disables the second colour. A custom spot accepts `#rrggbb`. A named spot follows the
accent when it changes. Invalid picker input leaves the last valid value in place. `look.own` means the choices match
`defineApp`. A preview ends on reset or reload. The saved scheme, glass, motion and sound settings stay independent.

UI Studio in the demo (**Ctrl+Shift+U**) pairs `ThemeGallery` with `ColorMatch`. Selecting a gallery tile also applies its
sample accent. To keep the app's own colour, pass just the preset ID to `look.set`. Use the shell's hooks for window
settings. `imago-check` flags a second frame, providers or controllers in app code.

The demo's **Components** view (**Ctrl+Shift+G**) draws every component of Sigrid's catalogue inside the shell's window,
each in a section of its own, and names under "Not drawn here" the few it leaves out, with the reason (a provider, a
part of the frame the window already draws). `tests/demo.mjs` checks both: every name of the installed catalogue is in
one of the two lists, and over each section a turn of the wheel scrolls something wherever a box around the pointer
still has room. A box with more than it shows may keep the wheel at its end; a box with nothing to scroll may not. A new
component in Sigrid makes that test fail until the gallery draws it.

### Commands and native feedback

Define commands with Sigrid's `useCommand` and bind a `Button` through `command` or `onAction`. Return an asynchronous
write so the button can lock while it runs and confirm on success. Declare `undo` for reversible work. The shell
offers Undo and binds **Z** outside text fields and `ownKeysIn`. A failed undo can be retried. Use `cue` with `Count`
or `useInteractionCue` for distant changes. `useInteractionEvents` observes the shared event stream.

The shell mounts `TauriNative` once. Mobile hosts supply the haptics plugin and `set_system_bars` command with the
appropriate permissions. Android Back dismisses overlays, follows history, then prompts for a second press to exit
within two seconds. Root exit needs `@tauri-apps/api` 2.12 or later and the corresponding native permission. The
desktop plugin handles the main window's theme. Browsers load no Tauri modules. Add `?it` to the demo URL to try
Italian shell and Sigrid labels.

## 4. The window

The page writes nothing for its window: the shell calls the plugin of `imago-shell` ([desktop-shell.md](desktop-shell.md), section
3.4), and in a browser nothing of Tauri is called or loaded. The program of the app is this, and what it adds of its own:

```rust
use imago_shell::{on_run_event, open_main, plugin, Material, Options, DARK_GROUND, LIGHT_GROUND};

fn main() {
    tauri::Builder::default()
        .plugin(plugin())
        .setup(|app| {
            let options = Options {
                material: Material::Opaque {
                    dark: DARK_GROUND,
                    light: LIGHT_GROUND,
                },
                ..Options::for_app(app)?
            };
            open_main(app.handle(), options)?;
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("the app failed to start")
        .run(on_run_event);
}
```

- **`on_run_event` goes to `run`.** When the browser process of the window is lost the window is destroyed and built again, and
  without it that ends the app. An app with a handler of its own calls it there, but not for an exit it prevents.
- The two grounds are those of the look ([design-file.md](design-file.md), "The look"): they show before the page has drawn and at
  the edge of a window that is resized. `Options::for_app` gives them too. For a different startup preset, give
  `Material::Opaque` the matching light and dark grounds from Sigrid. A temporary page preview leaves this host setting alone.
- `glass` in `Options` is the app's default, until the person chooses: off in `Options::for_app`. The window keeps the person's
  choice in its data folder ([desktop-shell.md](desktop-shell.md), section 1.4).
- The window is the one called `main` in `tauri.conf.json`, with `"create": false` and no decorations. Its material, its
  visibility and its place are the crate's.
- A program that does not start says why with `message::tell` ([desktop-shell.md](desktop-shell.md), section 3.2).
- The other fields of `Options`, `show_main` and `single_instance` (one running copy) are in [desktop-shell.md](desktop-shell.md),
  sections 3.1 and 3.2. `examples/demo/src-tauri/src/main.rs` of the repository `acaprino/imago` uses them.

### A second window

An app may own a small window besides the one the shell opens: a notice that floats over the desktop, always on top and never
focused. The plugin serves the window `open_main` built and refuses every other (`window "<label>" is not imago-shell's`), and
`startApp` for the main window draws an opaque ground over the window. The page of the other window is started with
`startApp(APP, root, <Notice />, { secondary: true })`:

- the shell asks the plugin nothing: no `kept_theme`, `kept_glass`, `ready`, `set_theme`, `set_glass` or `chrome`, so there is no
  refusal in the console and the window needs no `imago-shell:default` in its capability file. The app that built the window shows it;
- the page is drawn with Sigrid's material `clear`: `html` and `body` paint no ground, so a transparent window shows the desktop around
  the part the page holds (a `Card`, which has its own surface). Use no `AppWindow` there;
- it has the light or dark the app's window keeps, read from the browser's storage under the same `storage.scheme` (both pages are of one
  origin) and followed when the person changes it in the main window. No glass, no zoom, no title and no job;
- the browser's keys stay away in a window, as in the main one. The window needs `core:event:allow-listen` and `core:event:allow-unlisten`
  when its page listens to an event of the app, and nothing else.

The material `clear` is Sigrid's (`ThemeDef.material`, part of Sigrid `>=0.0.34`). `examples/demo/secondary.html` is such a page; `tests/demo.mjs` proves it on a window that only pretends to be Tauri's.

Tauri 2 lets the page call the window, the webview or an event only when a capability file grants it. The app needs a file in
`src-tauri/capabilities/` with these nine permissions. `windows` lists the label of every window that carries the title bar:

```json
{
  "identifier": "default",
  "windows": ["main"],
  "permissions": [
    "core:event:allow-listen",
    "core:event:allow-unlisten",
    "core:window:allow-close",
    "core:window:allow-minimize",
    "core:window:allow-toggle-maximize",
    "core:window:allow-is-maximized",
    "core:window:allow-start-dragging",
    "core:window:allow-internal-toggle-maximize",
    "core:webview:allow-set-webview-zoom"
  ]
}
```

What each one is for is in [desktop-shell.md](desktop-shell.md), section 3.5. The working file is
`examples/demo/src-tauri/capabilities/default.json` of the repository `acaprino/imago`. The plugin's own commands, `set_theme`, `kept_theme`,
`set_glass`, `kept_glass`, `caption`, `ready`, `chrome` and `notice`, which the shell sends, are granted by `imago-shell:default`, in a capability beside it (`capabilities/shell.json` of the demo); `tauri.conf.json` lists both. The events `caption-maximize`, `window-shown` and `notice-pressed`, which come back, need the two `core:event` permissions of the nine.

## 5. The icons of the executables

The package carries one icon for each app, in `@acaprino/imago/icons/<app>/` with `<app>` one of `shinatama`, `xiox`,
`mukade`, `muro` and `daodan`: the app's colour as a rounded square, and the capital initial of its name. Mukade and Muro both
show an M, and no name stands beside an icon on a taskbar: the hue alone tells them apart. `npm run icons` makes the files, so
an app copies them and never draws or recolours its own.

A folder holds `icon.svg` (the source), `16x16.png` to `512x512.png` (16, 24, 32, 48, 64, 128, 256 and 512), `icon.png` (the
512 one), `icon.ico` (16, 24, 32, 48, 64 and 256), `favicon.ico` (16, 32 and 48) and `favicon.svg`.

- **A Tauri app** puts these in its `src-tauri/icons/`: `32x32.png`, `128x128.png`, `128x128@2x.png` (the package's
  `256x256.png`), `icon.png` and `icon.ico`.
- **A command-line program built with a resource file** keeps a copy of `icon.ico` in the app, and its `.rc` points at that
  copy: `1 ICON "icon.ico"`.
- **A page served in a browser** links `favicon.svg` and `favicon.ico`.

`imago-check` reports a copy that is not the package's file, byte for byte (rule `app-icon`).

## 6. For the app's coding agents and its check

Paste this into the app's `AGENTS.md`, and write the path where the package is installed (`node_modules/@acaprino/imago` at the
root of the app, or below the folder it is installed in):

```markdown
Before UI work, read node_modules/@acaprino/imago/docs/design-file.md and the files it references.
The frame is the shell's (AppWindow of @acaprino/imago). Lay out with Sigrid's parts: write no class, no style and no stylesheet.
Run npx imago-check and npx sigrid-audit before you say UI work is done.
```

and this into its `CLAUDE.md`:

```markdown
For UI work, apply the design file.

@node_modules/@acaprino/imago/docs/design-file.md
```

`imago-check` reads the `"imago"` block of the app's `package.json`:

```json
"imago": {
  "src": ["apps/desktop/src"],
  "tests": ["apps/desktop/tests"],
  "cargo": "apps/desktop/src-tauri/Cargo.toml",
  "agents": [],
  "app": "muro",
  "icons": {
    "apps/desktop/src-tauri/icons/icon.ico": "icon.ico",
    "apps/desktop/src-tauri/icons/128x128@2x.png": "256x256.png"
  }
}
```

| Key | What it is |
|---|---|
| `src` | The folders of the app's sources, read by every rule. Default `["src"]` |
| `tests` | The folders of the app's tests, which only `removed-name` reads |
| `cargo` | The `Cargo.toml` that depends on `imago-shell`, for `pin-mismatch`. Without it the rule is skipped |
| `agents` | The agent files explicitly selected for `agent-rules`. Default `[]` |
| `app` | The app's id, one of the folders of the package's `icons/` |
| `icons` | A path in the app, and the file of `icons/<app>/` it must equal, for `app-icon`. Without it the rule is skipped |
| `package` | Where the package is installed. Default `node_modules/@acaprino/imago` |

A rule that is skipped says so. The rules are in [design-file.md](design-file.md), "What a program checks".

## 7. Moving from 0.4.1

Imago's own look is gone, with nothing kept as an alias. Each row is a name, or a family of names (`*` stands for the rest of
the name). `imago-check` reports every one of them (rule `removed-name`).

| Old name | What to write instead |
|---|---|
| `im-*` | A part of Sigrid |
| `data-im-*` | The props of that part |
| `--im-*` | The theme |
| `@acaprino/imago/css/*` | `@acaprino/sigrid/styles.css` |
| `@acaprino/imago/ui` | `@acaprino/sigrid/primitives`, `/components`, `/layout`, `/assemblies` |
| `@acaprino/imago/shell` | `@acaprino/sigrid/tauri` |
| `@acaprino/imago/tauri` | `@acaprino/sigrid/tauri` |
| `@acaprino/imago/graph` | `@acaprino/sigrid/graph` |
| `@acaprino/imago/graph-layout` | `@acaprino/sigrid/graph` |
| `@acaprino/imago/react` | `@acaprino/sigrid/layout` |
| `@acaprino/imago/tokens` | `colorTheme` of `@acaprino/sigrid` |

## Coding-agent harnesses

Use the Sigrid plugin when working on an Imago app in Codex CLI, Claude Code, Pi, OpenCode, DeepSeek Harness, Hermes Agent or Antigravity CLI. Its UI skill points into the installed Imago package, so the shell guidance matches the application's dependency. Run `npx --no imago-check --root .` in the application after changing its shell. The checker reads the same project configuration in every harness.

[Plugin installation](https://github.com/acaprino/sigrid/blob/develop/plugins/sigrid/README.md) · [Tested harness versions](https://github.com/acaprino/mukade/blob/develop/docs/verification/harness-support.md)
