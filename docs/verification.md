# What has been run on a real window

This file lists what Imago's demo app (`examples/demo`) showed on a real window, and what has not been run. A statement in
[desktop-shell.md](desktop-shell.md), [design-file.md](design-file.md) or [using-imago.md](using-imago.md) about the window on
screen holds only as far as this file says.

The 2026-11 measurements below are pre-1.0 historical verification logs recorded before the repository history was reset to the
`1.0.0` initial commit; the commit SHAs, branch names and pre-1.0 Sigrid versions they cite are historical identifiers rather
than current git references.

## Sigrid 0.0.34 integration review, 2026-12-12

The browser checks below used Chromium on Linux. The desktop and Android tests supply a simulated Tauri interface.
The historical Windows measurements below predate this change.

| Area | Finding and verification |
|---|---|
| Package | The old colour builder prevented compilation. The shell now uses Sigrid's preset API. The package and lock point to the 0.0.34 release asset. The installation test packs Imago and imports it with its peers in an empty project. |
| Startup | A separate demo build supplied each of the five presets to `defineApp` from the start. In dark at 1440 px and light at 390 px the first screen used the intended font, showed no empty icons and passed `auditPage`. UI Studio showed the declared preset as the reset state. |
| Frame | At 340 px the last Studio tab previously extended past the viewport. The compact tabs retain accessible names. The page tests also compare toolbar positions across views and resize an open drawer through 620 px and back. |
| Themes | The gallery exercises all five presets in both schemes on touch and desktop. The quiet chrome uses 3 px and 4 px corners below Ashfall's original 6 px minimum. The adjusted preset covers both sizes without excluding these controls from the audit. |
| Interactions | Tests cover keyboard focus, a real clipboard write, pending and completed actions, validation, undo, table sorting and column visibility. The Android simulation checks one haptic for a committed action and a visible exit prompt even when ordinary notices are kept. |
| Window | The Rust background constants had drifted from the default sidebar ground. A package test compares both schemes against Sigrid. The secondary page now has its own icon and uses the clear material. The main window keeps ownership of desktop commands. |

A separate visual pass covered the four UI Studio tabs with the suite default and five presets, in light and dark,
at 340 px with touch and at 1440 px with a mouse. Across those 96 combinations the page audit reported no new findings,
no button or field extended past the viewport and no empty icon marker appeared. The three optional icon chunks
totalled about 72 kB compressed in the demo build and were absent from the default startup requests.

The window job changes progress every 300 ms. The test samples the visible 50% value on animation frames because
a longer polling interval can miss it. It also checks the initial and final taskbar calls and serial delivery.

For a native release, check the first frame and resize edges in both schemes, acrylic over a bright and dark background,
Snap Layouts and recovery after WebView2 restarts. Confirm system bars, vibration and Back on an Android device in a mobile
host with the required permissions. The browser checks establish the calls and arguments only.

## The shell and the plugin together

On 2026-11-24 a throwaway run of GitHub Actions (45472732704, commit `2a6ca89`) built the demo, started it on a `windows-latest`
runner (Windows 10.0.26100, a screen of 1024x768 at 100%, WebView2 157.0.4341.46, apps in the light theme) and drove its page
over the debugging port of WebView2. The program is the debug profile with the page embedded, under the policy of
`tauri.conf.json`, with one line added for the run: `additionalBrowserArgs` in the window's config, which opens the port. Every
check passed:

| What | Measured |
|---|---|
| `set_theme`, `caption` and `ready` answer | Status 200 each, in 17 to 22 ms |
| The window is made hidden and shown by `ready` | Seen 5 ms before the answer to `ready` reached the page, and not before it was sent |
| It is shown in its theme, on a Windows in the light theme | The theme was told before `ready` was sent; the window's frame was dark as it was shown; `window-theme` held `dark` |
| `caption` puts the overlay over the maximize button | The button at 936,0 44x44, the overlay `ImagoMaximizeOverlay` at 936,4 44x40 (4 pixels stay the resize border); after Ctrl+= it follows |
| The real pointer on the button reaches the page | `data-os-state` is `hover` |
| Light, dark and the system's look | The page, `window-theme` and the window's frame follow each choice; a choice that draws the same scheme is told too |
| `chrome` | The title of the window followed; 13 calls in a job, none sent before the one before had answered |
| The buttons | Maximize and restore; close ends the program with code 0 |
| Ctrl+= | Device pixel ratio 1 to 1.1, kept at the next start |
| The browser process is killed | The window is built again and the program goes on, in its theme, with no failed call |
| The second start | The kept theme is the first frame's |
| The program started again while it runs | The second copy ends, and the page is told the window is back |

