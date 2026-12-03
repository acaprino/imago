# 01 · What Daodan's viewer takes from Imago, and what Sigrid has for it

1. 127 items in all: 39 exports, React components and the stylesheet; 73 `im-` classes Daodan writes; 8 `data-im-` attributes it writes; 7 selectors it only queries. Sigrid is React only, so the App page (`app.js`, 1,257 lines of string and DOM renderers) has to be rewritten even where Sigrid covers every job.
2. **Covered by a Sigrid component: 51.** **Covered only by Sigrid tokens plus Tailwind utilities, with no component: 22** (layout, spacing, text colour and size).
3. **Partial: 29.** The main ones are the command registry with its key bindings, `mountApp` (F6 and the look commands), the inspector's view stack, `stepList`, the `pressed` rows of `ListAction`, chip and dot tones, page cards, 10 missing icons, look and theme, panel states, the Views menu and the rail-only detail.
4. **Gaps: 25.** The largest, by Imago source, are `graphView` (`ts/graph.ts` 301 + `css/graph.css` 136 + `ts/ui/key-claim.ts` 77, on d3-zoom and d3-selection), with its canvas classes, legend and DOM contract; `fileTree` (`ts/ui/file-tree.ts` 327 + about 60 CSS lines); and the inline note `noteHtml` (32 TS + about 74 CSS + `tone.ts` 20).
5. The smaller gaps are the metric tiles (18 TS + 5 CSS), `Timeline` (4 + 3), the facts list (28 lines of CSS), the `showAfter` delay (16), and the spinner and loader, which Sigrid's rules refuse (`sigrid/DESIGN.md:61`). The largest partials are the registry and its key dispatch (`commands.ts` 186 + `keys.ts` 142–187 + `key-claim.ts` 77) and the inspector stack (`inspector.ts` 158).

## Scope, sources, method

- **Daodan.** `D:\Projects\daodan\viewer`, cited `viewer/…`:
  - Map page: `src/main.tsx` 436, `parts.tsx` 31, `page.ts` 64, `session.tsx` 86, `icons.ts` 32 and `index.html` 14.
  - App page: `app/app.js` 1,257 and `app/index.html` 14.
- **Imago.** `D:\Projects\imago`, cited `imago/…`. Daodan pins `github:acaprino/imago#v0.4.1` (`viewer/package.json:13`).
  - The checkout is at `6a3f77a`. `git diff v0.4.1 HEAD -- ts css react` is empty: the counts hold for the version Daodan pins.
- **Sigrid.** `D:\Projects\sigrid` at `b0ae09e`, cited `sigrid/…`.
  - Props are taken from `agents/catalog.json`, exports from `src/index.ts`, rules from `DESIGN.md`.
- **Method.** Grep and read only; nothing was built or run.
  - Classes and attributes were found with `grep -noE 'im-[a-z0-9-]+…'` on every file of both pages, template strings included. The fragments that were really `data-im-*` attributes were then moved into the attribute table.
  - "Sigrid has no X" is backed by a grep of `sigrid/src` (all `*.ts`, `*.tsx`) that returned no file, or only false positives:
    - `role="tree"|treeitem`: none.
    - `d3-|zoom\(|graphView`: none; `package.json` has no d3, ELK or flow library.
    - `[Tt]imeline`: only a comment at `src/theme-engine.ts:661`.
    - `[Mm]etric|StatCard`: only `src/themes.ts:3`.
    - `\bCard\b|Panel\b`: none.
    - `<dl|<dt|<dd`: none.
    - `[Ss]pinner|animate-spin`: only comments refusing it, at `button.tsx:20` and `button.tsx:90`.
    - `skipped`: none.
    - `disclosure|<details`: none.
    - A general key dispatcher: the only document- or window-level `keydown` listeners are `command-palette.tsx:161-173` (Ctrl/Cmd plus one letter), `internal/desktop-guard.ts:75` (refuses browser keys) and `internal/motion-impl.tsx:368`. The grep cannot see `onKeyDown` props on single components.
- **Status words.**
  - *Covered*: a Sigrid component does the job (the call may change from imperative to React state).
  - *Tokens*: only Sigrid tokens and Tailwind utilities do it.
  - *Partial*: a Sigrid component does part of it; what is missing is named.
  - *Gap*: nothing in Sigrid does it.
- **Pages column.** M = map page, A = App page.
- **Tailwind is needed.** An app that writes its own utilities compiles Tailwind with `@import '@acaprino/sigrid/theme.css'` and an `@source` on Sigrid's `src` (`sigrid/README.md:24`, `267-269`). The precompiled `styles.css` holds only the classes the toolkit uses.

## Table A · Imago exports, React components and the stylesheet (39)

