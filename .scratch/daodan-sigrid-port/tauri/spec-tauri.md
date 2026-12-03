# Spec: Daodan's window (Tauri)

Status: scope, for the owner's decisions (`questions.md`). Date: 2026-11-24. No code was changed and nothing was built or run.
Companion: `spec-imago-shell.md` (the window, the title bar and the frame are Imago's). Work list: `tickets.md`.

Read at: Daodan `port-sigrid` c5c5e4fae, Imago 6a3f77a (the crate equals tag v0.4.1), Sigrid v6.0.0, Xiox 3ebf1b1, Muro 86b9a4a, Mukade
ca72a72, Shinatama e5bd8a0, and the sources of `tauri 2.12.5` and `tauri-utils 2.10.4` in this machine's cargo cache. Sigrid 6.0.0 came out
during this study (the port already uses it): its `tauri/` folder is identical to v5.1.0's, only the entries of the other parts moved
(`AppShell` and `TitleBar` are in `@acaprino/sigrid/layout`).

Markers: **[read]** read in the code; **[inferred]** follows from it, not run; **[verify]** only a run can say.

## Problem

Daodan's App is a web page that a Python process prints the address of (`daodan/core/app.py:735`). The owner opens it in a browser, with the
browser's frame: «ha ancora un frame nativo». The other apps of the suite have a window of their own: no native frame, the title bar drawn by
the page, a tile in the taskbar, one exe. Daodan has two pages at two addresses, a server that starts and stops by hand in a terminal, and
no installed program at all on the owner's machine (`where daodan` finds nothing, `uv tool list` does not hold it).

## Solution

`Daodan.exe`: a small Tauri program, Windows x64 only, that

1. starts Daodan's own Python server as a hidden child process (a private Python in the app's folder), reads the address the server prints,
2. opens one window without a frame, built by `imago-shell`, on that address,
3. shows the pages the server already serves, drawn in Imago's shell on Sigrid, with the window's three buttons,
4. ends the server when the window closes.

The browser way (`daodan app`) stays as it is and shows the same pages. The server, its HTTP API and its protections do not change, except the
small contract of decision 4. Daodan gives its screens and the start of its server; the window and the frame are Imago's.

## User stories

