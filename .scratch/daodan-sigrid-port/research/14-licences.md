# 14. Licence notices when Daodan's viewer uses Sigrid

## Short answer

Sigrid's build bundles every dependency except React into its own `dist/*.js` (`scripts/build.mjs:40,45`). In Daodan's
bundle that code has module ids under `node_modules/@acaprino/sigrid/dist/…`, so the `licenseNotices` plugin finds one
package and writes one notice: `@acaprino/sigrid 3.3.9 (MIT)` with Sigrid's own MIT text ("Copyright (c) 2026 Alfio
Caprino"). These notices would be lost:

- **106 bundled npm packages**: 93 MIT, 9 ISC, 1 BSD-3-Clause, 3 Apache-2.0. With the main entry alone that means
  Base UI, Ark UI and 26 `@zag-js/*` packages, Floating UI, `@internationalized/date`, Material color utilities, `cva`,
  `clsx`, `tailwind-merge`, Fluent icons with Griffel, lucide and Motion. The `./graph` entry adds React Flow, dagre,
  zustand, classcat and the d3 packages; d3 is listed today only because Imago imports it as an external dependency.
  `@dagrejs/graphlib` is lost as well: it appears to be pre-bundled inside dagre, so it is not counted among the 106.
- **Code and drawings copied into Sigrid**: SmoothUI (MIT), the `use-sync-external-store` selector (MIT, Meta), and the
  Phosphor, Solar (CC BY 4.0), Fluent Emoji and Twemoji (CC BY 4.0) drawings.
- **The fonts**: IBM Plex Sans and Inter, both OFL 1.1. No package anywhere carries the OFL text.

Two notices would also be wrong. Sigrid's MIT text would cover code that belongs to others. And even if the plugin found
`@fluentui/react-icons`, it would write only "MIT", because that package ships no licence file.

Sigrid's `esbuild` legal-comment blocks do not help: Vite strips legal comments when it minifies, and they name only 4
packages anyway.

**Smallest fix: one change in Sigrid and none in Daodan.** Sigrid's release writes the full notices into the `LICENSE`
of the package: its own MIT text first, then a generated section for everything it bundles and ships. This is what
Vite's own `LICENSE.md` does. That one file is the only one Daodan's plugin reads (`vite.config.ts:43`), and the only one
Vite's built-in `build.license` reads too. The generated section holds:

- the packages listed in esbuild's `metafile` inputs;
- the full MIT text with Microsoft's copyright for `@fluentui/react-icons`;
- the copied-code and drawing notices of `THIRD_PARTY.md`;
- the OFL 1.1 text with both font copyrights;
- Tailwind's MIT notice, because `dist/styles.css` contains Tailwind's output.

The alternative is to generate `dist/THIRD-PARTY-NOTICES.txt` and add two lines to Daodan's plugin to append it.

Package files: `LICENSE`, `THIRD_PARTY.md` and `provenance.json` are all in `files` (`v3.3.9:package.json:54,55,57`) and
at the root of the 3.3.9 tarball. `provenance.json` exists only during a release: `scripts/release.mjs` writes it before
packing and removes it afterwards (`:47,69`).

Research only. Nothing was built, installed or edited outside this file. The sources are listed under "Sources and their
state" at the end. Sigrid's repository moved twice while this was being written, so every Sigrid citation below is
pinned to the tag `v3.3.9` (`git show v3.3.9:<path>`) or to the released tarball `acaprino-sigrid-3.3.9.tgz`.

## 1. How Daodan's plugin decides what to list

`D:\Projects\daodan\viewer\vite.config.ts` (Daodan `e397df2f7`):

- `:23-50` `licenseNotices(viewer)` runs in `generateBundle`.
- `:28` adds `node_modules/elkjs` only for the viewer page (`if (viewer)`), because the ELK worker has its own build.
  `app/LICENSES.txt` therefore has no elkjs.