| # | Imago item (source, lines) | Pg | Used at | Sigrid today | Status · what is missing |
|---|---|---|---|---|---|
| 1 | `createRegistry` (`imago/ts/ui/commands.ts:109`, file 186) | M A | `main.tsx:308`, `328-331`; `app.js:10`, `1034` | `CommandPalette` `commands` (`Command`: label, shortcut, group, disabled, onSelect; `sigrid/src/components/ui/command-palette.tsx:15-29`) + `useCommandKey` (`161-173`) | **Partial.** `Command.shortcut` is display text only ("The app binds it", `command-palette.tsx:19`). Missing: key binding for any key (Escape on `main.tsx:331`, F6), `when` availability (`commands.ts:15`, `112`), keys left to a text field (`commands.ts:92-100`, `120`), and one registry read by the palette, the footer and the menus |
| 2 | `footerKeys` (`imago/ts/ui/app.ts:111-137`) | M A | `main.tsx:289-295`; `app.js:1036` | `AppShell` `footer` + `Shortcut`/`Kbd` (`sigrid/src/components/ui/kbd.tsx`) | **Partial.** Sigrid draws the keys. The list built from the registry is missing, and so is hiding it under 620px (`imago/css/primitives.css:469`) |
| 3 | `formatKeys` (`commands.ts:180`) | M A | `main.tsx:399`; `app.js:1028` | `Shortcut` `keys` / `Kbd` | Covered |
| 4 | `notify` (`imago/ts/ui/notice.ts`, 120) | M A | `main.tsx:325`; `app.js:58-59` | `Toasts` (`items`, `kind: "error"` never counts down, `durationMs`, `onDismiss`; `sigrid/src/components/Toasts.tsx`) | Covered. The app keeps the list. Imago's "a new plain notice replaces the last one" becomes the app's choice |
| 5 | `openMenu` (`imago/ts/ui/menu.ts`, 158) | M A | `main.tsx:389-391`; `app.js:1039-1041` (radio items, `checked`) | `DropdownMenu` + `DropdownMenuRadioGroup`/`RadioItem` (`dropdown-menu.tsx`) | Covered |
| 6 | `PALETTE_COMMAND` (`app.ts:16`; palette `ts/ui/palette.ts` 213) | M A | `main.tsx:292`, `399`; `app.js:1036`, `1163` | `CommandPalette` + `useCommandKey()` (Ctrl/Cmd+K) | Covered |
| 7 | `SEARCH_COMMAND` (`app.ts:18`, Ctrl+F) | M A | `main.tsx:292`, `323-326`; `app.js:51-55`, `1036` | `useCommandKey(search, "f")`: "`key` names another letter" (`command-palette.tsx:157-160`) | Covered |
| 8 | `buttonHtml` (`imago/ts/ui/markup.ts:49-71`) | M A | `parts.tsx:13-14`; `app.js:71`, `558` | `Button` (`variant`, `size`, `loading`, `loadingText`) | Covered |
| 9 | `iconMarkup` (`imago/ts/ui/icon.ts`, 47) | M A | `parts.tsx:8`; `app.js:2` (as `icon`) | `Icon` + `IconPackProvider` `icons` for an app's own names (`sigrid/src/icons.tsx:497-498`, `532`) | **Partial.** Daodan uses 18 names. Sigrid's `ICON_NAMES` (`icons.tsx:171-253`) has 6 of them (close, chevron, search, info, check, play) and 2 near ones (`refresh` for reload, `sidebarOpen`/`sidebarClose` for sidebar). **Missing 10:** arrow, back, branch, code, document, external, file, folder, graph, layers. The app registers them as lucide glyphs |
| 10 | `LOADING_DELAY_MS` (`imago/ts/ui/panel-state.ts:5`) | M A | `parts.tsx:28`; `app.js:66` | — | **Gap** (no delay constant) |
| 11 | `noteHtml` (`imago/ts/ui/shell-markup.ts:114-145`) | M A | `parts.tsx:11`, `main.tsx:121`, `260`; `session.tsx:64`, `83`; `app.js:281`, `298`, `299`, `324`, `556`, `595`, `602`, `680`, `810`, `922`, `967`, `1144` | — (Toasts are transient, `Empty` is an empty state) | **Gap** |
| 12 | `panelStateHtml` (`panel-state.ts:34-152`, file 218) | M A | `parts.tsx:17-21`; `main.tsx:282-283`, `421`, `425-426`; `app.js:70`, `72`, `630-633`, `762-763`, `840`, `943` | `Empty` (`title`, `description`, `action`; `sigrid/src/components/ui/empty.tsx`) | **Partial.** Empty is covered. Missing: the loading skeleton rows (Sigrid has no skeleton; `skeleton` appears only in comments, `progress.tsx:6`), and the error layer with `role="alert"` and the word "Errore" before the text |
| 13 | `showAfter` (`panel-state.ts:17-32`) | M A | `parts.tsx:24-31` (`useSlow`); `app.js:62-68` | — | **Gap** (16 lines) |
| 14 | `mountApp` (`app.ts:197-256`, which mounts `layers.ts` 357, `sidebar.ts` 210, `keys.ts` `regions` 142-187, `commands.ts` and `palette.ts`) | M A | `page.ts:54`; `app.js:1033` (through `mountPage`) | `AppShell` sidebar drawer and rail by frame width (`app-shell.tsx:104-123`; `sidebar.tsx:61-67`); each Base UI overlay closes itself on Escape and outside press and gives focus back; `CommandPalette` | **Partial.** Missing: F6/Shift+F6 between sidebar, content and inspector (`keys.ts:155-187`; in Sigrid F6 only reaches the toasts, `Toasts.tsx:304`); the five look and theme commands (`app.ts:139-173`); the "key answered once" claim (`key-claim.ts`) |
| 15 | `graphView` (`imago/ts/graph.ts:70-300`; file 301, whose line 301 re-exports `graph-editor.ts`, 185, unused by Daodan) | M A | `main.tsx:39-59`; `app.js:886-907` | — | **Gap** (see Gaps G1) |
| 16 | `applyLook` (`imago/ts/shell/look.ts:50`, file 61) | M A | `page.ts:26` | `applyTheme(el, { theme, scheme })` (`sigrid/src/themes.ts:18-27`, `89-100`), `BASE_THEME` (`themes.ts:35`) | **Partial.** Sigrid has no look (Smooth/ONI), no `system` choice (`ThemePick.scheme` is light or dark; the app reads `matchMedia`, as `page.ts:55` already does) and no app id. Daodan's accent, hue 235 (`imago/css/tokens.css:85-87`, `165-172`), must become a Sigrid theme the app defines |
| 17 | `parseLook` (`look.ts:14`) | M A | `page.ts:21` | — (no look in Sigrid) | **Partial.** A theme id the app parses itself |
| 18 | `parseTheme` (`look.ts:19`) | M A | `page.ts:21` | `ThemeScheme` (no parser) | **Partial.** Three lines in the app |
| 19 | `confirm` (`imago/ts/ui/dialog.ts:10-110`) | A | `app.js:1202-1203` | `Dialog` (`title`, `description`, `footer`, `restoreFocusTo`) + `Button variant="destructive"` | Covered. Promise becomes state; Imago's first focus on Cancel must be set by the app |
| 20 | `fileTree` (`imago/ts/ui/file-tree.ts`, 327) | A | `app.js:434-479`, `1074` | — | **Gap** (G2) |
| 21 | `graphLegendHtml` (`imago/ts/ui/graph-legend.ts`, 12) | A | `app.js:947-949` | — | **Gap** (G3) |
| 22 | `iconButtonHtml` (`markup.ts:73-82`) | A | `app.js:1108` | `Button size="icon"` + `aria-label` + `Tooltip` | Covered |
| 23 | `inspector` (`imago/ts/ui/inspector.ts`, 158) | A | `app.js:1106-1140`, `1193` | `Inspector` (`title`, `open`, `onOpenChange`, `footer`; `sigrid/src/components/ui/app-shell.tsx:193-255`) | **Partial.** Missing: the view stack, `push` (`inspector.ts:20`, `123-139`, `data-im-covered`), used at `app.js:1112`, `1154` and `1200`; moving focus in from an opener and back (`inspector.ts:10-12`); Escape in the docked region (`inspector.ts:102-105`; Sigrid only as a drawer, `app-shell.tsx:197`; docked is `<aside hidden>`, `249`); the dirty guard (`inspector.ts:23`) |
| 24 | `metric` (`imago/ts/ui/readout.ts:1-18`) | A | `app.js:369-372`, `810` | — | **Gap** (G5) |
| 25 | `renderShellFrame` (`imago/ts/ui/shell-frame.ts:134`, file 256) | A | `app.js:1025` | React's own reconciliation of `AppShell` | Covered (no repaint function needed) |
| 26 | `roving` (`keys.ts:43-145`) | A | `app.js:1035` | `ToolbarTabs` / `Toolbar` (Base UI toolbar: one Tab stop, arrows) | Covered |
| 27 | `segmentedControl` (`imago/ts/ui/segmented.ts`, 37) | A | `app.js:437-443` | `ToggleGroup` + `ToggleGroupItem` (or `RadioGroup`) | Covered |
| 28 | `setProgress` (`readout.ts:20-33`) | A | `app.js:526`, `681` | `Progress` (`value`, `aria-label`, `showValue`) | Covered |
| 29 | `shellFrameHtml` (`shell-markup.ts:152-202`) | A | `app.js:1025-1032` | `AppShell` (`titleBar`, `status`, `inspector`, `footer`, `contentLabel`) | Covered |
| 30 | `stepList` (`imago/ts/ui/progress.ts:14-72`, file 104) | A | `app.js:333-347` (stage nav), `519-527` (pipeline) | `Steps` (`steps`, `current`, `onStepSelect`, `status: "error"`) | **Partial.** Steps derives each state from `current` (`sigrid/src/components/ui/steps.tsx:64`), and only finished steps become buttons (`steps.tsx:82`). Missing: independent states (`skipped` at `app.js:515` and `522`; done or failed in any order), and buttons on the current and coming steps, some disabled with a reason (`app.js:338-346`). The stage nav could use `ToolbarTabs` or `NavList` instead, losing the numbered path |
| 31 | `tabNavigationHtml` (`shell-markup.ts:15-22`) | A | `app.js:1022`, `1028`, `1044-1055` | `ToolbarTabs` + `ToolbarTab` (`aria-current="page"`, `toolbar.tsx:187`) + `Count` in its children | Covered |
| 32 | `textFieldHtml` (`markup.ts:105-134`) | A | `app.js:960-961` | `FormField` (`label`, `help`, `error`) + `Input` | Covered |
| 33 | `Shell` (`imago/react/index.js:38-52`) | M | `main.tsx:428` | `AppShell` (skip link from `words.shell.skip`) | Covered |
| 34 | `Workbench` (`react/index.js:60-75`) | M | `main.tsx:429-431` | `AppShell` slots + `Sidebar` + `Inspector` | Covered |
| 35 | `ListAction` (`react/index.js:82-88`; CSS `imago/css/inspection.css:22-23`) | M | `main.tsx:139-144`, `195-197`; `session.tsx:78-80` | `NavItem` (sidebar: `icon`, `description`, `current`, icon on the rail, other props passed on; `nav-list.tsx:85-95`); `ItemRow` (session list; button or link only, `item-list.tsx:62-111`) | **Partial.** Missing: `pressed` (`aria-pressed`) for the flow toggles (`main.tsx:139-141`) and the selected node (`main.tsx:196`); Sigrid has only `current`, an `aria-current`. Also missing: titles that wrap over several lines (`inspection.css:22-23`; `ItemRow` cuts to one line). `onDoubleClick` (`main.tsx:197`) works on `NavItem`, not on `ItemRow` |
| 36 | `TabList` (`react/index.js:5-14`) | M | `main.tsx:23-26`, `396` | `Tabs`/`TabsList`/`TabsTrigger` (`ids` for a panel the app draws), or `ToolbarTabs` | Covered |
| 37 | `Timeline` (`react/index.js:90-93`; CSS `inspection.css:20`, `24-25`) | M | `main.tsx:145-151` | — | **Gap** (G6) |
| 38 | `Disclosure` (`react/index.js:16-21`; CSS `workspace.css:21-24`, `dom-parts.css:37`) | M | `main.tsx:423-425` | `Collapsible` (Base UI, headless; `sigrid/src/components/ui/headless.ts:4`) | **Partial.** No styled summary or marker. Whether it keeps its content unmounted while closed (Base UI `keepMounted`) is not checked |
| 39 | `css/imago.css` (20 lines; imports the 19 `css/*.css`) | M A | `main.tsx:5`; `app.js:1` | `@acaprino/sigrid/theme.css` + `fonts.css` in the app's Tailwind build, or `styles.css` | Covered, but needs Tailwind (see the end of Scope) |

