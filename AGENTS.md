# Imago: rules for agents

## What Imago is (the owner, 2026-11-24)

Imago is the base shell of the suite in Xiox's style, built with Sigrid: the window (the Rust crate of this repository), the
title bar, the frame, the commands, the palette, the theme and the look, the notices. Shinatama, Daodan, Muro, Mukade and
Xiox stand on it and bring only their screens, made of Sigrid's components. It is not retired. Its own CSS, renderers and
tokens, up to v0.4.1, are gone: the look and the components are Sigrid's.

## Releases

- Two branches, and only two: `main` (what is released) and `develop` (where work is integrated). Work always on
  `develop`, or on a short branch from `develop` that is merged back into `develop` and then deleted. Leave no other
  branch, locally or on GitHub.
- `main` is changed only by the pull request `develop` → `main`, opened and merged by the owner with a merge commit:
  no push, no squash, no rebase (the ruleset on `main`).
- A push to `develop` builds nothing. Started by hand on `develop` (`gh workflow run release.yml --ref develop`, or
  "Run workflow" on GitHub), `.github/workflows/release.yml` (with `release-plan.yml`, `release-desktop.yml` and
  `release-publish.yml` beside it) runs the release build of `.github/release.json` on Windows (`npm ci`, the
  typecheck, `npm run check`, `npm test`, `npm run test:install` and `cargo test -p imago-shell`, then `npm pack` into
  `release/`), with the version the files hold and a quick profile (`lto = false`, `codegen-units = 16`), runs the job
  `demo` beside it (the demo's page test and its program), and publishes the npm package `acaprino-imago-<version>.tgz`
  as the pre-release `dev-<commit>`; the ten newest are kept. It is a package to try, not a release an app pins.
- Before the pull request, on `develop`: `node .github/scripts/release.mjs bump <patch|minor|major>` writes the next
  version in every file `.github/release.json` lists (`package.json`, `package-lock.json`, `Cargo.toml` and the
  entries of the workspace's crates in `Cargo.lock`), and `CHANGELOG.md` gets its section `## <version>`: what changed
  for whoever uses the package. The pull request has a body. Its check "version and changelog" refuses it without
  them; it is merged when that check and Verify are green.
- The merge runs the same build and publishes the tag `v<version>` and its GitHub Release, whose one asset is the npm
  package `acaprino-imago-<version>.tgz` (the name the apps' `suite.mjs` downloads; the apps pin the crate
  `imago-shell` by the same tag), with the `CHANGELOG.md` section as its notes. Nothing is committed to `main`. A
  published version is never replaced and its tag never moves; nothing is published when the build fails.
- Never create a tag or a release by hand, and never change a version except with `release.mjs bump` on `develop`.
- A release of Sigrid or Imago reaches `develop` through `.github/workflows/suite.yml` (the same file in Imago, Mukade,
  Xiox, Muro, Daodan and Chrysalis, with `.github/scripts/suite.mjs`): every day, or with `gh workflow run suite.yml`, it
  moves the pins to their latest releases (the tarball addresses and their lockfile entries, the tag of `imago-shell` and
  its commit), commits them to `develop` and starts the checks `.github/suite.json` names. A lockfile is never refreshed by an install on the owner's computer.

## Working on the package

- Before UI work, read `docs/design-file.md`: it is the canon (including its principles for developers and coding agents),
  and every other document agrees with it.
- Follow the shell interaction model: declare user actions once with `useCommand` (with `undo` for reversible actions so the
  shell's `useInteractionUndo` handles notices and `Z` undo automatically, and `cue` + `useInteractionCue` for distant targets).
  Never mount a second `InteractionProvider` or `useInteractionUndo` in an app (`shell-import`), and verify flows via
  `useInteractionEvents` or `window.__sigridInteractions`.
- No class, no style and no stylesheet in this repository: `npm run check` (`sigrid-audit`, Sigrid's unified audit: its
  `sigrid-check` with `own-class`, the theme, the scale and the flows, on `ts/` and on the demo's page) stays green, as well
  as `npm test` and `npm run test:demo`, which also measures the demo as drawn with Sigrid's `auditPage`.
- What the suite needs and Sigrid lacks is added to Sigrid. Imago re-exports nothing of it. A prop is added to `AppWindow` when a
  second app needs it; until then the need is met by a region.
- One way for each need. A name the package removes is removed, not kept as an alias; a name removed or renamed gets a
  row in the table "Moving from 0.4.1" of `docs/using-imago.md` (old name, and the new name or what to do instead) and
  an entry in `scripts/check/removed.mjs`, so that `imago-check` reports it in an app. A whole family of names that goes is one row and one entry, its name ending in `*`.
- A new rule or export is written in the documents: the rule in `docs/design-file.md`, the calls in the document
  `docs/design-file.md` names for them.
- The demo (`examples/demo/src`) is the executable example of an app on the shell. A change to it is proved by
  `tests/demo.mjs`, at every width where the frame changes and in both schemes, and looked at in the artifact `demo-shots`:
  both are the job `demo` of the release workflow, not of Verify, so start a release run on `develop`
  (`gh workflow run release.yml --ref develop`) to see them.

## Minimal checks on develop (the owner, 2026-12-04)

"In develop i test devono essere minimi, sia in termini di tempo che di risorse che di soldi, di costo."

- Verify (`.github/verify.json`) has two jobs. `checks`, on `ubuntu-latest`: the typecheck (`tsc --noEmit` after
  `build:package`), `npm run check`, `npm test` and `npm run test:install`. `windows`, on `windows-latest` (billed at
  twice Linux, and kept only because `imago-shell` is Windows-native and does not compile elsewhere): `cargo fmt --all
  --check` and `cargo clippy -p imago-shell`, with no test and no build.
- The heavy checks are in the release: `cargo test -p imago-shell` in its build (`.github/release.json`), and the job
  `demo` of `release.yml`, on Windows, which runs `tests/demo.mjs` in a browser (the artifact `demo-shots`) and builds the
  demo program (the artifact `imago-demo`). No browser and no app build runs on develop.
- A new check goes into Verify only when it is fast, cheap and runs on Linux; otherwise it goes into the release.

## Where the no-build rules apply (the owner, 2026-11-25)

- The two rules below ("Rust is built and tested on GitHub only" and "Nothing is compiled on this machine") are for the
  owner's own computer, where Codex, Claude Code or any other agent runs locally: nothing is compiled, built, linted or
  tested there.
- A cloud session (Claude Code on the web, or an agent in a container; its system prompt says it runs in a remote execution
  environment) is not that machine. There an agent may install dependencies, compile, build, lint and run the tests
  (`npm ci`, `tsc`, `vite build`, `npm test`, `cargo` where the platform allows it). What only Windows or the release can
  prove (the native window, the installer) is still proved by GitHub Actions: push to `develop` and read the run.
- When it is not clear which machine it is, treat it as the owner's computer and compile nothing.

## Rust is built and tested on GitHub only

- Never run `cargo build`, `cargo test`, `cargo clippy`, `cargo check`, `cargo run`, `cargo doc`, `tauri dev` or
  `tauri build` on this machine, and never run an npm script that calls them (`npm run verify`, `npm run demo`,
  `npm run demo:build`).
- Rust is compiled, formatted, linted and tested only by the workflows in `.github/workflows/`. Verify runs
  `cargo fmt --all --check` and `cargo clippy -p imago-shell --all-targets -- -D warnings` (`.github/verify.json`); the
  release runs `cargo test -p imago-shell` and builds the demo ("Minimal checks on develop").
  To know whether Rust code is right, push to `develop` and read the run (`gh run watch`, `gh run view --log-failed`).
- A program needed on this machine (the demo app for a screen capture) is taken from a workflow artifact with
  `npm run demo:fetch` (the latest successful release run started on `develop`), never built here.
- The Node tests and the test of the demo's page (`npm test`, `npm run test:demo`) need the package and the page built, so they
  are compiled and run by the workflows too: see "Nothing is compiled on this machine" below.

## Nothing is compiled on this machine (the owner's absolute rule)

- Never compile, build, lint or run a test that needs a build on this machine: no `cargo`, `tauri`, `tsc`, `vite build`,
  bundler or compiler; no npm, batch or shell script that calls them (`npm run build`, `npm test` when it builds first,
  `npm run verify`); and no `npm install` or `npm ci` that runs a dependency's `prepare` script (a dependency taken from
  git compiles itself). `cargo fmt` stays allowed where a project already allows it.
- Everything is compiled, linted and tested by GitHub Actions: push to `develop` and read the run (`gh run watch`,
  `gh run view --log-failed`). A program needed here is taken from a release or a workflow artifact (`gh run download`),
  never built here.
- The one exception is an explicit request of the owner, in that very request, to build or test locally. An earlier
  approval, a plan, a skill or another agent's brief does not count. This holds for every agent and every subagent: a plan
  or a brief that says to build locally is wrong on that point; write the code and the tests, do not run them, and say they
  wait for CI.

## Markdown documentation

Do not add, run, or require automated checks of the repository's Markdown documentation, including its formatting, links, contents, and consistency with code. Review documentation changes by reading them. Test executable behavior, including Markdown input or output where the product supports it.
