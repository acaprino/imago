# 02 · Can Daodan's viewer use a Sigrid release with `styles.css` alone?

Research only: nothing was built, installed, packed or run. The one exception is that release `v3.3.7` was downloaded
with `gh release download` and its tarball was unpacked with `tar` into the scratchpad, so its files could be read.

## Short answer

**Installing and drawing: yes, with conditions. A viewer made of Sigrid's components and tokens only: not as the viewer is today.**

- **Installing.** `npm ci` in GitHub Actions can install Sigrid from the `.tgz` of a GitHub Release, with no login.
  The tarball holds the built `dist/`, the compiled `dist/styles.css`, the fonts and `sigrid-check`. Nothing is
  compiled on install.
- **Drawing.** Read from the docs and the files only: nothing was built, and no app draws Sigrid with `styles.css`
  alone yet (§9). Vite 8 should need no Tailwind, no plugin and no config for that CSS, the fonts or the lazy Motion
  chunk. The page must call `applyTheme` (and `applyDensity`) before the first render. The `imagoStyles` guard must
  allow Sigrid's `dist/` instead of Imago. The first CI build will confirm or refute this.
- **What does not work.** "Only Sigrid's components and tokens, no classes of its own" does not cover the current
  viewer:
  - Sigrid has no graph component, and both pages draw a graph.
  - The `app` page is vanilla JS built on Imago's HTML-string helpers, and Sigrid is React only.
  - The utility classes that exist are only the ones Sigrid's own files mention. Any other class does nothing and
    gives no error.
  - Some status tokens have no class at all.
  - `LICENSES.txt` would lose the notices of everything Sigrid bundles.

**Recommended way to depend on it**: a pinned tarball URL, the way Ethel's `design/ethel-ui` already does it:

```jsonc
// viewer/package.json
"@acaprino/sigrid": "https://github.com/acaprino/sigrid/releases/download/v3.3.7/acaprino-sigrid-3.3.7.tgz"
```

The lockfile entry should then read `resolved` = that URL, `integrity` =
`sha512-JQlvDC0RTUHUwYUrRYy4lApIqCtrC3emMo9Q0gkuVyApsoUeH31f/u1rLccOO/0BUIXG97i9EAK/tgiEJlyOcA==`. That value was
computed here from the downloaded tarball, so check it against the lock npm writes.

Wiring:

- `import '@acaprino/sigrid/styles.css'` once in each entry.
- `applyTheme(document.documentElement, …)` and `applyDensity(…)` before `createRoot().render`.
- `npx --no sigrid-check` and `npx --no sigrid-check app` in `viewer.yml`.

Do not use a git dependency: the repository holds no `dist/` at the tag.

## Sources and notation