Type-only imports (no runtime, not counted):
- `GraphScene` (`main.tsx:4`), `Registry` (`main.tsx:7`; `page.ts:6`), `IconName`, `NoteOptions` and `PanelStateMarkup` (`parts.tsx:5`).
- `Look` and `ThemeChoice` (`page.ts:4`), `AppearanceOptions` and `StandardLabels` (`page.ts:6`).
- The App page imports no types (`app.js:2-4`).

Renderer-written classes are not counted again. They come with the item that writes them:
- `im-tree` from #20; `im-steps` from #30; `im-note` from #11; `im-notices` from #4; `im-menu` from #5; `im-empty`, `im-failure` and `im-skeleton` from #12.
- `im-metric` from #24; `im-seg` from #27; `im-tabs`, `im-tab` and `im-count` from #31 and #36; `im-graph*` from #15; `im-graph-legend` from #21.
- `im-body`, `im-work`, `im-columns`, `im-content` and `im-status` from #29, #33 and #34; `im-row` and `im-rail-item` from #35; `im-timeline` from #37; `im-disclosure` from #38.

## Table B · `im-` classes Daodan writes (73)

| Group | Class (Imago CSS) | Pg | Used at (examples) | Sigrid today | Status |
|---|---|---|---|---|---|
| Frame | `im-root` | M | `index.html:11` | the `AppShell` root (`h-full`) under a parent with a height | Covered |
| Frame | `im-shell` | A (M queries it) | `app/index.html:11`; queried at `main.tsx:207`, `214`; `app.js:7` | `AppShell` (`data-slot="app-shell"`) | Covered. The ELK direction measured on `.im-shell` (`main.tsx:207-219`) needs the app's own ref on the frame |
| Frame | `im-titlebar` | M A | `main.tsx:393`; `app.js:1028` | `TitleBar` | Covered |
| Frame | `im-brand`, `im-mark`, `im-wordmark` (3) | M A | `main.tsx:394`; `app.js:1028` | `ToolbarBrand` (`name`, `mark`) | Covered |
| Frame | `im-sidebar-toggle` | M | `main.tsx:395` | `ToolbarButton`, shown when `useAppShell().sidebar === "drawer"`, + `Sidebar` `open`/`onOpenChange` | Covered |
| Frame | `im-views-menu` (`primitives.css:449-471`) | M A | `main.tsx:397`; `app.js:1028` | `ToolbarTabs` does not fold into a menu (`toolbar.tsx:87-88` only hides words) | **Partial.** Under 620px Imago's CSS hides the tabs and shows the Views menu. With Sigrid the app must switch to a `DropdownMenu` itself |
| Frame | `im-titlebar-command` | M A | `main.tsx:399`; `app.js:1028` | `ToolbarButton` (`label`, `icon`, `shortcut`) or `ToolbarSearch closed="field"` | Covered |
| Frame | `im-key` | M A | `main.tsx:399`; `app.js:1028` | `Kbd` / `Shortcut` | Covered |
| Frame | `im-status-text`, `im-status-end` (2) | M A | `main.tsx:403`, `406`; `app.js:1029` | `AppShell` `status` (the strip is `role="status"`, `app-shell.tsx:142`) | Covered. Imago hides the end under 620px (`primitives.css:470`) |
| Frame | `im-footer-text`, `im-footer-keys` (2) | M A | `main.tsx:409`, `294`; `app.js:1031` | `AppShell` `footer` + `Shortcut` | Covered. The key list itself is partial: Table A #2 |
| Frame | `im-content-text` | M A | `main.tsx:80`, `99`, `145`, `403`, `406`; `app.js:1061-1062`, `1108` | `data-selectable` (`sigrid/src/styles/theme.css:426`) | Covered. That rule is scoped to `[data-desktop]`, so it matters only with `AppShell desktop`; in a browser tab nothing is unselectable to begin with |
| Panels | `im-panel`, `im-surface` (+ `data-im-surface="sheet"`), `im-panel-header`, `im-panel-title`, `im-panel-body`, `im-panel-foot` (6) (`primitives.css:263`, `287-291`, `375`) | M A | `main.tsx:75-80`, `99`; `app.js:69`, `298-300`, `375-388`, `681-683`, `759-763`, `806`, `811`, `959-961`, `1108` | Inside the inspector: `Inspector` heading, close button, body and `footer`. On the page: no card (grep `\bCard\b\|Panel\b`: none), only tokens (`raised`, `line`, `radius-lg`, a shadow or a border by R4) | **Partial ×6.** Covered in the inspector; there is no card component for the about 17 page sections of `app.js` |
| Layout | `im-cluster`, `im-stack`, `im-split`, `im-spacer`, `im-end`, `im-fill`, `im-inset`, `im-section`, `im-auto-grid`, `im-scroll`, `im-scroll--bounded`, `im-detail-list`, `im-readout`, `im-page-content` (14) (`primitives.css:278-283`; `inspection.css:4`, `6`, `8`, `13`, `20-21`, `26-28`; `dom-parts.css:3`; `content.css:35`) | M A | e.g. `session.tsx:44`; `app.js:76`, `298`, `374`, `1076` | Spacing tokens (`xs` to `section`, `control-*`), `layout.content-max` 1152px (`DESIGN.md` front matter), Tailwind `flex`, `grid` and `overflow`; `ToolbarSpacer` inside a toolbar | **Tokens ×14** |
| Text | `im-muted`, `im-caption`, `im-kicker`, `im-text-err`, `im-text-warn`, `im-icon`, `im-inline-mark` (7) (`inspection.css:18-19`, `29`) | M A | `session.tsx:79`; `main.tsx:100`, `196`; `app.js:615` | `text-ink-mute`, `text-2xs`/`text-xs`, `label-sm`, `text-destructive`, `text-warning`, `size-4` (icons `size-md` 16px) | **Tokens ×7** |
| Controls | `im-btn`, `im-btn--primary`, `im-btn--ghost`, `im-btn--sm`, `im-btn--danger` (5) | M A | `main.tsx:109`, `112`, `263`; `app.js:299`, `961` | `Button` `outline`, `default`, `ghost`, `size="sm"`, `destructive` | Covered ×5. The flow buttons with `aria-pressed` in the details (`main.tsx:112`) get the attribute passed through, but `Button` has no pressed look (no `pressed` in `button.tsx`); `ToolbarButton pressed` (`toolbar.tsx:90`) has one |
| Controls | `im-icon-btn` | M | `main.tsx:76`, `395` | `Button size="icon"` + `Tooltip` | Covered |
| Controls | `im-field`, `im-field-label`, `im-field-error` (3) | M A | `main.tsx:267`; `session.tsx:48`; `app.js:298` | `FormField` | Covered ×3 |
| Controls | `im-input` | M A | `main.tsx:268`; `app.js:298`, `378`, `947` | `Input`; `SearchField` for the three with a magnifier | Covered |
| Controls | `im-select` | M A | `main.tsx:271`, `416`; `app.js:299`, `947`, `960` | `Select` (`options`, `disabled`) | Covered |
| Controls | `im-textarea` | A | `app.js:959` | `Textarea` | Covered |
| Controls | `im-count` | A | `app.js:1052-1053` | `Count` | Covered |
| Controls | `im-progress` | A | `app.js:681` | `Progress` | Covered |
| Controls | `im-table` | A | `app.js:389` | `Table` parts (or `DataTable` from `./table`) | Covered |
| Controls | `im-file-selector` (`controls.css:1641-1652`) | M | `main.tsx:419` | `FileDrop`: a 96px drop zone (`sigrid/src/internal/file-drop.tsx:1-12`) | **Partial.** No small file button |
| Controls | `im-chip` + `data-im-tone` | M A | `session.tsx:70`; `app.js:273`, `681`, `791`, `913`, `947`, `960`, `1058-1060` | `Badge` (default, secondary, destructive, outline, ghost, link; `badge.tsx:22-30`) | **Partial.** The ok and info tones are missing: success and warning were removed, `badge.tsx:8`. The accent tone is refused by rule R2 |
| Controls | `im-dot` + tone (`base.css:70-75`; `controls.css:177-186`) | A | `app.js:571`, `681`, `1031`, `1064` | no `StatusDot` (removed, `badge.tsx:8`); tokens `success`, `warning`, `destructive` and `icons.dot` 8px | **Partial** (tokens only) |
| Controls | `im-content-toolbar` (`content.css:54-56`; `inspection.css:31-33`) | M A | `main.tsx:261`, `414`; `app.js:353`, `377`, `947` | `Toolbar` (buttons, roving focus) + `ToolbarSearch`; labelled selects in a wrapping row are layout utilities | **Partial** |
| Controls | `im-loader`, `im-spinner` (2) (`controls.css:1619-1624`, `1654`) | M A | `main.tsx:281`; `app.js:73`, `280`, `299`, `921` | refused by rule: "Looping animation, except loading skeletons" (`sigrid/DESIGN.md:61`); `Button loading` + `loadingText`, `Progress value={null}` | **Gap by rule ×2** |
| Content | `im-metric-grid`, `im-metric-value` (2) (`inspection.css:13-17`) | A | `app.js:368`, `681`, `810` | — | **Gap ×2** (G5) |
| Content | `im-facts` (`controls.css:1199-1226`; `primitives.css:259-260`) | A | `app.js:797`, `913`, `1144`, `1149` | — (grep `<dl\|<dt\|<dd`: none) | **Gap** (G7) |
| Graph | `im-canvas-panel`, `im-canvas-frame`, `im-canvas-frame--preview`, `im-canvas-message` (4) (`inspection.css:3`, `7`, `9-12`) | M A | `main.tsx:276-283`; `app.js:682`, `947` | — | **Gap ×4** (G1) |
| Graph | `im-row-text`, `im-row-title`, `im-row-sub` (3), inside a graph card's `content` | A | `app.js:646` | — (the row parts of `ItemRow` are internal) | **Gap ×3** (G1) |