- `:29-39` loops over every chunk and every `chunk.modules` id. It keeps only paths containing `/node_modules/`. It takes
  the first segment after the **last** `/node_modules/`, or two segments for a scoped name (`:33-36`). It adds that
  package's directory if it has a `package.json` (`:37-38`).
- `:43` licence text: the **first** entry of `readdirSync(directory)` matching `/^licen[cs]e/i`. That is one file, from
  the package root only. `THIRD_PARTY.md`, `NOTICE`, `COPYING` and files under `dist/` are never read.
- `:44` with no such file, the "text" is the `license` field of `package.json` (for example the bare string `MIT`).
- `:45` the header is `${pkg.name} ${pkg.version} (${pkg.license})`.
- `:47` writes `LICENSES.txt` next to each page.
- `:6-20` (not about licences, but it blocks the port): `imagoStyles()` errors on any `.css` outside Imago's `css/`.
  Sigrid's `styles.css` and `graph.css`, and the fonts they reference, cannot enter the build until it changes.

Vite's built-in `build.license` uses the same rule. It finds the nearest `package.json` for each `moduleId` under
`node_modules` and reads the first file matching `/^license/i`, `/^licence/i` or `/^copying/i`
(`viewer\node_modules\vite\dist\node\chunks\node.js:34220-34253`, Vite 8.3.6). So it has the same blind spot.

## 2. Sigrid bundles its dependencies into `dist`

### The build (`v3.3.9:scripts/build.mjs`)

- `:35` six entries: `index`, `table`, `virtual`, `reorder`, `rich-text`, `graph`.
- `:38` `splitting: true`; `:40` `bundle: true`.
- `:45` `external: ['react', 'react-dom', 'react/jsx-runtime', 'react-dom/client']`. Nothing else is external, and there
  is no `packages: 'external'`.
- `:12-15` explains why it bundles: Base UI's CommonJS `use-sync-external-store` would otherwise become
  `__require("react")`.
- `:50` `dist/graph.css` is a second esbuild bundle. It inlines `@xyflow/react/dist/base.css`, and the released file
  begins `/* node_modules/@xyflow/react/dist/base.css */`.
- `:53` `dist/styles.css` comes from the Tailwind CLI over `src/styles/entry.css`. That file does
  `@import "tailwindcss"` and `@import "./fonts.css"` (`v3.3.9:src/styles/entry.css:2-3`).
- `:55` copies `src/styles/fonts/*` to `dist/fonts/`.

Sigrid's tests make bundling a contract. `v3.3.9:test/build.test.ts:218-223` expects `table.js` to contain
`node_modules/@tanstack/…`, and in the same way `virtual.js` (TanStack Virtual), `reorder.js` (`@dnd-kit/`),
`rich-text.js` (`@tiptap/`) and `graph.js` (`@xyflow/` and `@dagrejs/`). Making the dependencies external would break
this contract and the reason given at `build.mjs:12-15`, so it is not the small fix.

`v3.3.9:package.json`:

- `:100-121` the 20 libraries are `dependencies`. npm therefore installs them in the app's `node_modules` as well, but
  the app's bundle never loads them from there.
- `:78` `peerDependencies` are only `react` and `react-dom`.
- `:82` `devDependencies` include `tailwindcss` and `esbuild`.

### What the released `dist` contains (`acaprino-sigrid-3.3.9.tgz`, from the v3.3.9 GitHub release)

The SHA-256 is `60bb8d7c…a0e6`, matching the release's `manifest.json`. `provenance.json` gives the source commit
`7b3fea0`.

- **External imports**: across all `dist/*.js` and `dist/chunks/*.js`, the only bare specifiers are `react` (474),
  `react/jsx-runtime` (255) and `react-dom` (16). So React, ReactDOM and `scheduler` are still resolved from Daodan's
  `node_modules`, and stay correctly listed.
- **Bundled packages**: esbuild writes a `// node_modules/<pkg>/…` comment before each bundled module. Those comments
  name **106 distinct packages**:

| Entry | Packages bundled under `@acaprino/sigrid/dist/…` |
|---|---|
| `index.js`, static (43) | `@ark-ui/react`, `@base-ui/react`, `@base-ui/utils`, `@emotion/hash`, `@floating-ui/{core,dom,react-dom,utils}`, `@fluentui/react-icons`, `@griffel/{core,react}`, `@internationalized/date`, `@material/material-color-utilities`, 26 `@zag-js/*` (anatomy, auto-resize, avatar, collection, combobox, core, date-picker, date-utils, dismissable, dom-query, file-upload, file-utils, focus-visible, i18n-utils, interact-outside, live-region, popper, presence, react, slider, switch, tabs, tags-input, toast, types, utils), `class-variance-authority`, `clsx`, `lucide-react`, `tailwind-merge` |
| `index.js`, dynamic chunk `motion-impl` | `motion`, `framer-motion`, `motion-dom`, `motion-utils` |
| `table.js` (beyond index) | `@tanstack/{react-table,table-core,react-store,store,react-virtual,virtual-core}` |
| `virtual.js` | `@tanstack/{react-virtual,virtual-core}` |
| `reorder.js` | `@dnd-kit/{core,sortable,utilities,accessibility}` |
| `rich-text.js` | 19 `@tiptap/*`, 10 `prosemirror-*`, `orderedmap`, `rope-sequence`, `w3c-keyname`, `linkifyjs`, `fast-equals` |
| `graph.js` | `@xyflow/{react,system}`, `@dagrejs/dagre`, `zustand`, `classcat`, `react-compiler-runtime`, `d3-{color,dispatch,drag,ease,interpolate,selection,timer,transition,zoom}` |

The d3 packages come in through React Flow: in `v3.3.9:package-lock.json:3829-3842`, `@xyflow/system` depends on
`d3-drag`, `d3-interpolate`, `d3-selection` and `d3-zoom`. Fluent icons come with Griffel
(`v3.3.9:package-lock.json:1133-1139`: `@griffel/react`, `tslib`). Base UI comes with Floating UI and
`use-sync-external-store` (`:226-235`).

**Licences of the 106 packages.** Each `package.json` was read where the package is installed:
`D:\Projects\sigrid\node_modules` for 92 of them, and `D:\Projects\daodan\viewer\node_modules` (other versions) for the
graph packages.

- 93 MIT, 9 ISC (lucide-react and 8 d3 packages), 1 BSD-3-Clause (`d3-ease`, which also carries "Copyright 2001 Robert
  Penner"), 3 Apache-2.0 (`@internationalized/date`, `@material/material-color-utilities`,
  `class-variance-authority`).
- None of the three Apache-2.0 packages has a `NOTICE` file.
- Every installed package has a root `LICENSE*` file except **`@fluentui/react-icons` 2.0.345**. Its folder holds only
  `README.md`, `docs`, `lib`, `lib-cjs` and `package.json`.
- `@dagrejs/dagre` and `react-compiler-runtime` are not installed on this machine, so their licence files were not
  checked. Their licences come from Sigrid's `THIRD_PARTY.md:263` (MIT) and from the legal comment in `dist/graph.js`
  (MIT, Meta).

### esbuild's legal comments do not survive Daodan's build

esbuild bundles with legal comments at the end of the file by default, and the released dist has three such blocks:

- `dist/index.js:42316`: `@material/material-color-utilities` (Apache-2.0 headers, Google LLC);
- `dist/chunks/chunk-PYZAHH3Y.js:1834`: `@license lucide-react v1.70.0 - ISC`, which points to "the LICENSE file in the
  root directory" and carries no licence text;
- `dist/graph.js:11208`: `react-compiler-runtime` (MIT, Meta, pointing to a LICENSE file) and `@dagrejs/dagre`
  ("please see dagre.esm.js.LEGAL.txt", a file that is not shipped).

