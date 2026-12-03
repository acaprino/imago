# Tickets: Daodan's window

Order is the order of work. Nothing is built on the owner's machine: every box is proved by a workflow run, or by the owner looking at the
artifact of a run (`gh run download`). Spec: `spec-tauri.md`. The tickets `I1`… are Imago's (`spec-imago-shell.md`).

| Ticket | Blocked by |
|---|---|
| D1 window on the App | questions 1 and 2 |
| D2 the server's contract | D1 |
| D3 the map in the same window | D2 |
| D4 a window of Windows | D1, I1 |
| D5 starting, failing, again | D2, I1, I2 |
| D6 the frame is Imago's | D3, I2 (I3 when the look is approved) |
| D7 the release | D4, D5, D6, the port merged (its ticket 24) |

## D1. The window opens on the App (smallest end-to-end)

A Tauri program starts `daodan app` and shows its page with Sigrid's title bar.

**What to build:** `apps/desktop/src-tauri` (crate, `tauri.conf.json` with `decorations: false`, `dragDropEnabled: false`, `create: false`, `bundle.active: false`;
`build.rs`; a placeholder `apps/desktop/start`; one capability with `remote.urls` for `http://127.0.0.1:*` and Sigrid's `TAURI_PERMISSIONS.basics`: no command of its own yet, so no application manifest); the process module (start
`runtime\python.exe -m daodan app`, hidden, read the first line, job object with `KILL_ON_JOB_CLOSE` and `BREAKAWAY_OK`); the window built from that
address with `guard_navigation_with_scheme` (its origin alone); a native message with the log's place when the server does not answer in 60 s or ends.
In `viewer`: `@tauri-apps/api` as a dependency (the lockfile from a run) and `src/window.tsx` (Sigrid's `readHost`, `DRAG_REGION`, `useWindowControls`, `useDesktopGuard`, `WindowControls`), used by
`app/main.tsx`; `AppShell desktop` in a window; the two links to the map are not drawn in a window (D3 brings them back).
The pages are built by the Viewer workflow, taken from its `built-assets` and committed before the zip is made: the zip has the pages of this commit.
`desktop.yml`: format, clippy, tests, the exe, the private Python (`uv python install`, then the wheel of this checkout), the zip `daodan-desktop`.

**Blocked by:** question 1 (the origin) and question 2 (the Python). Built on a short branch from `port-sigrid`; not merged before the port.

- [ ] `Cargo.lock` and `viewer/package-lock.json` come from a run's artifact and are committed; `desktop.yml` is green (format, clippy, tests); the zip's `app/index.html` is the commit's (a hash in the run's summary)
- [ ] The zip of a run, unzipped on the owner's machine in a folder with a space in its name, opens one window with no Windows frame: brand, tabs, «Comandi», three buttons that work, drag, double press
- [ ] Analisi and Motore work as in the browser: a repository is checked, its branches come, a run starts (the buttons and the posts reach the server: no 403 in `server.log`)
- [ ] Closing the window leaves no process of the job: the server and what it started (a test in CI with the fake server, a grandchild included); a child that broke away on purpose lives (the same test)
- [ ] An analysis started, the window closed, opened again: the pass is found running or fresh (the owner, once; question 3)
- [ ] No Python and no uv on the PATH: it still *starts* (the CI smoke runs with a PATH that has neither, from a copy at another path); an analysis still downloads Daodan's own tools
- [ ] A Rust test passes `http://127.0.0.1:50123/` through the capability's URL pattern and refuses other hosts
- [ ] A server that dies, prints nothing or prints twice gives the message, not an empty window (Rust tests with the fake server)
- [ ] `daodan app` in a browser is unchanged (the Viewer workflow's browser tests pass)
- [ ] The start time, from the process to its first line, is written in the run's summary; no firewall prompt is seen on the owner's machine

## D2. The server's contract with a window

**What to build:** `--desktop` (the end of the input ends the server), `App.mcp()` with `sys.executable`, `connect-src` in the policy, the remembered port with a
free one as fall-back, the order of the stop (input closed, 5 s, then the job).

**Blocked by:** D1.

- [ ] `tests/` starts `daodan app --desktop`, reads one line, closes the input: the process ends within 5 s and the port is free again
- [ ] `App.mcp()` names no `uv`; with the private Python alone a command-line engine reaches Daodan's tools (a fake `claude` script, as the existing test does)
- [ ] Two starts in a row have the same address; with the port taken the second still starts; the screen and the theme are where they were left at the next start
- [ ] The page's console has no refused `ipc` call (the smoke's debug build, which forwards WebView2's remote port; the released exe does not)

## D3. The map in the same window

**What to build:** both links to the map stay in the window, the map's title bar has the buttons and «Torna all'analisi» (a command too), one title for each page.

**Blocked by:** D2.

- [ ] `test/browser.mjs`, with a fake window: the link stays, the way back returns to the same screen; in a browser the link still opens a tab
- [ ] The map's `Apri altro export` takes a dropped file in the window (the owner, from the artifact)

## D4. A window of Windows

**What to build:** the plugin of the crate in place of D1's hand wiring: opaque window with the theme's ground as background, the theme of the choice saved for the first frame, snap layouts, place
kept, single instance, zoom, «Ricarica l'interfaccia» in the window menu, recovery, the percent of the analysis on the taskbar.

**Blocked by:** D1, I1.

- [ ] No `#[tauri::command]` for the window in Daodan; `main.rs` holds the server and one call to the crate
- [ ] Dark chosen, closed, opened: the first frame is dark (the owner, from the artifact); System→Dark under a dark system is told to the window (test)
- [ ] A saved place on a monitor that is gone comes back inside the work area (the crate's tests); a second start raises the first window (Rust test, and once by hand)
- [ ] Snap layouts on hover of the maximize button (the owner, from the artifact)

## D5. Starting, failing, starting again

**What to build:** the start page in the exe, drawn with Imago's shell; the states starting, failed (cause, log, «Riprova»), ended (restarted by itself, three times a minute, then asked);
closing while an analysis runs as question 3 decides.

**Blocked by:** D2, I1 (origins that can be added), I2.

- [ ] The window is on screen with its bar within a second of the start, before the server answers (CI smoke, debug build: time between the window and the first frame)
- [ ] Killing the server in the smoke brings the page back on the new address, on the same screen
- [ ] Four deaths in a minute stop at the question, not in a loop (Rust test)

## D6. The frame is Imago's

**What to build:** both pages on Imago's React shell: `AppWindow` in place of the title bar, frame, palette, commands, notices, theme, footer keys written twice today;
`viewer/src/window.tsx` deleted; Daodan's `AGENTS.md` and `sigrid-check` say what comes from where.

**Blocked by:** D3, I2, I3 (the preset) when the look is approved; with no preset the colours stay `colorTheme('#006398')`.

- [ ] `viewer/app/main.tsx` and `viewer/src/main.tsx` hold screens, status, actions and details, and no `TitleBar`, `AppShell`, `CommandPalette`, `Toasts`, `useSchemeCommands` (a test of the imports)
- [ ] The Viewer workflow's browser tests pass with the same Italian words; the built pages come from its artifact
- [ ] In a browser and in the window the bar is the same; nothing of it moves between the screens and the map

## D7. The release

**What to build:** the private Python from a hashed list (written by a run, committed); a Windows job in `release.yml` between the build and the publication; the zip and the setup beside the wheel; the version from
`pyproject.toml`; `README.md` (Install), `app-standalone.md:72` brought to the decision, licences of the packages in the folder.

**Blocked by:** D4, D5, D6, and the port merged into `develop` (ticket 24 of the port).

- [ ] A hand-run of `release.yml` without publishing makes the three assets with one version, in the exe's properties too
- [ ] The setup installs per user over an older one and keeps `.daodan/app` and the window's place (the owner, once)
- [ ] A failed Windows job publishes nothing