## Table C · `data-im-` attributes Daodan writes (8)

| Attribute | Pg | Where | Imago's meaning | Sigrid today | Status |
|---|---|---|---|---|---|
| `data-im-app="daodan"` | M A | `index.html:2`; `app/index.html:2`; `page.ts:26` | the app's accent hue (`tokens.css:85-87`, `165-172`) | `data-theme` from `applyTheme` (`themes.ts:38`, `89-100`) with a theme the app defines | **Partial** |
| `data-im-look` | M A | as above | Smooth or ONI | — (no looks) | **Partial**, a concept Sigrid does not have |
| `data-im-theme` | M A | as above | light or dark (`system` is resolved) | `data-scheme` | **Partial** (no `system`) |
| `data-im-sidebar="off"` | A | `app/index.html:11` | no sidebar | `AppShell` without `sidebar` | Covered |
| `data-im-rail-detail` | M | `main.tsx:135`, `145`, `152`, `188`, `190`, `192` | hidden on the rail (`inspection.css:5`) | The rail hides `header`, `footer`, group labels and the `description` and `actions` of `NavItem` (`sidebar.tsx:38-40`, `92`; `nav-list.tsx:6-9`). Nothing hides other content; the app can target `data-collapsed` (`sidebar.tsx:88`) with a utility | **Partial** |
| `data-im-tone` | M A | `session.tsx:70`; `app.js:571`, `681`, `695`, `791`, `913`, `947`, `960`, `1060`, `1064` | status ok, warn, err or info, and the accent on data | `Badge destructive`; status tokens `success`, `warning`, `destructive` | **Partial** (see chips and dots) |
| `data-im-surface="sheet"` | A | 17 places, e.g. `app.js:298`, `300`, `375`, `383`, `384`, `387`, `681`, `682`, `683`, `806`, `811`, `959`, `960`, `961` | a raised sheet | `bg-raised` token | **Partial** (with the panels) |
| `data-im-align="end"` | A | `app.js:947` | pushed to the end | `ms-auto` | **Tokens** |