Base UI, Ark, Zag, Motion, Floating UI, TipTap and most of the others have no legal comment at all. Vite 8 also removes
legal comments when it minifies: `comments: { …, legal: !options.minify }` (`vite/dist/node/chunks/node.js:34702-34707`).
The Daodan build shows the effect: `daodan/assets/viewer/assets/index-CHHURlWR.js` contains no `@license`, although React
and lucide ship `@license` headers.

## 3. Notices that would be lost or wrong, and where each text lives

The "Today" column is the current Imago-based `daodan/assets/viewer/LICENSES.txt`.

| Notice | Today | With Sigrid, unchanged plugin | Where the text is |
|---|---|---|---|
| `@acaprino/sigrid` (MIT, © 2026 Alfio Caprino) | n/a | listed (`v3.3.9:LICENSE`) | package root `LICENSE` |
| 106 bundled npm packages (§2) | n/a | **lost** | each package's root `LICENSE*` in `node_modules` (installed, because they are `dependencies`), but no module id points there |
| `@fluentui/react-icons` MIT | n/a | **lost**; would be **wrong** ("MIT" only) even if listed | no file in the package. `THIRD_PARTY.md:223-225` gives "MIT, Copyright (c) 2020 Microsoft Corporation" (fluentui-system-icons) |
| d3-* (8 ISC + `d3-ease` BSD-3-Clause) | listed, via Imago (`imago/lib/graph.js:1-2` imports `d3-selection`/`d3-zoom` as externals) | **lost** if the page uses Sigrid's `./graph` (inside `dist/graph.js`); absent and correct if it does not | `node_modules/d3-*/LICENSE` |
| `lucide-react` ISC | listed (Daodan imports it: `viewer/src/icons.ts:3`, `package.json:15`) | still listed while Daodan imports it directly. In 3.3.9 the copy bundled in Sigrid is also 1.70.0 (`chunks/chunk-PYZAHH3Y.js:1834`). Sigrid's range is `^1.70.0` (`package.json:118`), so the two versions could drift apart later. Dropping the direct import loses the notice | `node_modules/lucide-react/LICENSE` |
| `react`, `react-dom`, `scheduler` MIT | listed | listed (external, `build.mjs:45`) | their `LICENSE` |
| `elkjs` EPL-2.0 OR GPL-3.0 | listed on the viewer page (`vite.config.ts:28`) | listed | `node_modules/elkjs/LICENSE.md` |
| `@dagrejs/graphlib` (MIT, a dependency of dagre 3.1.3: `v3.3.9:package-lock.json`, `@dagrejs/dagre` → `"@dagrejs/graphlib": "4.0.6"`) | n/a | **lost**. It is not among the 106: no `// node_modules/@dagrejs/graphlib` comment. It looks pre-bundled inside `dagre.esm.js` (`dist/graph.js:2301` `{ graphlib: ie, … }`, and dagre's "see dagre.esm.js.LEGAL.txt"). Not verified against dagre's package | its own `LICENSE` in `node_modules` (not installed here) |
| SmoothUI (MIT, © 2024 Eduardo Calvo), code copied and adapted | n/a | **lost** | only `THIRD_PARTY.md:277-352` (full text at `:328-352`), which the plugin does not read |
| Park UI (MIT, © 2025 cschroeter), recipe values only | n/a | lost (arguably not required: "nothing of Park's code is copied", `:82-83`) | `THIRD_PARTY.md:138-162` |
| Fluent 2 tokens (MIT, Microsoft), values only | n/a | lost (values, not code: `:173-175`) | `THIRD_PARTY.md:190-215` |
| `use-sync-external-store` selector, rewritten in Sigrid (MIT, © Meta) | n/a | **lost** | only a code comment, `v3.3.9:scripts/shims/use-sync-external-store-with-selector.js:5`. `scripts/` is not in `files` |
| Phosphor duotone (MIT), Fluent Emoji (MIT), Solar (CC BY 4.0, "Solar Icons by 480 Design"), Twemoji (CC BY 4.0, "Twemoji by Twitter, Inc and other contributors") drawings | n/a | **lost**. CC BY requires the attribution | `THIRD_PARTY.md:227-238`; drawings in `src/icon-packs.generated.ts`, all four maps imported by `src/icons.tsx:150` for `Icon` (`:549`) |
| Tailwind CSS (MIT), its output inside `dist/styles.css` | n/a | **lost**: the CSS sits under Sigrid's path, and `tailwindcss` is a devDependency of Sigrid, not installed in Daodan | `dist/styles.css:1` has only `/*! tailwindcss v4.3.5 \| MIT License \| https://tailwindcss.com */`. Whether Vite's CSS minifier keeps that banner was not checked, and the banner is not a licence text in any case |
| React Flow `base.css` inside `dist/graph.css` (MIT) | n/a | **lost** (covered by the `@xyflow/react` entry once that is listed) | `@xyflow/react`'s `LICENSE` |
| IBM Plex Sans, OFL 1.1 | n/a (Imago ships no font) | **lost** | **nowhere in the package**, see §4 |
| Inter, OFL 1.1 | n/a | **lost** | **nowhere in the package**, see §4 |

`THIRD_PARTY.md` ships in the package (`v3.3.9:package.json:55`; it is in the tarball, and `provenance.json` lists it
with `LICENSE`). It is still not a notices file:

- It holds full licence texts only for Park UI, Fluent UI and SmoothUI.
- It names Ark, Base UI, `@internationalized/date`, TanStack, dnd-kit, TipTap, ProseMirror, React Flow and dagre with
  their licences, but without their texts.
- It does not mention Motion, Griffel, Floating UI, Material color utilities, `cva`, `clsx`, `tailwind-merge`, Tailwind,
  the selector shim or the fonts. Zag.js appears only as "on the Zag.js state machines" (`:25`).

## 4. Fonts

- Shipped: `dist/fonts/` and `src/styles/fonts/` (both in the tarball) hold 6 IBM Plex Sans files (latin and latin-ext,
  weights 400, 500 and 600) and 7 Inter files (`inter-0` to `inter-6`, one per unicode range). `dist/styles.css` points
  to them with `url(./fonts/…)`: 27 `src` lines, `:3420-3628`. Daodan's Vite would emit them as assets of the page.
- `v3.3.9:src/styles/fonts.css:1-4` names IBM Plex Sans as "SIL OFL 1.1, © IBM Corp.", from `@fontsource/ibm-plex-sans`
  5.2. It gives no licence and no source for Inter.
- Inter's licence: Inter's own `LICENSE.txt` (https://raw.githubusercontent.com/rsms/inter/master/LICENSE.txt, fetched
  2026-11-23) says "Copyright (c) 2016 The Inter Project Authors (https://github.com/rsms/inter)" and "SIL Open Font
  License, Version 1.1". That agrees with the licence URL embedded in the files.
- The metadata inside the files was read from the WOFF2 `name` table, without building anything:

| Font | nameID 0 (copyright) | nameID 14 (licence URL) | nameID 13 (licence text) | WOFF2 metadata block |
|---|---|---|---|---|
| IBM Plex Sans | "Copyright 2019 IBM Corp. All rights reserved." | `http://scripts.sil.org/OFL` | absent | none |
| Inter (v4.001) | "Copyright 2016 The Inter Project Authors (https://github.com/rsms/inter)" | `https://openfontlicense.org` | absent | none |

- No OFL text anywhere in the package. The tarball's only licence files are `LICENSE`, `THIRD_PARTY.md` and the
  zero-slop-design tool's `LICENSE` and `THIRD_PARTY_NOTICES.md`. Sigrid copied the font files from
  `@fontsource/ibm-plex-sans` but not that package's `LICENSE`, which carries the OFL text. A local copy exists in
  `D:\Projects\ethel\client\node_modules\@fontsource\ibm-plex-sans\LICENSE` (5.3.0, `"license": "OFL-1.1"`).
- OFL 1.1 condition 2, quoted from that local copy (`:56-61`): the fonts may be bundled with software "provided that
  each copy contains the above copyright notice and this license", as text files, headers or "machine-readable metadata
  fields … as long as those fields can be easily viewed by the user". The fonts carry the copyright notice and a URL,
  not the licence itself. Whether a URL in nameID 14 meets that condition is a legal question this research does not
  settle. Shipping the OFL text with both copyright lines removes the doubt.

## 5. What the Imago-based build lists today, for comparison

`D:\Projects\daodan\daodan\assets\viewer\LICENSES.txt` (built 2026-11-22 23:00) has 15 notices:

- `@acaprino/imago 0.4.1 (Apache-2.0)` with the full Apache text (`:1-206`);
- d3-color, d3-dispatch, d3-drag, d3-ease (BSD-3-Clause, with Robert Penner's copyright, `:261-293`), d3-interpolate,
  d3-selection, d3-timer, d3-transition, d3-zoom (`:207-383`);
- elkjs (`:384`), lucide-react (`:652`), react (`:700`), react-dom (`:726`), scheduler (`:752`).

`daodan/assets/app/LICENSES.txt` has Imago and the 9 d3 packages only.

Imago is Apache-2.0 (`imago/LICENSE:1-3`, `imago/package.json:5`) and has no `NOTICE` file. Its JavaScript is plain
`tsc` output (`package.json:39`, `tsconfig.package.json`), not a bundle, so it imports `d3-selection` and `d3-zoom`
(`package.json:76-79`; `lib/graph.js:1-2`). That is why every d3 package resolves to its own `node_modules` folder and is
listed. Imago ships no fonts: no `@font-face` in `css/`.

## 6. Ways to keep them all, tested against the plugin's rule

The rule (`vite.config.ts:37,43`): one file per package directory, at the package root, the first match of
`/^licen[cs]e/i`.

1. **Recommended: the full notices in Sigrid's packaged `LICENSE`. No change in Daodan.**
   - Sigrid's own MIT text comes first, then a generated "Licenses of bundled dependencies" section. Vite's own
     `node_modules/vite/LICENSE.md` follows the same layout ("Vite core license" at `:1`, "Licenses of bundled
     dependencies" at `:26`).
   - Daodan's plugin and Vite's `build.license` both pick that file as it is.
   - Generating it:
     - Set `metafile: true` on the two esbuild calls (`build.mjs:31-47,50`). Map each `inputs` key under
       `node_modules/` to its package directory with the plugin's own rule, and append `name version (license)` plus
       the root licence file of each.
     - The metafile does not list code that a dependency had already bundled into its own files.
       `@dagrejs/graphlib` inside `dagre.esm.js` is one such case. Add those by hand, or walk the `dependencies` of each
       listed package.
     - Write the full MIT text for `@fluentui/react-icons`, with "Copyright (c) 2020 Microsoft Corporation".
     - Add a fixed section: SmoothUI, Park UI and Fluent tokens (already in `THIRD_PARTY.md`), the Meta MIT text for the
       selector shim, the four drawing packs with their attributions, and Tailwind's MIT text.
     - Add the OFL 1.1 text with the IBM and Inter copyright lines. An `OFL.txt` placed in `src/styles/fonts/` would also
       reach `dist/fonts/` through the existing copy loop (`build.mjs:55`).
   - Where to write it: the root `LICENSE` is a tracked file. To keep `npm run build` from rewriting it, write the
     combined file in `scripts/release.mjs` before `npm pack` and restore it afterwards. `release.mjs` already does this
     with `provenance.json` (`:36,47,69`), and the provenance hashes are computed after that point (`:45-46`).
   - The list covers all six entries, so a page that uses only the main entry also lists TipTap and React Flow. Listing
     more than a page uses is harmless.
2. **Alternative: `dist/THIRD-PARTY-NOTICES.txt` plus two lines in Daodan.**
   - Sigrid's build writes the same content into `dist/`, which already ships (`files: ["dist", …]`) and is covered by
     `provenance.json`.
   - In `vite.config.ts:44`, Daodan appends `join(directory, 'dist', 'THIRD-PARTY-NOTICES.txt')` when it exists.
   - This keeps the tracked `LICENSE` untouched, but every other app has to make the same change, and Vite's
     `build.license` misses the file.
   - Do not name the file `LICENSE…` or `LICENCE…` at the package root. `readdirSync().find()` would then depend on the
     order of the directory listing.
3. **Daodan only, not enough.** The plugin could, on meeting `@acaprino/sigrid`, walk its `dependencies` closure in
   Daodan's `node_modules`, where npm installs them, and append `THIRD_PARTY.md`. That still has no OFL text and only the
   string "MIT" for Fluent icons. It also lists the whole lockfile closure rather than what is bundled: the lockfile has 77
   `@zag-js/*` packages, but only 26 are bundled.
4. **Making the dependencies external in Sigrid: rejected.** It breaks `test/build.test.ts:218-223` and the reason at
   `build.mjs:12-15`. It also still leaves the fonts, SmoothUI, the shim, the drawings and Tailwind without notices.

## 7. Not verified

- Whether a CSS file imported from JavaScript shows up in `chunk.modules` under Vite 8. If it does not, a page that took
  only Sigrid's CSS would not even list `@acaprino/sigrid`. Not a concern while the page also imports Sigrid's JS.
- Whether Vite's CSS minifier keeps the `/*! tailwindcss … */` banner. It does not matter: the banner is not a licence
  text.
- How far Rolldown's tree-shaking removes the icon drawings from a page. Fix 1 lists them all anyway.
- The licence files of `@dagrejs/dagre`, `@dagrejs/graphlib` and `react-compiler-runtime`: none of them is installed on
  this machine. That graphlib is pre-bundled in dagre's ESM file is inferred, not confirmed.

## 8. Aside, not about licences: `graph.js` still calls `require("react")`

`dist/graph.js:71` of the 3.3.9 tarball has `var React3 = __toESM2(__require("react"))`, inside the bundled
`react-compiler-runtime`, which is CommonJS. This is the same hazard `build.mjs:12-15` works around for
`use-sync-external-store`. `test/build.test.ts:94-96` checks only `index.js` and `chunks/` for `__require(`, so it misses
this. Whether `GraphCanvas` fails at runtime in a browser was not run. It is worth checking before Daodan adopts
`./graph`.

## Sources and their state

- Daodan: `D:\Projects\daodan` at `e397df2f7`. Files read: `viewer/vite.config.ts`, `viewer/package.json`, `viewer/src`
  imports, the built `daodan/assets/{viewer,app}/LICENSES.txt` and `viewer/assets/*.js` from 2026-11-22 23:00, and
  `viewer/node_modules` (Vite 8.3.6, Rolldown 1.2.19).
- Sigrid:
  - The working tree moved from `b0ae09e` to `633b141` and then to `d07b8c7` (= `v3.3.9`) during the research.
  - The local `dist/` read first was a build from 2026-11-22 23:02, made before the `table`, `virtual`, `reorder`,
    `rich-text` and `graph` entries existed. At 12:29 another process emptied it, leaving an empty `dist/fonts/`.
  - All `dist` facts above come from the released `acaprino-sigrid-3.3.9.tgz` instead. It was downloaded with
    `gh release download` into the scratchpad and read with `tar` and `grep`.
  - To resolve the tag, `git fetch --tags` was run once in Sigrid. It added refs and changed no file.
- Imago: `D:\Projects\imago` at `6a3f77a`. Files read: `LICENSE`, `package.json`, `tsconfig.package.json`,
  `lib/graph.js`, `css/`.
- Font metadata: a read-only WOFF2 `name`-table reader (Node `zlib.brotliDecompressSync`) over
  `D:\Projects\sigrid\src\styles\fonts\*.woff2`. These are the same files as the tarball's: all 13 SHA-256 hashes match
  `provenance.json`, for both `dist/fonts/` and `src/styles/fonts/` (26 entries).
