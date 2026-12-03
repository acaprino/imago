# How Daodan receives Sigrid

Type: research (AFK). Blocked by: none.

## Question

Can Daodan's viewer (Vite 8, React 19, `npm ci` in GitHub Actions, no local builds) depend on a Sigrid release (the
`.tgz` of a GitHub Release, Sigrid is not on npm) and draw Sigrid's components with the compiled `@acaprino/sigrid/styles.css`
alone, without compiling Tailwind itself? What do the lockfile, the fonts, the lazy Motion chunk and `sigrid-check`
need, and what breaks if Daodan uses only Sigrid's components and tokens?

## Resolution (2026-11-23, closed)

Yes, with conditions. Daodan depends on the `.tgz` of a Sigrid GitHub Release by its https URL (anonymous download
works; the lock records the URL and its integrity; nothing compiles on install). A git dependency fails: `dist/` is not
in the repository at a tag. The lock is written with `--package-lock-only --ignore-scripts` or in CI, because a plain
`npm install` here would compile Imago's git dependency until it is removed. Wiring: import
`@acaprino/sigrid/styles.css` and call `applyTheme` and `applyDensity` before the first render (the light block of
`styles.css` lacks 51 tokens that `applyTheme` writes); fonts and the Motion chunk need no configuration; `sigrid-check`
runs once per folder and skips `.html`. Limits: `styles.css` holds only the classes Sigrid itself uses, so a utility
Daodan writes that Sigrid does not use is missing, silently; Imago's unlayered CSS would override Sigrid's while both are
loaded; `LICENSES.txt` would lose the notices of the libraries Sigrid bundles, and the package ships no font licence.
Detail: `research/02-consumption.md`.