- **[tgz]** is the release asset `acaprino-sigrid-3.3.7.tgz`, unpacked to
  `D:\claude-tmp\claude\0fa93ea98c69538b\ebce8448-d3ac-4b0f-9543-62d2913a45f8\scratchpad\sigrid-3.3.7-extracted\package\`.
  It is cited as `[tgz] <path>:<line>`. This is what Daodan would install.
- **[sigrid]** is `D:\Projects\sigrid` (HEAD `b0ae09e`, past `v3.3.7`).
  - `src/styles/theme.css`, `entry.css`, `fonts.css`, `src/themes.ts`, `src/internal/motion.ts` and `motion-impl.tsx`
    are the same in [tgz] apart from line endings (checked with `diff --strip-trailing-cr`), so their line numbers hold
    for both.
  - `AGENTS.md`, `bin/sigrid-check.mjs` and `src/index.ts` differ, so they are cited from [tgz].
  - The local `D:\Projects\sigrid\dist` is an **older build** (no `table.js`, other chunk names) and is not used as
    evidence.
- **[daodan]** is `D:\Projects\daodan`.

---

## 1. The release and its assets

`gh release list --repo acaprino/sigrid --limit 5` lists five releases, all published on 2026-11-23. The latest is
`v3.3.7` ("Sigrid 3.3.7", marked Latest).

`gh release view v3.3.7 --repo acaprino/sigrid --json assets` lists three assets:

| Asset | Size | GitHub digest |
|---|---|---|
| `acaprino-sigrid-3.3.7.tgz` | 2,123,423 B | `sha256:09c6d9e3…68bfc9` |
| `manifest.json` | 218 B | `sha256:aad1d776…618715` |
| `SHA256SUMS` | 172 B | `sha256:a2f264e6…5ef044` |

- **The hashes agree.** `manifest.json` gives the tarball's SHA-256 as `09c6d9e3…68bfc9`, and `SHA256SUMS` lists
  the same value for the tarball and `aad1d776…` for the manifest. `sha256sum` of the downloaded files matches both.
- **The release is built by CI from `main`.** `.github/workflows/release.yml` runs on a push to `main` and calls
  `gh release create … @assets` ([sigrid] `.github/workflows/release.yml:19-21,154`). `scripts/release.mjs` builds,
  typechecks, tests, then runs `npm pack` with `provenance.json` ([sigrid] `scripts/release.mjs:1-11,39-41,49`).
  The README describes the same release ([tgz] `README.md:361-381`).
- **Contents of the tarball.** `tar -tzf` lists 231 entries:
  - 111 under `dist/`, including `dist/styles.css`, `dist/fonts/*.woff2` (13 files), `dist/chunks/*.js` (9 files, of
    which one is `motion-impl-EIMEJ4VU.js`) and the entries `index.js`, `table.js`, `virtual.js`, `reorder.js` and
    `rich-text.js`;
  - 99 under `src/`;
  - `bin/sigrid-check.mjs` and `tools/zero-slop-design/{zsd.mjs,…}`;
  - `DESIGN.md`, `AGENTS.md`, `agents/`, `docs/`, `llms.txt`, `LICENSE`, `THIRD_PARTY.md`, `README.md`,
    `provenance.json` and `package.json`.
- **The README's list of contents is short.** It names `dist/`, `src/`, `package.json`, `LICENSE`, `THIRD_PARTY.md`,
  `README.md` and `provenance.json` ([tgz] `README.md:366-368`), but `files` also packs `bin`, `agents`, `docs`,
  `tools/zero-slop-design`, `AGENTS.md`, `DESIGN.md` and `llms.txt` ([tgz] `package.json:39-53`). The tarball
  agrees with `files`, not with the README.
- **The package is `"private": true`** ([tgz] `package.json:4`). That only blocks `npm publish`. It does not stop a
  tarball from being installed.

## 2. How Daodan can depend on it

### 2.1 Tarball URL (recommended)

- **npm supports it.** "You may specify a tarball URL in place of a version range. This tarball will be downloaded
  and installed locally to your package at install time"
  (https://docs.npmjs.com/cli/v11/configuring-npm/package-json, *URLs as Dependencies*). `npm install <tarball url>`
  takes a URL that starts with `http://` or `https://` (https://docs.npmjs.com/cli/v11/commands/npm-install).
- **What the lock records.**
  - `resolved` is "the place where the package was actually resolved from".
  - `integrity` is "a sha512 or sha1 Standard Subresource Integrity string for the artifact that was unpacked in this
    location" (https://docs.npmjs.com/cli/v11/configuring-npm/package-lock-json).
  - Ethel already has this shape in its lock: `packages["node_modules/@acaprino/sigrid"]` =
    `{ version: "3.3.3", resolved: "https://github.com/acaprino/sigrid/releases/download/v3.3.3/acaprino-sigrid-3.3.3.tgz", integrity: "sha512-UU3h…RhQ==", license: "MIT" }`,
    and the root dependency is the URL itself (`D:\Projects\ethel\design\ethel-ui\package-lock.json`, read with
    `node`; the manifest is `design/ethel-ui/package.json:53`).
- **`npm ci` is strict about the lock.** "The project must have an existing package-lock.json". If the lock and
  `package.json` do not match, "npm ci will exit with an error". It "will never write to package.json or any of the
  package-locks" (https://docs.npmjs.com/cli/v11/commands/npm-ci). So the lock must be committed together with the
  URL.
- **No login is needed in GitHub Actions.**
  - An anonymous `curl` of the release URL returned `302 Found` to `release-assets.githubusercontent.com`. Following
    it gave `200` and 2,123,423 bytes, the asset's size (run here).
  - npm's fetcher follows redirects. make-fetch-happen passes `redirect` and `follow` to minipass-fetch
    (https://github.com/npm/make-fetch-happen), which follows node-fetch's API (https://github.com/npm/minipass-fetch).
    node-fetch's defaults are `redirect: 'follow'` and `follow: 20` (https://github.com/node-fetch/node-fetch/tree/2.x).
  - **It has worked in CI already.** Ethel's Release run `45069268055` (2026-11-22, success) logged
    `> npm ci --prefix design/ethel-ui` and then `added 226 packages … in 2m` (`gh run view 45069268055 --repo
    acaprino/ethel-app --log`). The `main` of that repo pinned `…/v3.2.1/acaprino-sigrid-3.2.1.tgz` at that time
    (`git show origin/main:design/ethel-ui/package.json`). That run was on Windows (`.github/release.json` `prepare`).
    Daodan's job runs on `ubuntu-latest` ([daodan] `.github/workflows/viewer.yml:21`), where no run has been seen yet.
- **No compile on install.**
  - Sigrid's manifest has no `prepare`, `preinstall`, `install` or `postinstall` script; its scripts are `build`,
    `release`, `test`, `typecheck`, `showcase*`, `design:*` and `agents*` ([tgz] `package.json:60-72`).
  - pacote runs `prepare` only in `DirFetcher` ("event: 'prepare'", skipped "if (!mani.scripts ||
    !mani.scripts.prepare)", https://raw.githubusercontent.com/npm/pacote/main/lib/dir.js). A remote tarball is
    unpacked, not prepared.
  - None of the 174 non-dev packages in Sigrid's own lock has `hasInstallScript`. Only the dev packages
    `@parcel/watcher`, `esbuild` and `fsevents` do ([sigrid] `package-lock.json`, read with `node`).
- **Integrity.** The tarball's sha512 SRI is `sha512-JQlvDC0RTUHUwYUrRYy4lApIqCtrC3emMo9Q0gkuVyApsoUeH31f/u1rLccOO/0BUIXG97i9EAK/tgiEJlyOcA==`
  (`openssl dgst -sha512 -binary | base64` on the download). If the asset were replaced at the same URL, it would no
  longer match the lock. The `npm ci` page says nothing about checking integrity, so that npm stops on a mismatch is
  expected, not verified here.

**Who writes the lockfile.** `npm ci` never does. Today the viewer's lock holds Imago as a git dependency
(`"resolved": "git+https://github.com/acaprino/imago.git#3dbbe92…"`, [daodan] `viewer/package-lock.json:21-24`), and
Imago has `"prepare": "npm run build:package"`, which is `tsc` (`D:\Projects\imago\package.json`, scripts). So a plain
local `npm install` in `viewer/` would compile Imago on this machine, which the rules forbid. Two ways out:

- (a) Run `npm install --package-lock-only --ignore-scripts <url>`. `--package-lock-only` means "only use the
  `package-lock.json`, ignoring `node_modules`", and with `--ignore-scripts` "npm does not run scripts"
  (https://docs.npmjs.com/cli/v11/commands/npm-install). pacote's `GitFetcher` also returns early "if
  (this.opts.ignoreScripts)" (https://raw.githubusercontent.com/npm/pacote/main/lib/git.js). **Not run here.**
- (b) Have a GitHub Actions job write the lock and upload it as an artifact.

### 2.2 Git dependency (`github:acaprino/sigrid#v3.3.7`): it gives a package with no `dist`

- **`dist/` is not in the repository.** `dist/` is in `.gitignore` ([sigrid] `.gitignore:2`), `git ls-files dist`
  returns 0 files, and `git ls-tree -d v3.3.7` has no `dist` (only `.claude-plugin .github agents bin docs plugins
  scripts showcase src test tools`).
- **Sigrid has a `build` script** ([tgz] `package.json:61`). For a git dependency, "the presence of certain fields in
  the `package.json` will cause npm to believe it needs to perform a build". That happens when any of `build`,
  `prepare`, `prepack`, `preinstall`, `install` or `postinstall` is present, and then the repository is "cloned into
  a temporary directory, all of its deps installed, relevant scripts run"
  (https://docs.npmjs.com/cli/v11/configuring-npm/package-json, *Git URLs as Dependencies*). pacote checks
  `scripts.postinstall || scripts.build || … || scripts.prepare` and then runs `npm install` in the clone (`git.js`
  `#prepareDir`). Only `prepare` is then run (`dir.js`), and Sigrid has none.
- **Result (read from the docs and pacote's source, not run).** npm would install all ~440 packages of Sigrid's lock
  in a temporary clone, including dev packages with install scripts (`esbuild`, `@parcel/watcher`, from [sigrid]
  `package-lock.json`). It would then pack the `files` without `dist/`. `main`, `module`, every JS export and
  `./styles.css` point to `./dist/…` (only `./theme.css`, `./fonts.css` and `./src/*` point to `src/`; [tgz]
  `package.json:9-38`), so `import '@acaprino/sigrid'` and `@acaprino/sigrid/styles.css` would not resolve.
- **Adding a `prepare` to Sigrid does not help Daodan.** It would compile on every install, which is exactly what
  Daodan's rule forbids ([daodan] `AGENTS.md`, "Nothing is compiled on this machine").

### 2.3 `file:../sigrid` (the README's first way)

The README's "Use it" says to clone, `npm ci && npm run build`, and depend on `file:../sigrid` ([tgz]
`README.md:9-20`). That is a local build, so it is excluded.

### 2.4 What the manifest exposes ([tgz] `package.json`)

- **`exports`** (lines 12-38) has ten entries:

  | Entry | Points to |
  |---|---|
  | `.` | `types: ./dist/index.d.ts`, `import: ./dist/index.js` |
  | `./table` | `./dist/table.js` (with `.d.ts`) |
  | `./virtual` | `./dist/virtual.js` (with `.d.ts`) |
  | `./reorder` | `./dist/reorder.js` (with `.d.ts`) |
  | `./rich-text` | `./dist/rich-text.js` (with `.d.ts`) |
  | `./styles.css` | `./dist/styles.css` |
  | `./theme.css` | `./src/styles/theme.css` |
  | `./fonts.css` | `./src/styles/fonts.css` |
  | `./src/*` | `./src/*` |
  | `./package.json` | `./package.json` |

  Only `import` conditions are given, with no `require`, which fits Daodan's ESM Vite build. `main` and `module`
  (lines 9-10) point to `./dist/index.js` too.
- **The four extra entries load only on request.** Each one is a separate file that pulls in a library only when
  the app imports it ([tgz] `README.md` "What it exports"). Daodan pays for TanStack Table, TanStack Virtual, dnd-kit
  or TipTap only if it imports `/table`, `/virtual`, `/reorder` or `/rich-text`.
- **`files`** (lines 39-53): `dist`, `src`, `bin`, `agents`, `docs`, `tools/zero-slop-design`, `AGENTS.md`,
  `DESIGN.md`, `llms.txt`, `LICENSE`, `THIRD_PARTY.md`, `README.md`, `provenance.json`.
- **`peerDependencies`** (lines 73-76): `react` and `react-dom` `^18.0.0 || ^19.0.0`.
- **`sideEffects: ["*.css"]`** (lines 57-59) tells a bundler two things:
  - Every JS file of the package can be dropped when nothing in it is used, so unused parts of `dist/index.js` can
    be tree-shaken.
  - CSS files must be kept, so `import '@acaprino/sigrid/styles.css'` is not dropped even though it binds nothing.
  - Each `dist/*.js` is one large bundled module (`dist/index.js` is 1,578,082 B), so any shaking happens inside it,
    statement by statement. How much Rolldown removes from it for Daodan was not measured: that needs a build.

## 3. What `dist/styles.css` is

- **How it is built.** `scripts/build.mjs` runs the Tailwind CLI on `src/styles/entry.css` and writes
  `dist/styles.css` ([sigrid] `scripts/build.mjs:50`). Then it copies `src/styles/fonts/*` to `dist/fonts/`
  ([sigrid] `scripts/build.mjs:52`).
- **`entry.css`** ([tgz] `src/styles/entry.css:1-22`):
  - It is "Only for dist/styles.css (a page that does not compile Tailwind itself)".
  - It does `@import "tailwindcss"`, `@import "./fonts.css"` and `@import "./theme.css"`.
  - `@source "../"` scans the **whole package root**, minus `internal/motion-impl.tsx`, `showcase`, `docs`,
    `DESIGN.md` and `tools`.
  - A few `@source inline(...)` safelists cover the paper, ink and accent colours, spacing 0–12, a handful of layout
    words, the text sizes, the radii and `shadow-float`.
- **The release file** ([tgz] `dist/styles.css`, 124,557 bytes, header `tailwindcss v4.3.5`):
  - lines 2–3: `@layer properties; @layer theme, base, components, utilities;`
  - lines 4–121: `@layer theme { :root, :host { … } }`, the **light** first-paint tokens, but only those used (see §4)
  - lines 122–269: `@layer base`, Tailwind's preflight
  - lines 270–3302: `@layer utilities`, 695 class rules, 161 of them with a variant
  - lines 3303–3518: 27 `@font-face` rules over 13 files, all `url(./fonts/…woff2)`
  - from line 3519: the plain CSS of `theme.css`, carried over as is:
    - elevations;
    - the **dark** first paint `@media (prefers-color-scheme: dark) { :root, :host { … } }` (line 3542);
    - density tokens, the title bar, the app-shell desktop rules, the tag and mark colours;
    - `@layer base` with `body` (paper, ink, font, `user-select: none`, `cursor: default`) and the scrollbars;
    - the icon stroke, scroll shades, colour transitions under `[data-motion]` and the forced-colours focus.
- **No `@import`, `@source`, `@theme` or `@apply` is left** (grep). The CSS needs no Tailwind step in the app.
- **Fonts.** `dist/fonts/` holds IBM Plex Sans (latin and latin-ext, weights 400/500/600) and Inter (7 subsets),
  13 files, 338,420 bytes, the smallest 10,252 bytes ([tgz] `dist/fonts/`). They are licensed in the header of
  [tgz] `src/styles/fonts.css`.
  - Vite rebases every CSS `url()` and emits the file with a hashed name
    (https://vite.dev/guide/features#import-inlining-and-rebasing, https://vite.dev/guide/assets).
  - Vite inlines only assets under `build.assetsInlineLimit`, default `4096` bytes
    (https://vite.dev/config/build-options). All 13 fonts are larger, so they become files and not `data:` URIs.
    That matters: Daodan's CSP is `default-src 'self'; img-src 'self' data:; …`, so fonts may come only from `'self'`
    ([daodan] `daodan/core/visual.py:527`).
  - The server already maps `.woff2` to `font/woff2` ([daodan] `daodan/core/visual.py:524-526`). It serves any file
    under the assets folder ([daodan] `daodan/core/visual.py:690-697`).
- **Do not import `./theme.css` or `./fonts.css` as well.**
  - `./theme.css` points to `src/styles/theme.css` ([tgz] `package.json:33`), which starts with Tailwind's `@theme`
    block ([sigrid] `src/styles/theme.css:3`). Without Tailwind a browser drops that at-rule, and with it every
    light token.
  - `./fonts.css` would repeat the 27 `@font-face` rules that `styles.css` already contains.
  - The README keeps them for "an app's own Tailwind CSS" ([tgz] `README.md:259-262`).

## 4. Theme before the first paint

- **What `styles.css` paints before any script runs.**
  - In light, the baseline `BASE_THEME` tokens, but **only those Sigrid's own utilities use**. Tailwind: "By default
    only used CSS variables will be generated in the final CSS output" unless `@theme static`
    (https://tailwindcss.com/docs/theme#generating-all-css-variables).
  - Compared with the `@theme` block of [sigrid] `src/styles/theme.css:3-188`, light lines 4–121 of [tgz]
    `dist/styles.css` **lack 51 variables**: `--color-warning`, `--color-warning-soft`, `--color-success-soft`,
    `--color-highlight`, `--color-card`, `--color-card-foreground`, `--color-secondary`,
    `--color-secondary-foreground`, `--color-muted`, `--color-mark-ink-light`, `--color-mark-ink-dark`, the 36
    `--color-sidebar-mark-*` and `--shadow-xs|sm|md|lg`. Tailwind copies shadow values into the utilities, so the
    four shadows are the expected part.
  - The dark block (line 3542) is plain CSS and has them all.
- **Sigrid's tests do not catch this.** `test/first-paint.test.ts` checks `src/styles/theme.css`, not the compiled
  file ([sigrid] `test/first-paint.test.ts:14,40-48`, read at the `v3.3.7` tag). `test/build.test.ts` checks 13 named
  tokens in `dist/styles.css` ([sigrid] `test/build.test.ts:103-114`).
- **`applyTheme` fills the gap.**
  - It writes every colour of the engine as an inline style on the element, then sets `data-theme`, `data-scheme`
    and the shape attributes ([sigrid] `src/themes.ts:89-98`; `themeVariables` is at `:57-60`).
  - The engine's colour set is the full `@theme` set: `first-paint.test.ts` asserts that the `@theme` block equals
    `themeTokens(BASE_THEME, 'light').colors` (`:15,40-43`).
  - So once `applyTheme` has run, all the tokens exist.
- **What Daodan has to do.** Call `applyTheme(document.documentElement, { theme, scheme })` and
  `applyDensity(document.documentElement, 'normal')` before `createRoot(...).render(...)`, as the README shows
  ([tgz] `README.md:27-28`).
  - Today the viewer does the same with Imago's `applyStored` just before `createRoot`
    ([daodan] `viewer/src/main.tsx:435-436`), so the place exists already.
  - `scheme` is `'light' | 'dark'` ([sigrid] `src/themes.ts:18-27`). If Daodan wants to follow the system, it reads
    `matchMedia` itself.
- **A short flash is possible.**
  - The dark first paint depends only on `prefers-color-scheme` ([tgz] `dist/styles.css:3542`). A `data-scheme`
    attribute written in the HTML does not change the `--color-*` variables.
  - So on a dark system with a stored light choice, the empty page paints dark until the module script runs
    `applyTheme`.
  - Daodan's CSP has no `script-src` beyond `default-src 'self'` ([daodan] `daodan/core/visual.py:527`), so an inline
    script cannot run early. A small classic script file served from `'self'` could. **Not tried.**

## 5. The lazy Motion chunk

- **Where the import is.** The compiled loader is in [tgz] `dist/chunks/chunk-4VCWNLH2.js:22`:
  `loading ?? (loading = import("./motion-impl-EIMEJ4VU.js").then(...))`. That is a literal **relative** specifier.
  The source is [sigrid] `src/internal/motion.ts`, and the split is made by `splitting: true` in
  [sigrid] `scripts/build.mjs:37-41`.
- **No `exports` entry is needed.** A relative specifier refers "to a path relative to the location of the importing
  file" (https://nodejs.org/api/esm.html, *Terminology*). The `exports` field limits only what importers reach by
  package name ("all subpaths of the package are encapsulated", https://nodejs.org/api/packages.html, *Main entry
  point export*).
- **Vite splits it by itself.** "Vite 8 uses Rolldown and Oxc based tools instead of esbuild and Rollup"
  (https://vite.dev/guide/migration), and in Rolldown "Dynamic chunks are generated due to dynamic imports"
  (https://rolldown.rs/in-depth/code-splitting). So the build emits the Motion code as its own chunk with no config.
  It is fetched only when the app turns animations on (`MotionProvider`/`useMotion` → `loadMotion`,
  [tgz] `dist/chunks/chunk-4VCWNLH2.js:6-33`).
- **It still ends up in the commit.** The chunk is emitted whether or not the app ever loads it, so it lands in the
  committed `daodan/assets/viewer`. It is 388,388 B before Vite minifies it ([tgz] `dist/chunks/`); the source puts
  it at about 157 kB minified ([sigrid] `src/internal/motion-impl.tsx:27-28`).
- **Dev server: not covered.** In dev, dependencies are pre-bundled with Rolldown
  (https://vite.dev/guide/dep-pre-bundling), and that page says nothing about dynamic imports inside a dependency.
  Daodan's CI runs no dev server ([daodan] `.github/workflows/viewer.yml:38-60`). **Awaits a real run.**
- **The rest of `dist` is self-contained.** Across `index.js`, the four entries and every chunk, the only bare
  imports are `react`, `react-dom` and `react/jsx-runtime` (grep of `from "…"` in [tgz] `dist/**/*.js`), as
  `external` sets in [sigrid] `scripts/build.mjs:45`. The app needs no JSX or TS transform for Sigrid itself.

## 6. `sigrid-check`

- **What it is.** `"bin": { "sigrid-check": "./bin/sigrid-check.mjs" }` ([tgz] `package.json:54-56`). The released
  script ([tgz] `bin/sigrid-check.mjs`) works like this:
  - **Folder** (lines 25 and 31-32): it checks the first non-flag argument, or `./src` by default. Other folder
    arguments are ignored without a message.
  - **Extensions** (line 39): `.ts .tsx .js .jsx .css`, so **not `.html`**. It writes a temporary config with those
    extensions and the rules on line 27.
  - **A config file replaces Sigrid's rules** (lines 29-31). When no folder is named and `./sigrid-check.config.json`
    exists, that file is passed to the tool **as it is**, not laid over Sigrid's rules. The working tree after 3.3.7
    merges the two instead ([sigrid] `bin/sigrid-check.mjs`); that is a newer behaviour.
  - **What it runs** (line 41): `node <pkg>/tools/zero-slop-design/zsd.mjs check-code <pkg>/DESIGN.md --config …
    --strict`.
  - **What it finds** (lines 2-5): colours written by hand, palette classes, sizes off the scale, fonts, gradients,
    blur and emoji. It "does not look at the layout, the contrast as drawn or the states". The README says it "reads
    files and builds nothing" ([tgz] `README.md:337-340`). The newer working tree adds that it sees no named class off
    the scale and no inline style ([sigrid] `README.md:351`, `bin/sigrid-check.mjs:6-7`).
  - **Exit codes** (line 11): 0 clean, 1 findings, 2 folder missing.
- **It runs from the installed package.**
  - Everything it needs is in `files` and in the tarball: `bin`, `tools/zero-slop-design` and `DESIGN.md` ([tgz]
    `package.json:39-53`, `tar -tzf`).
  - `zsd.mjs` is one bundled file of 994,159 bytes that imports only `node:` modules (grep of its imports).
  - It skips `node_modules`, `dist` and `build` by default (`DEFAULT_IGNORE`, [tgz]
    `tools/zero-slop-design/zsd.mjs:29721`).
  - npm links a dependency's `bin` so that `npm exec` and npm scripts find it
    (https://docs.npmjs.com/cli/v11/configuring-npm/package-json, *bin*).
- **For Daodan.** The sources are in `src`, `app` and `index.html` ([daodan] `viewer/package.json:23-30`). So
  `viewer.yml` needs `npx --no sigrid-check` and `npx --no sigrid-check app` in place of `npx imago-check`
  ([daodan] `.github/workflows/viewer.yml:41`). `index.html` is not checked unless a full config file adds `.html`.
  **It has not run on Daodan yet: awaits CI.**

## 7. Lockfile and what gets installed

- **Many packages for no runtime use.** Sigrid declares 18 `dependencies` (Ark UI, Base UI, dnd-kit, Fluent icons,
  TanStack, TipTap, Motion, lucide-react, …; [tgz] `package.json:95-114`), and npm installs them all with their
  trees: 174 non-dev packages in Sigrid's own lock. Yet `dist` never imports them, because it bundles them (§5). They
  serve only the `./src/*` export and an app that compiles Tailwind over Sigrid's `src`.
  - Daodan's lock and `npm ci` time grow by that much. Ethel's `ethel-ui` logged `added 226 packages … in 2m`.
  - None of these packages has an install script (§2.1).
- **Peers are satisfied.** `react` and `react-dom` `^18.0.0 || ^19.0.0` ([tgz] `package.json:73-76`) accept Daodan's
  `19.3.1` ([daodan] `viewer/package.json:14-18`). Sigrid's `lucide-react ^1.70.0` accepts Daodan's pinned `1.70.0`,
  so npm should keep one copy in `node_modules`.
- **Icons are drawn twice in the bundle.** `dist` carries its own bundled lucide-react ([tgz]
  `dist/chunks/chunk-DSILPJMQ.js`, 99 `// node_modules/lucide-react` module comments), so Daodan's own lucide icons
  and Sigrid's are separate code.
- **Sigrid's CSS reaches Daodan's icons.** The rule `svg.lucide[stroke-width="2"]` (stroke 1.75, round caps;
  [sigrid] `src/styles/theme.css` icons rule, [tgz] `dist/styles.css:4024`) also applies to Daodan's own lucide
  icons.

## 8. What breaks if Daodan uses only Sigrid's components and tokens (no classes of its own)

1. **Only the classes Sigrid uses exist.**
   - Daodan does not run Tailwind, so it gets only the 695 rules in `styles.css`: whatever Sigrid's own package files
     happen to mention, plus the safelists (§3).
   - Examples present: `flex`, `grid`, `grid-cols-2/3`, `gap-*`, `p-*`, `w-64`, `w-80`, `h-96`, `h-full`, `inset-0`,
     `overflow-auto`, `z-10`, `z-50`, `sr-only`, `truncate`, and all of Sigrid's `AGENTS.md` token classes
     (`bg-paper`, `bg-raised`, `text-ink*`, `border-line`, `bg-selected`, `bg-primary`, `rounded-sm|md|lg`,
     `shadow-xs|sm|md|lg|float`, `h-(--control-md)`, `min-h-(--row-height)`, `px-(--pad-md)`,
     `pointer-coarse:min-h-11`; [tgz] `AGENTS.md:32-34,57`).
   - Examples **absent**: `grid-cols-4`, `max-w-md`, `max-w-lg`, `w-72`, `h-screen`, `cursor-pointer`, `col-span-2`,
     `aspect-video`.
   - An absent class does nothing and nothing reports it. The set follows Sigrid's sources, not a contract: `.bg-red-500`
     is present only because a comment in `bin/sigrid-check.mjs` names it ([tgz] `dist/styles.css:1476`,
     `bin/sigrid-check.mjs:4`; Tailwind scans the package root, [tgz] `src/styles/entry.css:5`). So a Sigrid release
     can drop a class Daodan uses without warning.
   - A guard test is possible: compare the classes Daodan writes with `dist/styles.css`. Under Daodan's rule that
     source is read from the syntax tree (tree-sitter) and not with regular expressions ([daodan] `AGENTS.md`,
     *Principi di lavoro*), it would likely need a parser rather than a regex. That is a reading of the rule; the
     owner decides.
2. **Status tokens without classes.**
   - The README promises `success` and `warning` "each with a `-soft` fill" and `highlight` ([tgz] `README.md:258`).
     `styles.css` has `.text-success` but no `text-warning`, `bg-warning-soft`, `bg-success-soft`, `bg-highlight`,
     `bg-card`, `bg-muted` or `bg-secondary` (grep).
   - Their light values exist only after `applyTheme` (§4), so they are usable only through `var(--color-…)` inside a
     component or an inline style.
3. **No graph.**
   - Sigrid exports nothing for a graph or diagram: no `graph`, `diagram` or `canvas` in [tgz] `src/index.ts`, and
     the README lists no such part ([tgz] README "What it exports").
   - Both of Daodan's pages draw Imago's `graphView` ([daodan] `viewer/src/main.tsx:3`, `viewer/app/app.js:3`).
   - Without classes of its own, the graph can be styled only with SVG attributes or inline styles on tokens, and
     `sigrid-check` does not read inline styles ([sigrid] `README.md:351`).
4. **The `app` page is not React.**
   - `viewer/app/app.js` builds its screen from Imago's HTML-string helpers (`buttonHtml`, `shellFrameHtml`,
     `fileTree`, …; [daodan] `viewer/app/app.js:1-3`). Sigrid ships only React components ([tgz] README "What it
     exports").
   - That page must become React (Vite supports `.tsx` "out of the box", https://vite.dev/guide/features#jsx).
5. **Imago and Sigrid on one page: the guard forbids it today, and the cascade would favour Imago.**
   - `imagoStyles` rejects every stylesheet outside Imago's `css/` folder ([daodan] `viewer/vite.config.ts:6-20`).
     For Sigrid alone it must change to the folder of `import.meta.resolve('@acaprino/sigrid/styles.css')`, which is
     `dist/`. To keep Imago's `graphView` beside Sigrid, it would have to allow both.
   - **Cascade.** Imago `v0.4.1`'s CSS declares no `@layer` (0 matches in each `css/*.css` at the tag:
     `git show v0.4.1:css/…`). Sigrid's preflight, base and utilities are inside layers ([tgz]
     `dist/styles.css:2-3,122,270`). "Styles that are not defined in a layer always override styles declared in named
     and anonymous layers" (https://developer.mozilla.org/en-US/docs/Web/CSS/@layer).
   - **What that means.** Inside `.im-shell`, Imago's `:where(.im-shell) button { margin: 0; padding: 0; border: 0;
     background: none; … }` (Imago `v0.4.1` `css/base.css:34`) would override the padding, border and background
     that Sigrid's utility classes give a `Button`, whatever the specificity. Outside Imago's scoped selectors,
     Sigrid's `body` rule (`user-select: none`, `cursor: default`) and preflight would still apply page-wide.
     Sigrid's few unlayered rules (title bar, app shell, `svg.lucide`, button radius; [tgz]
     `dist/styles.css:3716-4108`) compete with Imago's on specificity and order.
   - **Not checked in a browser.** Keeping `graphView` is therefore possible only if its host sits outside Sigrid's
     components and Sigrid's controls sit outside `.im-shell`. That arrangement has not been tried.
   - The `data-im-*` attributes and the `im-root` and `im-shell` classes in the two `index.html` files become inert
     ([daodan] `viewer/index.html:2,11`, `viewer/app/index.html:2,11`).
6. **`LICENSES.txt` would lose the bundled notices.**
   - `licenseNotices` names a package from each bundled module's `node_modules/<name>` path ([daodan]
     `viewer/vite.config.ts:23-50`). Everything Sigrid bundles sits under `node_modules/@acaprino/sigrid/dist`.
   - That bundled code is Base UI, Ark UI, zag-js, Floating UI, Motion and framer-motion, TanStack, TipTap and
     ProseMirror, Fluent icons and Griffel, lucide-react, material-color-utilities, tailwind-merge and more (the
     `// node_modules/…` comments in [tgz] `dist/**/*.js`).
   - So the page's `LICENSES.txt` would list only Sigrid's own MIT `LICENSE`. Sigrid's `THIRD_PARTY.md` covers these
     libraries ([tgz] `THIRD_PARTY.md`), but the plugin does not read it. The plugin must change.
   - **Fonts.** The committed build would also redistribute the 13 font files. The plugin walks only JS modules, so
     no font licence reaches `LICENSES.txt`. The package ships no licence text for the fonts either:
     - `fonts.css` only names IBM Plex Sans as "SIL OFL 1.1, © IBM Corp." in a comment and gives no licence for
       Inter ([tgz] `src/styles/fonts.css:1-4`);
     - `THIRD_PARTY.md`, `LICENSE` and `README.md` say nothing about Plex, Inter or the OFL (grep);
     - `dist/fonts/` holds only `.woff2` files.
     Daodan would need to add the OFL notices itself.
7. **Node tests.**
   - `npm test` is `node --test "test/*.test.ts"` ([daodan] `viewer/package.json:7`), and `page.test.ts` imports
     `src/page.ts`.
   - If `page.ts` imports `@acaprino/sigrid`, Node loads the 1.58 MB browser bundle ([tgz] `dist/index.js`) with no
     DOM, and a `.css` import must stay out of every module that the Node tests load. **Neither was verified.**

## 9. Open risks

- **Nobody uses `styles.css` alone yet.** No sibling app imports `@acaprino/sigrid/styles.css`: none was found in
  `ethel`, `qamille-mail`, `shinatama` or `sigrid` with `grep`. Ethel compiles Tailwind over `theme.css`
  (`D:\Projects\ethel\.github\workflows\shell.yml:10,16`). Daodan would be the first.
- **The light-token gap (§4)** is a defect of Sigrid's build. It is harmless only while every page calls `applyTheme`
  before it draws. Fixing it in Sigrid (`@theme static`, or a test on `dist/styles.css`) is Sigrid's work.
- **Release pace.** Five releases came out on 2026-11-23 alone. Pin the exact URL. Each upgrade means a new URL, a
  new lock, rebuilt committed assets, and a check that the classes Daodan uses still exist (§8.1).
- **The committed build grows.** The `git diff --exit-code` step on `daodan/assets` ([daodan]
  `.github/workflows/viewer.yml:48`) means the new hashed fonts, about 338 KB, and the Motion and Sigrid chunks must
  be committed from the `built-assets` artifact. The server sends `Cache-Control: no-store` ([daodan]
  `daodan/core/visual.py:758`), so the fonts are fetched again on every load.
- **Waits for a CI run:**
  - Vite emitting the fonts and the Motion chunk;
  - dev pre-bundling;
  - `sigrid-check` running from `node_modules/.bin` on Daodan's folders;
  - the sha512 written by `npm install --package-lock-only --ignore-scripts` being the one computed here.