1. I double-click Daodan and its window opens, with Sigrid's title bar and no frame of Windows, as Xiox does.
2. I move it by the bar, maximize it by a double press, snap it (Windows 11's layouts on the maximize button), and find it where I left it.
3. I need nothing installed: no Python, no uv, no terminal. With git missing, the app says so when I check a repository.
4. While the server starts I see that Daodan is starting; if it cannot start I read why, with «Riprova» and the log's place.
5. I go from the analysis to the full map and back in the same window.
6. I choose light, dark or the system's from the palette, and the next start opens in it, with no flash of the other.
7. I start Daodan twice and get the one window in front, not two servers.
8. I close the window: nothing of Daodan that waits on it stays alive. An analysis that was running goes on, or not, as question 3 decides.
9. The server ends by itself: the window says so and starts it again, and I am where I was.
10. I update by installing the new version over the old one; my work folder stays.
11. On Linux, or if I prefer, `daodan app` in a browser is the same app.
12. In a window, no key or menu of the browser does anything (reload, print, find, developer tools); dialogs open under the title bar.

## Decisions, with the options ranked

### 1. Where the pages run: the window opens the server's own address (recommended)

| Rank | Option | What it costs | What it gives |
|---|---|---|---|
| 1 | **A. The window loads `http://127.0.0.1:<port>/app/?token=…`** | The remote-page rules of Tauri (below), one stable port, something to show before the server answers | No change in the server's protections (Host, Origin and token: `visual.py:672`, `:709-715`, `:728-730`), one build of the pages, the pages and the server are always the same version, browser and window are the same thing |
| 2 | B. The pages are in the exe (`http://tauri.localhost`) and call the server from another origin | Cross-origin answers and preflight in `visual.py` (today «no response allows other origins», `:652`), an allowed origin by name, a base address in both pages' calls, two versions that can differ | The suite's usual capability file, storage that never moves, the frame drawn before the server answers |
| 3 | C. The pages are in the exe and Rust proxies the API by commands | A second transport beside HTTP, and a channel for the event stream | No token in the page |

Daodan's own spec proposes B (`docs/specs/2026-11-16-app-standalone.md:72`, under «Proposte», not under the decision of line 66) and rejects C.
This spec recommends A and says what would change its mind: B becomes better if the pages ever talk to a server that is not theirs (a remote
Daodan). Also against B: Chromium's Local Network Access check would ask for a permission when a page outside the loopback calls `127.0.0.1`.
WebView2 has it switched off today and announces it for later, with no date (Microsoft, WebView2Announcements issue 126) **[verify]**. With A
the page itself is on the loopback. The choice is question 1.

**What A needs, all of it easy to miss:**

- **A remote page reaches nothing by default [read].** `tauri 2.12.5`, `src/webview/mod.rs:2076-2083`: a command is checked against the ACL when
  it is a plugin's, when the app declares a manifest, *or when the page is not local*. So the window's buttons need a capability with
  `"remote": { "urls": ["http://127.0.0.1:*"] }` (a port wildcard is in the URLPattern standard; no test of tauri-utils covers it **[verify]**; the fall-back, narrower, is `add_capability` with the exact port once it is known), and the app's own commands (`set_window_theme`, `window_caption_maximize`) are refused
  unless `build.rs` declares them (`AppManifest::new().commands(…)`) and the capability grants their `allow-…`. Sigrid's note that «Tauri
  allows the app's commands to all its windows» (`tauri/permissions.ts:6-7`) is true of local pages only. If Imago's crate becomes a plugin
  (`spec-imago-shell.md`), the manifest is not needed.
- **`readHost()` works [read]**: Tauri puts its scripts in every page of the window (`src/manager/webview.rs:159-226`), so
  `__TAURI_INTERNALS__` is there on the server's page too.
- **The address must be known before the window is built.** `guard_navigation_with_scheme` fixes the allowed origins on the builder
  (`crates/imago-shell/src/guard.rs:25-60`). The first ticket starts the server first; the start page (decision 5) needs origins that can
  be added later, a small change of the crate.
- **The port must stay.** Port 0 is the default (`app.py:731`): every start would be a new origin, and `daodan-app-v2` (`viewer/app/storage.ts:4`),
  `daodan.theme` (`viewer/src/page.ts:10`) and the zoom would be lost every time. The shell remembers the last port and asks for it again;
  if it is taken (or in a range Hyper-V or WSL reserves **[verify]**) it takes a free one and the choices of that time are kept in that origin.
- **CSP.** The server's policy (`visual.py:529`) has no `connect-src`, so `default-src 'self'` blocks `http://ipc.localhost`; Tauri then falls
  back to `postMessage` (`scripts/ipc-protocol.js`, `customProtocolIpcFailed`) **[read]**, which should work **[inferred]**. One word in the policy
  (`connect-src 'self' http://ipc.localhost`) removes the failed first call and the console error.
- **New windows are refused** by the crate (`guard.rs:59`): the two links with `target="_blank"` (`viewer/app/graph-screen.tsx:23`,
  `viewer/app/run-screen.tsx:19`) would do nothing (decision 6).
- **Files dropped on the page.** «Apri altro export» takes a dropped file (`viewer/src/openExport.tsx`). On Windows Tauri takes drops itself
  unless the window has `"dragDropEnabled": false` (`tauri-utils 2.10.4`, `src/config.rs:1994`).

### 2. Which process serves the pages: a private Python in the app's folder (recommended)

| Rank | Option | For | Against |
|---|---|---|---|
| 1 | **A private full CPython (python-build-standalone, the build uv installs) with Daodan's wheel in it**, staged by CI: `uv python install --install-dir`, then `uv pip install` of the wheel **[verify]** | Nothing to install, no network at the first start, one version of everything, testable in CI; the «una cartella applicativa» of `app-standalone.md:70`; Muro ships a private Python already | 60–100 MB **[verify]**; a little more to scan for an antivirus |
| 2 | uv and the wheel beside the exe (`uv tool run --from daodan-x.whl daodan app`) | The smallest zip; uv is on the owner's machine | uv must be there, the first start downloads everything, the environment lives in uv's cache, where a clean can remove it under a running analysis |
| 3 | `daodan` found on PATH | One line of code | Not installed on the owner's machine; the window and the server can be different versions; a source install from git is a build, which the owner's rule forbids there (a release wheel is not) |
| 4 | Python's embeddable zip, as Muro (`Muro/scripts/desktop_resources.py:24-43`) | The suite's precedent; `python.exe` signed by the PSF | Isolated by its `._pth`, no `venv` or `pip`; Muro runs pure Python in it, Daodan needs compiled wheels (`pyproject.toml:13`) and starts its own scripts in many ways |
| — | PyInstaller | One file | Ruled out **[read]**: Daodan starts itself with `sys.executable <script>.py` (`engine_pass.py:372`, `:394`, `mcp_service.py:420`, `embedding_worker.py:529`) and runs its tools from files (`__main__.py:32`) |

«What works for the owner now» and «what for other machines» are then the same thing: the zip a workflow makes, taken with `gh run download`.

What the App needs at run time:

| Need | Where | Without it |
|---|---|---|
| Python ≥ 3.12 and the six packages | `pyproject.toml:11-13` | in the app's folder |
| `git` on PATH | `repository.py:53` (by bare name, so the child's working folder must be neutral) | the repository cannot be checked: the page says why |
| Network to GitHub | `repository.py` (https only) | `network` state in the page |
| A container engine | Windows: Daodan's own Kiri in its own WSL 2 distribution, never the user's Docker (`container.py:42-49`); it downloads it. Docker is **not** needed on Windows | a declared gap, never a run on the host (Daodan's inviolable rule) |
| An engine for the questions | `claude` or `codex` on PATH, or an OpenAI-compatible address (`engines.py:38`) | the graph is built, the questions say what to do |
| `uv` on PATH | only `App.mcp()`, for a command-line engine (`app.py:250`); the passes use Daodan's own pinned uv (`engine_tools.uv_binary`) | claude and codex cannot reach Daodan's tools: decision 4 removes the need |
| A first analysis | Daodan's pinned uv and the stages' packages, downloaded into its shared folder (`engine_tools.py:283`, `engine_pass.py` `stage_command`); Kiri too | the stage is unavailable, with its cause. «Nothing to install» is about the start |
| Node on the host | not for the App (it is in the containers) | — |
| WebView2 | Windows 11 has it | the installer of the suite assumes it |

### 3. The life of the server

- **Start.** `runtime\python.exe -m daodan app --desktop --port <remembered>` with `CREATE_NO_WINDOW`: a hidden console, so that git, uv and the
  engines started from it do not flash a window (with `pythonw` each would). Absolute program path; working folder the app's data folder;
  `PYTHONHOME` and `PYTHONPATH` removed, `PYTHONNOUSERSITE=1`. Its errors go to `server.log` in the data folder.
- **The address.** The server prints one line, the address with the token in it, and nothing else (`app.py:735`, `visual.py:770`). The shell
  reads that line from a pipe: the token is never in a command line. 60 seconds to answer, then «non parte».
- **Healthy.** The process is alive and has printed its address. The page has its own note for a server that does not answer
  (`viewer/app/frame.tsx:54`). No polling.
- **Stop.** There is no way to stop it but Ctrl+C today (`app.py:737-739`), and a hidden child has no console to send it to. Decision 4 adds: the
  end of its input ends it. After 5 seconds the job object ends what is left.
- **Job object.** Muro's pattern (`Muro/crates/muro-desktop-runtime/src/process_tree.rs`, `KILL_ON_JOB_CLOSE`), **plus `BREAKAWAY_OK`**:
  the analysis pass leaves its host's job on purpose (`CREATE_BREAKAWAY_FROM_JOB`, `engine_pass.py:694-707`) so that it outlives it. With
  Muro's flags alone every running analysis would die with the window. The server and the engines' command lines (which the app does want
  to end) stay in the job. The container's daemon is started by the pass, not by the server (`engine_pass.py:512`, `:584`; `container.py:604`), so it
  leaves the job with it **[inferred]**. Question 3.
- **Crash.** The shell sees the process end, starts it again at the same port (three times in a minute, then it asks) and opens the new
  address (a new token). What the page keeps in the browser's storage puts the person back where they were.
- **One instance.** A named object per data folder; the second start shows the first window. Xiox and Muro each have it
  (`single_instance.rs`, 212 and 209 lines): it goes into the crate. Two servers on one work folder are possible today (a terminal and the
  window); the project lock keeps them apart (`confinement.py:30`), so this stays as it is.
- **Work folder and project.** The default of `daodan app`: `.daodan/app` in the home folder (`app.py:729`). The project is chosen in the page
  (a GitHub repository), never on the shell's command line. A local folder as a project is not a function of the App today: out of scope.
- **Updates.** The installer of the suite, over the old version. It closes programs of the folder (`installer.iss`, `CloseApplications`): an
  analysis running on the private Python is one of them, so the update ends it and the next start takes the pass up again **[verify]**.

### 4. What the server gains (small)

1. `daodan app --desktop`: the same server, which also ends when its standard input ends. An older Daodan refuses the flag with exit code 2, so
   the shell can say «versione diversa».
2. `App.mcp()` starts `mcp_server.py` with `sys.executable` (the packages are already in that Python), not with `uv` by name.
3. `connect-src 'self' http://ipc.localhost` in the policy.

Nothing else: no new route, no cross-origin answer, no change of the token.

### 5. The window

- **Frame.** `decorations: false`, Sigrid's `TitleBar` in Imago's shell, `AppShell frame="sheet" desktop`. Minimum 500×540 (500 is what gives the
  snap zones: `theme.rs`, `MIN_WIDTH`; 540 is Xiox's, for a 1366×768 laptop at 125%). First size 1280×800, centred inside the work area.
- **Drag** by `DRAG_REGION`, **buttons** by `useWindowControls`, **snap layouts** by the crate's overlay and Sigrid's `useSnapLayouts`, **zoom** by
  `useZoom`, **the browser's keys and menus** off on both sides (`useDesktopGuard`; `disable_browser_accelerators`, `trim_context_menu`).
- **Glass: left out.** Sigrid allows none («No gradient, no blur or glass»), the look proposal takes the opaque surfaces (`look/proposal.md`), and
  Sigrid's pages paint an opaque sheet over it anyway. But `glass_window_config` and `apply_theme` are glass only
  (`theme.rs:159`, `:186`): the crate gets an opaque material (the window's background colour is the theme's ground, no effects).
- **Light and dark.** Chosen in the page (`useSchemeCommands`); told to the window with the *choice* and the scheme drawn; the crate saves it so the
  first frame is right (`save_theme`, `saved_theme`). Sigrid's `useWindowTheme` sends only when the drawn scheme changes
  (`tauri/window-theme.ts`), so System→Dark on a dark system is never told: Muro found it (`Muro/apps/desktop/src/window.ts:5-9`). Imago's shell sends it.
- **Place.** `load_state`, `clamp_to_screens`, `state_to_save`, `save_state` are pieces; Xiox and Mukade each wired them by hand. The crate wires them.
- **Title and taskbar.** «Analisi – Daodan»; the percent of the analysis on the taskbar, as Xiox does (`chrome.rs`).
- **Before and after the page.** A window without a frame and without a page cannot be moved or closed with the mouse. So: hidden until the page
  says it has drawn (Xiox's `window_ready`); a page that does not come in 10 seconds ends in a native message (Riprova, Chiudi), never in an
  empty window. Then (ticket 5) a start page in the exe, drawn with Imago's shell, shows «Avvio di Daodan…», failures and restarts.
- **Lost page.** `imago-shell`'s recovery as it is; a page that does not load because the server is down starts the server first.
- **WebView2's data** in the app's own folder, also when started from another WebView2 program (Muro sets it: `main.rs:393-401`).
- **Title of the exe's icon:** `D:\Projects\imago\icons\daodan` (the suite's set).

### 6. The two pages in one window

| Rank | Option |
|---|---|
| 1 | **Two routes of one window.** In a window of its own the two links lose `target="_blank"` and the map's bar has «Torna all'analisi». Same origin, the guard lets it through; both pages are drawn in Imago's shell and both have the window's buttons |
| 2 | One page: the map as a fourth screen of the App («Mappa»), its two views («Logica», «Fisica») as a switch in its panel. The better end: one bar that never moves (R14), one load. It is a change of both pages, so it comes when both are on Imago's shell |
| 3 | A second Tauri window for the map. More native work, two title bars |
| 4 | Tabs of webviews, or an iframe. No |

Recommended: 1 now, 2 as a ticket of its own after the frame is Imago's. The map that `daodan mcp` opens for a harness (`mcp_server.py:248-260`) stays in
the browser: it is another process with another token.

### 7. Where it lives, how it is built and released

- **Folder:** `apps/desktop/src-tauri` in Daodan's repository, as in the suite; `apps/desktop/start/` for the start page. `viewer/` stays where it is. No npm
  package of its own: with `custom-protocol` a plain `cargo build --release` makes the exe, and `TAURI_CONFIG` gives the version (`tauri-build 2.7.4`).
- **Built only in CI.** A new workflow `desktop.yml` (windows-latest, path-filtered): `cargo fmt --check`, clippy, tests, the exe, the private Python, a smoke
  run, and the artifact `daodan-desktop` (a folder to unzip and run). `Cargo.lock`, the hashed list of Python packages and `viewer/package-lock.json` (which gains `@tauri-apps/api`: Sigrid's `/tauri` imports it, `tauri/api.ts:58-61`)
  are written by a throwaway workflow and committed from its artifact, as `lockfile.yml` does today.
- **Version:** Daodan's own, in one place (`pyproject.toml`). The Cargo and Tauri files stay `0.0.0` and take the version at the build (Muro's way: its
  `tauri.conf.json` says 0.0.0). Not the shared `release.mjs`: it reads `[package]`, `[workspace.package]`, JSON and `__version__`, never `[project]`
  of `pyproject.toml` **[read]**.
- **Release:** Daodan keeps its own `release.yml` (Ubuntu, the wheel, its recovery of an interrupted release) and gains a Windows job between the build and
  the publication; the release publishes the wheel, `Daodan-<v>-windows-x64.zip` and `Daodan-<v>-setup.exe`. The alternative, moving Daodan to the
  shared release system, is bigger and gives nothing to the window.
- **Installer:** Inno Setup with the suite's `installer.iss` (per user, no administrator rights; the same file in Xiox, Muro and Mukade). All the apps have `bundle.active: false`:
  no NSIS, no MSI.
- **Signing, automatic update:** none in the suite today (nothing found in the workflows and Cargo files of Xiox, Shinatama, Mukade and Muro). Left out here too.
- **Locked packages:** the wheel asks for ranges (`mcp>=2.0.0,<3`, `sqlglot>=30`). The private Python is installed from a hashed list.

## What of the port must change

| Today | In the window | Where |
|---|---|---|
| The token is in the address | Stays: the same address. It is never shown (there is no address bar) and the guard lets no other origin load | `viewer/app/use-model.ts:7`, `viewer/src/token.ts` |
| No notion of a window | `readHost()` once, in Imago's shell | both `main.tsx` |
| `AppShell frame="sheet"` without `desktop` | `desktop` when `ownWindow` | `viewer/app/main.tsx:128`, `viewer/src/main.tsx:178` |
| `TitleBar` without buttons | with `dragProps` and `WindowControls` | `viewer/app/main.tsx:100`, `viewer/src/main.tsx:147` |
| `target="_blank"` to the map | same window; a way back on the map | `graph-screen.tsx:23`, `run-screen.tsx:19` |
| `viewer/index.html` and `viewer/app/index.html` | stay two until decision 6, option 2 | `vite.config.ts:58` |
| `window.open`, links that open a file of the machine | none found in `viewer/src` and `viewer/app` | — |
| Ctrl+F as the app's search | works: the guard refuses the engine's key and the command still runs | `viewer/app/main.tsx:89` |
| Phone layout under 620px | stays for the browser; a window is never under 500px | `viewer/app/main.tsx:75` |

Everything in the first four rows goes into Imago's shell (`spec-imago-shell.md`), not into Daodan.

## Seams and tests

| Seam | Test |
|---|---|
| `daodan app --desktop` | A Python test starts it, reads one line, closes its input, and the process ends within 5 seconds; a second on the same port fails with a cause. Runs in `desktop.yml` on Windows and where Daodan's suite runs |
| `App.mcp()` | Names `sys.executable` and no `uv`; the MCP server answers `--help` with it |
| The shell's process module (Rust) | A fake server (a small program in `tests/`) prints an address late, never, twice, or dies: pure decisions tested without a window; the job object ends a grandchild and lets a breakaway child live |
| Address and origin | Parsing: only `http://127.0.0.1:<port>/app/?token=…` is accepted; the guard's origin is that one |
| The capability | A Rust test gives the capability's pattern to `RemoteUrlPattern` with a real address (`http://127.0.0.1:50123/`) and with others (another host, `localhost.evil`): only the first passes; the permissions are Sigrid's `TAURI_PERMISSIONS.basics` and Imago's, nothing of shell, file system or HTTP |
| The pages in a window | `viewer/test/browser.mjs` with a fake `__TAURI_INTERNALS__`: the three buttons are drawn and call, the links stay in the window, the map has the way back; without it, the page is as today |
| The whole program | A smoke on the CI runner: the folder is copied to another path than the one its Python was staged in, with a space and an accent in its name; start, read `server.log`, read the page through WebView2's remote port, close, and count that no process of the job is left. wry ignores the environment variable for that port, so the smoke runs a debug build that forwards it, as Shinatama does (`webview_recovery.rs:42-57`); the released exe is only started and closed |
| What only a screen shows | The owner, from the artifact: drag, snap layouts, double press, light and dark, the place kept. A list in the ticket |

## Risks

| Risk | What is known | What is done |
|---|---|---|
| Antivirus and SmartScreen | Unsigned exe and unsigned Python build, as the other apps' exes | Nothing signs today; the installer is per user. If the private Python is stopped, the embeddable zip of python.org (signed) is the fall-back |
| Firewall prompt | The server listens on 127.0.0.1 only (`visual.py:773`); Windows asks for a listener on other addresses **[verify]** | Ticket 1 checks it on the owner's machine |
| Port taken, or reserved by Hyper-V/WSL | `allow_reuse_address` is false on Windows (`visual.py:534`), so a taken port fails cleanly | Remembered port, then a free one |
| uv or Python missing | Not needed with the private Python, once `App.mcp()` is changed | Decision 4 |
| No container (WSL 2 off) | A declared gap with its cause, already in the page | Nothing in the shell |
| Path with spaces, accents, long paths | Per-user install is under the user's name; git has `core.longpaths` on (`repository.py:53`) | The smoke runs from such a folder |
| Slow start | Not measured; an antivirus can make the first one slow | 60 s limit, the start page, the time logged in CI |
| A page of another local server in the window | The guard allows one exact origin and no new window; the capability's `127.0.0.1:*` alone would be wide | Both together, or the exact port with `add_capability` |
| Two programs, one profile of WebView2 | Muro met it | Own data folder |
| The frame is written twice | If ticket 1 wires the bar in Daodan and Imago's shell comes later | One file (`viewer/src/window.tsx`), deleted by ticket 6 |

## Out of scope

Linux and macOS windows; a tray icon and start with Windows; signing; automatic update; glass and the ONI look; a local folder as a project; private repositories;
the one-page merge of App and map (decision 6, option 2); moving Daodan to the shared release system; `muroctl` and `mukade` in the folder
(`app-standalone.md:70`); Kiri inside the folder.

## Further notes

- The map of this effort says the merge of `port-sigrid` into Daodan's `develop` waits until the base is right (`map.md`, «ARCHITECTURE»). Ticket 1 can be
  proved on the branch; the frame's move into Imago (ticket 6) is the gate of the merge.
- Daodan's `AGENTS.md:30-41` says the suite's design system is Sigrid and the app composes its components. With Imago as the base shell one sentence
  changes: the frame comes from Imago, the components from Sigrid.
- The other local page servers of Daodan (`daodan mcp`'s explorer, `visual serve`) are untouched.
- Sources outside the repositories: [WebView2Announcements 126, Local Network Access](https://github.com/MicrosoftEdge/WebView2Announcements/issues/126).
