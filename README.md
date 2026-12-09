# Imago

The base shell of Shinatama, Xiox, Mukade, Muro and Daodan, built with the design system
[Sigrid](https://github.com/acaprino/sigrid): the window of a Tauri app on Windows 11, the one frame the apps share, their look,
and the identity and the icon of each. The components are Sigrid's. An app depends on a release of this repository.

What exists: the React shell (`defineApp`, `startApp`, `AppWindow` and the rest of `@acaprino/imago`), the theme preset, the crate
`imago-shell` (the native side of the window), the icons of the apps' executables, the check `imago-check`, and a demo app. Every
release has a version of its own, raised on `develop` before the pull request into `main`; a published version is never replaced.

The design system Imago was up to 0.4.1 (CSS, string renderers, tokens, gallery) is gone; its removed names are listed in the table "Moving from 0.4.1" of [docs/using-imago.md](docs/using-imago.md).

## The documents

[docs/design-file.md](docs/design-file.md) is the canon. Read it before UI work.

| Document | What it is |
|---|---|
| [docs/design-file.md](docs/design-file.md) | Who owns what, the look, the frame, the window, what a program checks and what a person checks |
| [docs/using-imago.md](docs/using-imago.md) | How an app adopts the package: the dependency lines, the imports, the window's wiring, the icons, the lines for its `AGENTS.md` and `CLAUDE.md`, the `"imago"` block of its check, and the table "Moving from 0.4.1" |
| [docs/desktop-shell.md](docs/desktop-shell.md) | The window techniques, the crate, the wiring order of an app, WebView2 recovery and the rebuilding contract |
| [docs/verification.md](docs/verification.md) | What has been run on a real window, and what has not |

## What is where

| Folder | What |
|---|---|
| `ts/` | The package: the React shell and the theme preset, `@acaprino/imago`. |
| `icons/` | The icons of each app's executables, made by `npm run icons`. |
| `crates/imago-shell/` | The Rust side of the shell: material and theme, Snap Layouts, navigation guard, WebView2 recovery, window state. |
| `examples/demo/` | The demo app: a small app on the shell, in a real Tauri window, and the screen capture that checks it. |
| `docs/` | The documents above. |
| `tests/` | The tests of the package, of the documents and of the demo's page. |
| `scripts/` | The icon build, and `scripts/check/`, the program `imago-check`. |
| `.github/` | The verify and release workflows, and `release.json`, which says what a release writes. |

## Scripts

They compile or test, so GitHub Actions runs them and no developer's machine does, but for `demo:fetch`, `capture` and `icons`
([AGENTS.md](AGENTS.md)).

| Command | What |
|---|---|
| `npm run build` | Compiles the package into `lib/`, type-checks it and the demo's page, and builds the page. |
| `npm run check` | `sigrid-audit`, Sigrid's unified audit (its `sigrid-check` with the rule `own-class`, the theme and its contrast, the scale and the flows), on `ts/` and on the demo's page. |
| `npm run test:demo` | Opens the built demo in a browser, in both schemes and at the widths where the frame changes, and in a window that pretends to be Tauri's, and measures each view as drawn with Sigrid's `auditPage`. Its photographs are in `examples/demo/shots/`, and in the artifact `demo-shots` of a release run. |
| `npm run test:install` | Packs the package as a release gives it, installs it in an empty project and imports it. |
| `npm test` | The unit tests (`node --test`), the document tests and the tests of `imago-check` included. |
| `npm run verify` | All of the above and `cargo test -p imago-shell`. Verify on develop runs only the fast ones, on Linux (`.github/verify.json`); the release runs the rest, `test:demo` in its job `demo` ([AGENTS.md](AGENTS.md), "Minimal checks on develop"). |
| `npm run icons` | Draws the icons of the apps' executables into `icons/<app>/`, on Windows with the font Segoe UI Variable Display; `-- --check` only compares. |
| `npm run demo:web` | Builds the demo's page into `examples/demo/dist`. `demo:build` runs it first. |
| `npm run demo:serve` | Serves the demo's page with Vite, for `npm run demo`. |
| `npm run demo` | Starts the demo app in development. It builds Rust. |
| `npm run demo:build` | Builds the demo program with `tauri build`. The release workflow's job `demo` runs it. |
| `npm run demo:fetch` | Downloads the demo app that the release workflow built (the artifact `imago-demo`) to `examples/demo/app/`, from the latest successful release run started on `develop` and no other (a pull request's artifact is never taken: `capture` starts the program and clicks it). Prints the run and the commit it was built from, and warns when that is not this checkout's `HEAD`; `-- --dry-run` only says which. Needs the `gh` CLI, signed in. |
| `npm run capture` | Photographs the demo window from the screen in both themes over a dark and a bright window, and drives it with the real mouse. Run `npm run demo:fetch` first. Needs a Windows 11 desktop session. |

## Using it

An app takes the asset of a release
(`https://github.com/acaprino/imago/releases/download/v<x>/acaprino-imago-<x>.tgz`) and the crate at its tag (`imago-shell = { git =
"https://github.com/acaprino/imago", tag = "v<x>" }`), with Sigrid 0.0.6 or later and React 19 as peers, and runs `npx imago-check` before it
says UI work is done. [docs/using-imago.md](docs/using-imago.md) has the rest.

## Releases

Work happens on `develop`. The version is raised there (`node .github/scripts/release.mjs bump <patch|minor|major>`, with
its section in [CHANGELOG.md](CHANGELOG.md)), and a release is the pull request develop → main, merged when its check
"version and changelog" and Verify are green. The release workflow runs `npm ci`, the package's checks, `cargo test -p imago-shell` and `npm pack` on Windows, and the demo's test and build beside them,
then publishes the tag `v<version>` and a GitHub Release whose one asset is the npm package, `acaprino-imago-<version>.tgz`,
with the changelog section as its notes; nothing is committed to `main`. Started by hand on `develop`, it publishes the same
package as the pre-release `dev-<commit>`. See [AGENTS.md](AGENTS.md).