## Table D · selectors Daodan only queries: its DOM contract with Imago (7)

| Selector | Where | What it relies on | Sigrid | Status |
|---|---|---|---|---|
| `.im-inspector` | `app.js:1106`, `1128`, `1133` | the inspector region's `aria-label` | `Inspector` (`aria-label={title}`) | Covered |
| `.im-footer` | `app.js:1036` | appending the footer keys | `AppShell` `footer` node | Covered |
| `.im-graph-node`, `.im-graph-open` | `app.js:1083` | focus back on a graph card after a repaint | — | **Gap ×2** (G1) |
| `[data-im-node]` | `app.js:1075`, `1082` | the id of the focused graph card | — | **Gap** (G1) |
| `[data-im-entry]` (`dataset.imEntry`) | `app.js:1074` | the focused tree row kept across a repaint | — | **Gap** (G2) |
| `[data-im-covered]` | `app.js:1133` | "a pushed view is on top" | — | **Gap** (inspector stack, Table A #23) |

The selectors Daodan both writes and queries (`.im-shell`, `.im-titlebar [role="tab"]` at `app.js:1035` and `1046`, `.im-count` at `1051-1053`) are counted in Table B.

## Result, grouped

Tally: Table A has 19 covered, 12 partial and 8 gaps. Table B has 29 covered, 21 tokens, 11 partial and 12 gaps. Table C has 1 covered, 1 tokens and 6 partial. Table D has 2 covered and 5 gaps. That makes 51 covered, 22 tokens, 29 partial and 25 gaps, 127 in all.

### (a) Covered by Sigrid

| Imago | Sigrid |
|---|---|
| `Shell`, `Workbench`, `shellFrameHtml`, `renderShellFrame`, `im-shell`, `im-root`, `.im-footer`, `.im-inspector`, `data-im-sidebar` | `AppShell` (+ `Sidebar`, `Inspector`) |
| `im-titlebar`, `im-brand`, `im-mark`, `im-wordmark`, `im-titlebar-command`, `im-sidebar-toggle` | `TitleBar`, `ToolbarBrand`, `ToolbarButton` / `ToolbarSearch`, `useAppShell` + `Sidebar open` |
| `TabList`, `tabNavigationHtml`, `roving`, `im-count` | `Tabs` / `ToolbarTabs` + `ToolbarTab`, `Count` |
| `im-status-text`, `im-status-end`, `im-footer-text`, `im-footer-keys`, `im-content-text` | `AppShell` `status` / `footer`, `data-selectable` |
| `PALETTE_COMMAND`, `SEARCH_COMMAND`, `formatKeys`, `im-key` | `CommandPalette`, `useCommandKey("k")` / `("f")`, `Shortcut`, `Kbd` |
| `notify`, `confirm`, `openMenu` | `Toasts`, `Dialog` (+ `Button destructive`), `DropdownMenu` (+ radio items) |
| `buttonHtml`, `iconButtonHtml`, `im-btn*` ×5, `im-icon-btn` | `Button` (variants, sizes, `loading`), `Tooltip` |
| `textFieldHtml`, `im-field`, `im-field-label`, `im-field-error`, `im-input`, `im-select`, `im-textarea` | `FormField`, `Input`, `SearchField`, `Select`, `Textarea` |
| `segmentedControl`, `setProgress`, `im-progress`, `im-table` | `ToggleGroup`, `Progress`, `Table` / `DataTable` |
| `css/imago.css` | `theme.css` + `fonts.css` (Tailwind) or `styles.css` |

The 22 **tokens** items (14 layout, 7 text, `data-im-align`) have no component. Each is a Tailwind utility on Sigrid's tokens.

### (b) Partial: what is missing

| Imago | Sigrid part | Missing |
|---|---|---|
| `createRegistry` (186) + `footerKeys` | `CommandPalette` + `useCommandKey` | Binding any key, not only Ctrl+letter: Escape (`main.tsx:331`), F6. Also `when` availability, keys left to text fields, and one registry for the palette, footer and menus |
| `mountApp` | `AppShell`, `Sidebar`, Base UI overlays | F6 region cycling (`keys.ts:155-187`), the five look and theme palette commands (`app.ts:139-173`), the key claim |
| `inspector` (158) + `data-im-covered` | `Inspector` | `push` view stack, opener focus in and out, Escape when docked, dirty guard |
| `stepList` | `Steps` | Independent per-step states (`skipped`; done in any order), buttons on current and coming steps, disabled with a reason |
| `ListAction` | `NavItem`, `ItemRow` | `pressed`/`aria-pressed` toggle rows, wrapping titles, `onDoubleClick` on `ItemRow` |
| `panelStateHtml` | `Empty` | Skeleton loading rows; error layer with `role="alert"` and its word |
| `iconMarkup` | `Icon`, `IconPackProvider icons` | 10 names: arrow, back, branch, code, document, external, file, folder, graph, layers |
| `applyLook`, `parseLook`, `parseTheme`, `data-im-app`, `data-im-look`, `data-im-theme` | `applyTheme`, `ThemePick`, `BASE_THEME` | `system` scheme, looks, Daodan's accent theme; the parsing is the app's |
| `Disclosure` | `Collapsible` (headless) | The styled `<details>`; lazy content not checked |
| `im-views-menu` | `ToolbarTabs` | Folding the tabs into a Views menu under 620px |
| `data-im-rail-detail` | `Sidebar` rail (`data-collapsed`) | Hiding any content on the rail |
| `im-panel`, `im-surface`, `im-panel-header`, `im-panel-title`, `im-panel-body`, `im-panel-foot`, `data-im-surface` | `Inspector` parts; tokens | A card or panel component for page sections |
| `im-chip`, `im-dot`, `data-im-tone` | `Badge`; tokens | ok and info tones; status dot; accent on data refused by R2 |
| `im-file-selector` | `FileDrop` | A small file-input button |
| `im-content-toolbar` | `Toolbar`, `ToolbarSearch` | A wrapping filter row of labelled fields (utilities) |

### (c) Gaps: Imago source, size, and the job it does on the Daodan page

| # | Gap | Imago source (wc -l) | What it does on Daodan |
|---|---|---|---|
| G1 | `graphView` + `GraphScene`, `im-canvas-*` ×4, `im-row-*` ×3 in cards, `.im-graph-node`, `.im-graph-open`, `[data-im-node]` | `ts/graph.ts` **301** (`graphView` 70-300; 301 re-exports the unused `graph-editor.ts`, 185) + `css/graph.css` **136** + `ts/ui/key-claim.ts` **77** + `isTextTarget` (`commands.ts:100`) + `css/inspection.css:3`, `7-12`. npm: `d3-selection`, `d3-zoom` (`graph.ts:1-2`) | Map page: the ELK-laid diagram (`main.tsx:39-59`, `237-252`, `276-284`). Pan and zoom, keys (+, −, 0, Home/End, arrows along edges; `graph.ts:178-204`), select, double-click or › to open, dimmed and highlighted nodes, dashed and toned edges with labels. App page: the build preview (`app.js:629-635`, `666-669`) and the graph screen with group frames that open in place (`842-874`, `886-907`), focus restored by `data-im-node` (`1075-1084`) |
| G2 | `fileTree` + `[data-im-entry]` | `ts/ui/file-tree.ts` **327** (WAI-ARIA tree: levels, type-ahead, lazy children, Space/Enter) + `css/controls.css:1064-1123` (~60) + `icon.ts` 47 + `key-claim.ts` | App page, pre-map: the tree of directories or technical units (`app.js:434-479`), filtered by search, opened folders kept, a selection that shows provenance (`481-490`), and the focused row kept across a repaint (`1074`, `478`) |
| G3 | `graphLegendHtml` | `ts/ui/graph-legend.ts` **12** + `css/graph.css:4-7`, `96` | App page, graph screen: the key for directory, external, observed, sampled and uncertain edges, with the count of visible relations (`app.js:947-949`) |
| G4 | `noteHtml` (`Note` in `parts.tsx:11`) | `ts/ui/shell-markup.ts:114-145` **32** + `ts/ui/tone.ts` **20** + `css/controls.css:1228-1301` (~74) + `content.css:67`, `102-103` | About 20 messages that stay on the page: request and layout errors, warnings, gaps (`main.tsx:121`, `260`; `session.tsx:64`, `83`); and on the App page server and pass errors, map and links state, info notes, often with actions (`app.js:281`, `556-558`, `595`, `602-603`, `680`, `810`, `922`, `1144`) |
| G5 | `metric`, `im-metric-grid`, `im-metric-value` | `ts/ui/readout.ts:1-18` **18** + `css/inspection.css:13-17` (5) | App page: four number tiles on the pre-map (`app.js:368-373`) and on the synthesis (`810`); the run percentage (`681`) |
| G6 | `Timeline` | `react/index.js:90-93` **4** + `css/inspection.css:20`, `24-25` (3) | Map sidebar: the steps of the chosen flow, with route, site and proof (`main.tsx:145-151`). Its 2px start line may conflict with Sigrid's R1 (no side rails) |
| G7 | `im-facts` | CSS only: `css/controls.css:1199-1226` **28** + `primitives.css:259-260` | App page: name and value lists in the group details, entry card, graph provenance and pre-map provenance (`app.js:797`, `913`, `1144`, `1149`) |
| G8 | `showAfter` + `LOADING_DELAY_MS` | `ts/ui/panel-state.ts:5`, `17-32` **16** | Both pages: no loading panel unless waiting lasts more than 300ms (`parts.tsx:24-31` `useSlow`; `app.js:62-68`) |
| G9 | `im-loader`, `im-spinner` (gap by rule) | `css/controls.css:1619-1624`, `1654` and the spinner rules (`controls.css:19`, `196`, `248`, `259`, `1491`) | "Dispongo il grafo…" (`main.tsx:281`), busy buttons (`app.js:73`, `299`, `601`, `607`, `959`), preparation (`280`), symbols (`921`). Sigrid refuses looping motion (`DESIGN.md:61`): the port uses text, `Button loading` or `Progress value={null}` |

## App logic that is not UI: stays in Daodan

**Map page.**
- `src/envelope.ts` (88): the `daodan/visual@1` schema and `parseEnvelope` (`envelope.ts:3`, `48-88`).
- `src/projection.ts` (183): `indexOf`, `childrenOf`, `rootsOf`, `resolves`, `project`, `flowFocus`, `dataLinks` and `flowsThrough` (`projection.ts:30`, `60`, `66`, `85`, `97`, `145`, `163`, `180`).
- `src/state.ts` (75): the reducer (`state.ts:17-75`).
- `src/layoutClient.ts` (73) and `src/layout.worker.ts` (32): ELK in a worker, newest request wins, 5s timeout (`layoutClient.ts:12-73`; `layout.worker.ts:2`, `7-31`).
- Fetching and polling:
  - `session.tsx:14-21` (token header, `getJson`/`postJson`) and `33` (2s poll).
  - `main.tsx:340-377`: runs, `visual.json`, the event journal paged until `has_more` is false.
  - `useExplorer` (`main.tsx:169-184`); `fileRef` (`159-163`); `openFile` (`381-385`).
  - The scene built from the layout (`237-252`) and the layout direction from the frame width (`207-219`).
- `src/icons.ts` (32): a lucide icon for each node type, and the Italian labels (`icons.ts:2-32`). lucide is also Sigrid's default pack.
- `page.ts`: keeping the look choice in `localStorage` and syncing it between the two pages (`page.ts:15-31`, `34-46`, `55-58`) stays. Only `mountApp` and `applyLook` change.

**App page.**
- Server calls with the token (`app.js:15-24`); the SSE stream (`88-102`); `applyState`/`applyEvents` (`104-141`).
- Loaders: `loadPremap` (`160-176`), `loadGraph` (`190-215`), `loadPathPage` (`732-748`), `loadSymbols` (`928-938`).
- Repository check and select (`219-268`).
- Derived values: pipeline step states (`499-517`), `runPercent` (`529-535`), `logItems` (`563-567`), `gapLines` (`723-730`).
- Graph data: `visibleGraph` filters (`818-836`); `mapScene`, its own grid layout without ELK (`842-874`); `previewScene` (`666-669`).
- Tree data: `directoryEntries` and `unitEntries` (`395-432`).
- The engine form, probe and the polling `ask` (`970-1012`, `1207-1216`).
- The browser state in `localStorage` (`26-32`, `48`) and `esc` (`49`).

**Build and tests.**
- `vite.config.ts:6-21` (`imagoStyles`, in use at `56`) refuses any CSS that is not Imago's, so it must change for a Tailwind build. `licenseNotices` (`23-52`) and `worker` (`61`) stay.
- Dependencies (`package.json:13-15`): Imago `#v0.4.1`, elkjs 0.12.1, lucide-react.
- The Node tests stay: `test/projection.test.ts` 110, `state.test.ts` 64, `layoutClient.test.ts` 47, and `page.test.ts` 52, which tests `page.ts`.
- `test/browser.mjs` (497 lines) has 71 lines on Imago selectors, the most frequent being `im-inspector` ×11, `im-graph-node` ×10, `im-sidebar` ×6, `im-node` ×6 and `im-row` ×5. It must be rewritten.

## Where each Sigrid name above is defined

All paths are under `sigrid/src/`.

| Sigrid name | Definition |
|---|---|
| `AppShell`, `Inspector` | `components/ui/app-shell.tsx:103`, `212` |
| `TitleBar` | `components/ui/title-bar.tsx:43` |
| `Toolbar`, `ToolbarButton`, `ToolbarTabs`, `ToolbarTab`, `ToolbarBrand`, `ToolbarSearch` | `components/ui/toolbar.tsx:56`, `90`, `152`, `179`, `236`, `304` |
| `Sidebar` | `components/ui/sidebar.tsx:59` |
| `NavItem` | `components/ui/nav-list.tsx:85` |
| `ItemRow` | `components/ui/item-list.tsx:62` |
| `Tabs`, `TabsList`, `TabsTrigger` | `components/ui/tabs.tsx:36`, `63`, `92` |
| `CommandPalette`, `useCommandKey` | `components/ui/command-palette.tsx:52`, `161` |
| `Kbd`, `Shortcut` | `components/ui/kbd.tsx:21`, `41` |
| `Count` | `components/ui/count.tsx:18` |
| `Button` | `components/ui/button.tsx:100` |
| `Badge` | `components/ui/badge.tsx:42` |
| `Tooltip` | `components/ui/tooltip.tsx:47` |
| `FormField` | `components/ui/form-field.tsx:37` |
| `Input` | `components/ui/input.tsx:25` |
| `SearchField` | `components/ui/search-field.tsx:20` |
| `Select` | `components/ui/select.tsx:76` |
| `Textarea` | `components/ui/textarea.tsx:27` |
| `ToggleGroup` | `components/ui/toggle-group.tsx:38` |
| `Progress` | `components/ui/progress.tsx:78` |
| `Steps` | `components/ui/steps.tsx:57` |
| `Empty` | `components/ui/empty.tsx:27` |
| `Table` | `components/ui/table.tsx:22` |
| `DataTable` (entry `./table`) | `components/DataTable.tsx:90` |
| `DropdownMenu`, `DropdownMenuRadioGroup`, `DropdownMenuRadioItem` | `components/ui/dropdown-menu.tsx:30`, `200`, `204` |
| `Dialog` (surface), `DialogRoot` (`ui/dialog`) | `components/Dialog.tsx:80`; `components/ui/dialog.tsx:43` |
| `Toasts` | `components/Toasts.tsx:518` |
| `FileDrop` | `internal/file-drop.tsx:62` |
| `Icon`, `IconPackProvider` | `icons.tsx:549`, `532` |
| `applyTheme` | `themes.ts:89` |
| Tokens: colours, typography, spacing, radii | `sigrid/DESIGN.md:181-204` (colours), `205-252` (typography), `253-269` (spacing and control heights), `270-274` (radii); Tailwind names in `src/styles/theme.css:4-131` (`--color-ink-mute`, `--text-2xs`…) |