A window that had reached past the edge of that small screen came back inside its work area when it was built again.

## The theme kept when WebView2 dies

On 2026-11-24 two more throwaway runs, on the same runner, did these checks and the ones above on the sources before `kept_theme`
(commit `0d9dda8`) and with it (`c3c4fe8`). The theme was dark for more than 12 seconds, light was chosen in the palette, and about a
second later the processes were killed:

| What | Before | With `kept_theme` |
|---|---|---|
| The browser process is killed alone (run 45479912755) | Light stays | Light stays |
| Every process of the engine is killed at once, the one of the storage too (run 45480828899) | The page drew dark, and `window-theme` became `dark` | The page, the window's frame and `window-theme` are light |
| The engine's folder is deleted between two starts (both runs) | The page drew dark, and `window-theme` became `dark` | The page, the window's first frame and `window-theme` are light |
| `kept_theme` answers, before the page is drawn | There is none | Status 200, in 3 and 4 ms |

The zoom is in the browser's storage alone. With every process killed it was lost, in both, though it was chosen more than 12 seconds
before.

## The text in gray

On 2026-11-24 a throwaway run (45494947853) started the demo on the same kind of runner, whose Windows smooths fonts with ClearType,
took the screen and measured the unchosen tabs of the title bar: how far apart the three channels of a pixel lie between the ground
and the ink. The program is the debug profile with nothing added to its config.

| What | Before (the crate of `c1d29e0`) | With `--disable-lcd-text` |
|---|---|---|
| Pixels of text with a colour fringe (over 0.1 apart) | 756 of 921, the widest 0.81 | 0 of 898, the widest 0.01 |
| The arguments the engine was started with | The two of wry | The same two, and `--disable-lcd-text` |

## Glass on and off

On 2026-11-25 throwaway runs on the same kind of runner (Windows 10.0.26100, a screen of 1024x768, transparency effects on) built
the demo from the branch `glass`, started it with a clean data folder, and drove its page over the debugging port. The page's own
grounds were taken away there (its root, the frame and the title bar made transparent, in the light scheme of CSS), so that two
points of the title bar showed the window itself; they were read from the screen with the window active, over a dark and over a
bright window. Run 45633402945 passed every check, and run 45634731478, on Sigrid 6.8.0, passed them again with the rows that
begin «The command»:

| What | Measured |
|---|---|
| A fresh install | The app's default: `kept_glass` answered false, and the window was the dark ground, `#12161E`, over both windows |
| `set_glass` on, while it runs | The window became the acrylic at once, 84,84,84 in dark and 211,211,211 in light, and `window-material` held `glass` |
| A theme chosen under glass | The glass stayed, with the other scheme's acrylic |
| The command «Glass» of the palette, the page as Sigrid draws it | The root had `data-material="glass"` and `window-material` held `glass`; the title bar, in dark, was 38,41,47 (Sigrid's ground over the acrylic) where it is `#12161E` without glass |
| The command again | The page solid, `window-material` held `solid`, and the title bar `#12161E` again |
| Off again, after on | The ground of the scheme exactly, `#12161E` or `#F6F7F9`, over both windows; `window-material` held `solid` |
| The edge of a window made 200 pixels wider, after on and off, and for a window that was never glass | Only the ground and the page, never the bright window behind, in the half second after |
| The start, with each choice | From the first frame seen, every look of the title bar was the page's ground, for a second and a half: no frame of another colour |
| The choice across a restart | Glass: `kept_glass` answered true and the window was the acrylic; then off, the ground. Off: the ground |
| A window built as glass, then turned off | The ground, over both windows |

The acrylic of that runner was the same over the dark and over the bright window: Windows drew it, and nothing of what lies behind
showed through it. That it does on a desktop is not seen: the owner looks at the demo on their own desktop.

## Notice on the desktop

On 2026-11-29 the owner ran the unpacked `imago-demo.exe` of Verify run `46294468012` (commit `bbb38fc`, fetched with
`npm run demo:fetch`) on Windows 11 `10.0.26200` and drove the view Window («On the desktop, in three seconds»). Every check passed:

| What | Observed |
|---|---|
| Unpacked program, with another window in front | Windows showed the notice under the app's name (`Imago demo`); `HKCU\Software\Classes\AppUserModelId\dev.imago.demo` held `DisplayName = Imago demo` |
| Pressing the notice | Brought the window to the front and showed the page's notice (`The notice was pressed.`) |
| With the demo window in front | Nothing shown on the desktop |

## Not run: for the coordinator

From the artifact of a run of Verify on `develop`, on a desktop of Windows 11 (`npm run demo:fetch`, then `npm run capture`). The
capture opens the debugging port with the environment (`WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS`). On the runner the engine did not
take it, and why is not known (the runner is elevated; a desktop was not tried): if the capture says that the port did not open,
that is the cause.


1. The four photographs: both themes, over a dark and a bright window, with nothing showing through.
2. The flyout of Snap Layouts under the real pointer (the runner above opened none).
3. A real click on the maximize button, through the overlay: maximize, then restore.
4. The zoom and the kept theme across a restart, in the theme opposite to Windows' own.
5. Glass on a desktop of Windows 11: what lies behind the window shows through the acrylic, where Sigrid's material `glass` lets
   it, in both themes; the text keeps its contrast there.

## Not run: for the owner

By hand and by eye, on the owner's machine, from the same program:

1. The start: no flash of another colour, in both themes and with each theme of Windows; how long the window takes to appear.
2. The bar drags the window, a double press maximizes it, the edges resize it, and it goes to a half of the screen.
3. The flyout of Snap Layouts opens on the button, and choosing a place in it puts the window there.
4. Ctrl with + - 0 and the wheel; the text stays sharp.
5. "System theme" while Windows changes its own.
6. The progress on the taskbar button while the job runs, and the attention asked for when it ends behind another window.
7. Started again while it is open, minimized or behind: it comes to the front.
8. "Reload interface" in the window menu (Alt+Space).
9. The place kept: moved, maximized, closed and started again; with a second display taken away.
10. A scale other than 100%, two displays with different scales, a high contrast theme, Narrator on the frame.
11. F5, F12 and Ctrl+R do nothing, and the menu of a right press is the editing one, in fields only.

## What was run before, of the crate

The build of commit `85b7472` (2026-11-20), whose page was the gallery of the design system up to 0.4.1, on Windows 11 Home
10.0.26200, one display of 1920x1200 at 100%, WebView2 157.0.4341.60, with `npm run capture`
([capture.mjs](../examples/demo/capture.mjs)) as it was then. The owner watched the runs and accepted each check. What they showed
of that pre-1.0 gallery page is no longer in this repository; of the crate, beside what the run above showed again:

| Check | Status | Measured |
|---|---|---|
| A real click on the maximize button maximizes, a second one restores | Passed | 1196x769, then 1936x1168, then 1196x769 |
| Windows 11 opens its Snap Layouts flyout on the button | Passed, by the owner's acceptance | Run 1 measured it and failed (no sampled pixel under the button changed); run 2 stopped in this step |
| The title bar drags the window | Passed, by the owner's acceptance | Not measured |

A capture is a copy of the screen: the demo window must stay the active one, and keys typed and clicks made during a run go to it.

## Never run

- A page that stops answering, and the question the person is asked after three reloads, with the page of the shell.
- The tint of the acrylic (glass, or `Material::Acrylic`) on Windows 10.
- Battery saver, transparency effects off, Windows 10.
