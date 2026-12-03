# Proposal: Xiox's look as Imago's theme preset on Sigrid

Status: to approve. No product code was changed. Date: 2026-11-24.

The owner's decision: «Sigrid deve prendere un po' dello stile moderno e futuristico ma elegante e professionale di
Xiox», light and dark, dark by default. The owner's architecture (2026-11-24): Sigrid is the components and the theme
engine; Imago is the base shell in Xiox's style, built with Sigrid, under Shinatama, Daodan, Muro, Mukade and Xiox. So
the look is **a theme preset that Imago applies on Sigrid's theme engine**, not a change of Sigrid's defaults. Ethel
and Qamille, which do not use Imago, do not change.

The picture of this proposal is `comparison.html` in this folder. It draws exactly the values below.

## 1. The look in one paragraph

A window made of two planes: a dark blue-slate ground that carries the title bar and the sidebar, and one work sheet
laid on it, a step lighter, with a single rounded corner and a hairline. Nothing glows and nothing is glass. Controls
are small (32px) and drawn with a crisp outline. Colour is almost absent: the grays have a trace of blue, and the one
accent of the app marks the primary action, the chosen row, the tab in use and the focus. Facts are small badges with
a dot and a word. Keys are small caps. The light scheme is the same drawing on a white sheet over a cool gray ground.

## 2. Sources and how they were measured

| Source | Used for |
|---|---|
| `D:\Projects\imago\css\tokens.css`, the opaque block `[data-im-look="smooth"]` | Every surface, text and status colour of Xiox's look. This is the authority. |
| `css\controls.css`, `css\primitives.css`, `css\base.css` | Sizes and forms: key, chip, button, field, check, switch, tab, row, note, status, footer, focus. |
| The four `smooth-*` captures | Confirmation only. They are the glass variant (`.im-glass`) over a desktop, so the ground reads `#171A23` and `#282B34` where the opaque token is `#12161E`. Sigrid forbids glass, so the preset takes the opaque block. Opaque parts match the tokens: sheet edge `#2C3240` against `#2A3240`, field `#1F2533` against `#1E2533`, neutral chip `#323B4D` against `#303B4D`. |
| `D:\Projects\xiox\apps\desktop\src\styles\xiox.css` | No colour of its own (no hex in the file): Xiox's look is Imago's. |
| Sigrid `origin/main`: `DESIGN.md`, `src/styles/theme.css`, `src/theme-engine.ts`, `src/color-theme.ts`, `src/theme-catalog.ts`, `src/density.ts`, `src/components/ui/*`, `docs/design-laws.md` | What Sigrid has today. |
| `daodan7.png` | Sigrid today for Daodan, light: ground `#EAEAEA`, sheet `#FBFBFB`, chosen row `#ADDBFF`, mark `#004B75`, line `#DEDEDE` (pixels). |

Limits of the measures:

- No dark screenshot of Daodan on Sigrid exists. The dark column «today» is computed from the lightness values that
  `colorTheme` passes (page 0.235, sidebar 0.195, sheets 0.285, line 0.33, ink 0.92), without the engine's contrast
  corrections and without the Vivid tone. It is an estimate.
- The engine was not run (nothing is built on this machine). Where the engine derives a colour (chosen row, muted
  text, control border), the value below is the target; the engine will land near it and its own tests
  (`test/contrast.test.ts`, `test/theme-engine.test.ts`) keep the thresholds.
- Contrast was computed with the WCAG 2 formula on resolved hex values (every `color-mix` and every alpha composited
  first), by a script kept outside the repository. It is arithmetic on colours, not a build or a test of the product.

## 3. The traits, one by one

Columns: Xiox (Imago, Smooth look) → Sigrid today → the proposal. «Class» says where the change lives:
**(a)** a theme the engine accepts today, **(b)** a new Sigrid hook, off by default, **(c)** layout that Imago
composes with Sigrid's parts, **=** nothing changes.

### 3.1 Surfaces

| Layer | Xiox dark | Xiox light | Sigrid today (Daodan) dark / light | Proposal | Class |
|---|---|---|---|---|---|
| Ground: title bar, sidebar | `#12161E` oklch(0.200 0.017 264) | `#F6F7F9` oklch(0.976 0.003 0) | `#151515` / `#EAEAEA` | Xiox's values, as `surfaces.sidebar` | (a) |
| Work sheet | `#1A202C` oklch(0.243 0.025 264) | `#FFFFFF` | `#1E1E1E` / `#FBFBFB` | Xiox's values, as `surfaces.paper` | (a) |
| Raised: card, menu, dialog | `#232834` oklch(0.277 0.023 267) | `#FFFFFF` | `#2A2A2A` / `#FFFFFF` | Xiox's values, as `surfaces.raised` | (a) |
| Hairline | `#2A3240` oklch(0.316 0.028 262) | `#E3E6EA` oklch(0.924 0.006 255) | `#353535` / `#DEDEDE` | Xiox's values, as `surfaces.line` | (a) |
| Second, softer hairline (`--im-line-soft`) | `#242B38` | `#EEF0F3` | none | Not taken: one hairline, Sigrid's `line` | = |
| Field fill (`--im-field`) | `#1E2533` | `#F7F8FA` | transparent | Not taken: fields stay without a fill | = |
| Text | `#E8ECF3` | `#111827` | `#E4E4E4` / `#161616` | Xiox's values, as `surfaces.ink` | (a) |
| Secondary text | `#C0C8D6` | `#4B5563` | `#BEBEBE` / `#424242` | Derived by the engine from the ink (same hue, lightness 0.80 / 0.38): `#BABEC5` / `#3A4254` | (a) |
| Muted text | `#9AA5B8` | `#5B6472` | `#959595` / `#636363` | Derived by the engine (lightness 0.67 / 0.50), then moved until 4.5:1 holds on the chosen row: about `#A1A5AB` / `#5A6376` for Daodan | (a) |
| Hover wash | text at 7% | text at 5% | ink at 4–6%, or 60% of the selection tint | Sigrid's own washes | = |

The dark sheet sits at lightness 0.243, just under the 0.245 above which `colorTheme`'s notes say the engine starts
moving the muted text. The light sidebar is at 0.976, above the 0.964 floor named in the same notes.

### 3.2 Accent, primary button, selection

| Trait | Xiox | Sigrid today | Proposal | Class |
|---|---|---|---|---|
| Accent | The app's hue at `oklch(0.82 0.12 h)` in dark, `oklch(0.47 0.13 h)` in light | From the app's colour; dark text accent at lightness 0.80, dark fill at 0.62 | The app's hue at Xiox's lightness and chroma, as `surfaces.accent` and `surfaces.fill` | (a) |
| Primary button, dark | Bright accent fill, dark label (`oklch(0.2 0.04 h)`), weight 600 | Deeper fill (about `#3E8DC5` for Daodan) | Bright fill; the engine's `labelOn` picks the dark label. Weight stays 500 | (a) |
| Primary button, light | Dark accent fill, white label | The same idea (`#004B75`, white) | The same | (a) |
| One solid primary per screen | Yes | R3 | Unchanged | = |
| Destructive | Outlined red at rest; filled only to confirm | Solid red button (R3) | Sigrid's, unchanged | = |
| Chosen row | Accent at 16% over the surface (dark), 13% over white (light); title weight 700; **no bar** | Tint, weight 600 and a 3×16px accent bar (R1). Daodan light `#ADDBFF` | The engine's tint from the app's accent (page lightness + 0.10 in dark, − 0.06 in light): a little more coloured than Xiox's, much quieter than today's Vivid one. Weight 600; **the bar stays** (R1 unchanged) | (a) |
| Second line of a chosen row | Steps up to the secondary text | The row's own text at 80% | Sigrid's, unchanged | = |
| Checkbox, radio, switch when on | Accent fill | Accent fill (R2) | Unchanged | = |

Accents of the apps on Imago, from `tokens.css` (the values clipped into sRGB), and the chosen row the engine's formula gives for each (computed by hand from `startOf`, Balanced tone, before its corrections):

| App | Hue | Dark accent / label | Light accent | Chosen row and its text, dark | Chosen row and its text, light |
|---|---|---|---|---|---|
| Daodan | 235 | `#6ED0FF` / `#011925` | `#006398` | `#203D4B`, `#D9EFFB` | `#D8EDFE`, `#014972` |
| Xiox | 75 | `#F2B966` / `#201301` | `#844C00` | `#47351D`, `#F7E9D6` | `#FFE5CD`, `#653900` |
| Muro | 170 | `#68DDB8` / `#001C13` | `#00714F` | `#1E4035`, `#D9F2E8` | `#CCF5E1`, `#005339` |
| Shinatama | 355 | `#FFA3C8` / `#240E17` | `#90355E` | `#4B2F3A`, `#FCE4EC` | `#FFE0EB`, `#761C48` |
| Mukade | 300 | `#D0B2FF` / `#191125` | `#674698` | `#3D344B`, `#EEE7FB` | `#EDE5FF`, `#512F7F` |

### 3.3 Borders, radii, shadows

| Trait | Xiox | Sigrid today | Proposal | Class |
|---|---|---|---|---|
| Border of fields and outline buttons | `--im-line-strong`: `#7A8396` dark, `#767E8B` light, 1px | The light divider `line` (owner, 2026-11-22): 1.36:1 dark, 1.30:1 light | The control border: `#8791A6` dark, `#767E8B` light. Xiox's dark `#7A8396` gives 2.97:1 on a chosen row with Daodan's and Muro's accents, so the dark value is one step lighter. The engine's own derived border (`#626B7B` dark, `#87898D` light) gives 2.1 to 2.2:1 on a chosen row in dark and 2.9:1 in light, so the preset must state its border (H4) | (b) H3, H4 |
| Border of checkbox, radio | `line-strong`, 1.5px | `input`, 1px, 3:1 | Sigrid's, with the value above | (a) |
| Radii | chip 4, control 6, sheet 10 | `sharp` 2/4/6 | `shape: 'soft'` = 4/6/10, a shape R7 already names; `radii.chip: 4` for badges | (a) |
| Flat surfaces | Sheet and panels have a hairline and no shadow | The same (design laws: «Lines and space, not boxes») | Unchanged | = |
| What floats | Border **and** shadow `0 18px 50px` | Shadow with a 1px ring, never a border (R4) | Sigrid's elevation, unchanged; only its colours follow the surfaces | = |
| Glass | Optional acrylic | Forbidden | Not taken | = |

### 3.4 Type

| Trait | Xiox | Sigrid today | Proposal | Class |
|---|---|---|---|---|
| Family | Segoe UI Variable; Cascadia Mono for keys | IBM Plex Sans; system monospace | Sigrid's fonts | = |
| Sizes | 11 micro, 12 meta, 13 body, 14 title, 18 display | 12, 13, 14 body, 16, 18, 20, 24 | Sigrid's scale: body stays 14px | = |
| Weights | 400, 500, 600, 700 for what is chosen | 400, 500, 600 (R7) | Sigrid's: 600 is the heaviest | = |
| Group headings | Plain, sentence case | 12px, 600, tracked capitals | Sigrid's | = |

### 3.5 Measures

| Trait | Xiox | Sigrid today (normal) | Proposal | Class |
|---|---|---|---|---|
| Control heights | 32, small 24 | 36 / 32 / 28 | Density `compact`: 32 / 28 / 24 | (a) |
| Row | 32 one line, 44 two lines | 40 | `compact`: 32, two lines grow with their text | (a) |
| Table row | 36 | row height | `compact` | (a) |
| Title bar | 46 | `control-sm` + 16 = 48 | `compact`: 28 + 16 = 44 | (a) |
| Status strip | 40 | `control-sm` = 32 | `compact`: 28, taller when it holds a badge | (c) |
| Footer | 30 | `control-xs` = 28 | `compact`: 24 | (c) |
| Sidebar, inspector | 232, 300 (360 wide) | set by the app | Imago passes its widths | (c) |
| Touch | Targets of at least 24px | 44px floor with a coarse pointer | Sigrid's 44px floor, unchanged | = |

Item 05 of the port said «Daodan uses Sigrid's normal density». The preset reverses that for every Imago app; it is
question 4.

### 3.6 Components

| Component | Xiox | Sigrid today | Proposal | Class |
|---|---|---|---|---|
| Badge | 20px high, radius 4, 12px, weight 600. Neutral: `#303B4D` / `#B4BECF`. With a tone: text in the tone, ground = tone at 14% over the sheet, and a 6px dot | `Badge`: 20px, radius `md`, 12px, weight 500; variants default, secondary, destructive, outline, ghost, link. No status tones, no dot | New prop `tone`: `success`, `warning`, `danger`, `info`. It draws the status colour on its soft ground and a 6px dot before the word. Colours: Sigrid's `STATUS` pairs; `info` is new. Neutral stays `secondary` | (b) H2 |
| Count | 18px pill, tabular | `Count`, a pill on a navigation row (R5) | Unchanged | = |
| Kbd | Cap 18px high, 1px hairline, radius 4, 11px monospace 500, muted. In a primary button: the button's colour, border at 35% | Plain muted 12px text (R5) | Under the preset: cap 20px high, least width 20px, 5px side padding, 1px `line` border, radius `sm`, 12px monospace 500, muted. In a filled button: the label's colour, border at 35%. Hidden on a phone as today | (b) H1 |
| Input, select | 32px, radius 6, strong border, field fill; focus = accent border and 2px ring 1px outside | Control height, radius `md`, light divider, no fill; focus = 2px ring on the border | Sigrid's form with the control border (H3); focus unchanged | (b) H3 |
| Checkbox | 16px, radius 4, 1.5px border | 18px, radius `sm`, 1px `input` border | Sigrid's; radius becomes 4 with `soft` | (a) |
| Switch | 32×18 | 40×20 | Sigrid's | = |
| Tabs in the title bar | 2px underline in the accent, weight 700, no fill | `ToolbarTab`: 2px underline in the primary, weight 600 | Unchanged: Sigrid already draws it | = |
| Segmented choice | Track with a hairline; chosen = selection tint and an accent border | `ToggleGroup`: raised thumb with `xs` elevation | Sigrid's | = |
| Note | Tone at 10% and a border of the tone at 50%, radius 10 | Soft status ground, no border, radius `lg` | Sigrid's; radius becomes 10 with `soft` | (a) |
| Toast | Float with border and shadow | Inverted, `lg` elevation, stack of ten (R12) | Sigrid's | = |
| Card on a canvas | Hairline | `Card` raised with `xs` elevation | Sigrid's; in dark its inner ring reads as Xiox's hairline | (a) |
| Icons | Imago's own set | Lucide, stroke 1.75, 16 and 14px (R6) | Sigrid's | = |
| Focus ring | 2px, accent text colour, 2px off | The same (R8) | Unchanged | = |
| Motion | 120 and 180ms, `cubic-bezier(0.16, 1, 0.3, 1)`; a looping spinner | 100, 150, 200ms, Fluent curves, only after a gesture, no spinner | Sigrid's | = |

### 3.7 The shell (Imago composes it with Sigrid's parts)

| Part | Xiox | Sigrid part | Class |
|---|---|---|---|
| Frame | Sheet on the ground, one rounded corner, hairline on two sides | `AppShell frame="sheet" desktop`: already Xiox's frame | (c) |
| Title bar | Mark (22px square in the accent with the initial), name, view tabs, «Commands» with its key, window buttons | `TitleBar`, `ToolbarBrand`, `ToolbarTabs`, `ToolbarButton` with `shortcut`, `WindowControls` | (c) |
| Status strip | A badge with the state, a sentence, facts at the end | `AppShell status` with a `Badge tone` | (c), with H2 |
| Panel | Title, count, tools row | `Panel` (`title`, `subtitle`, `actions`, `tools`) | (c) |
| Inspector | Title with a state badge, name and value pairs, two buttons at the foot | `Inspector` with `DescriptionList` and `footer` | (c) |
| Actions bar | Outline button and the one primary, each with its key | `AppShell actions` | (c) |
| Footer of keys | A state on the left, keys with their words on the right | `AppShell footer` with `Shortcut` | (c), with H1 |
| Commands, palette, theme choice, notices | Imago's | `CommandPalette`, `scheme-commands`, toasts | (c) |

## 4. How it maps to the theme engine

### (a) What Imago's preset sets today, with no change to Sigrid

One function in Imago builds the app's `ThemeDef` from its hue, as `colorTheme` does from a colour:

```ts
// Imago, a sketch. The two accents of each app are the hex values of Imago's tokens.css, passed as written
// (Sigrid's toHex maps into sRGB another way and would give slightly different colours).
const dark = '#6ed0ff'   // Daodan; Xiox #f2b966, Muro #68ddb8, Shinatama #ffa3c8, Mukade #d0b2ff
const light = '#006398'  // Daodan; Xiox #844c00, Muro #00714f, Shinatama #90355e, Mukade #674698
const h = 235            // the app's hue
const theme: ThemeDef = {
  id, label, hue: 80, chroma: 0, accent: [0.12, h], sidebar: 'tenue', palette: 'crisp',
  shape: 'soft',
  radii: { sm: 4, md: 6, lg: 10, xl: 10, chip: 4 },
  surfaces: {
    dark:  { paper: '#1a202c', sidebar: '#12161e', raised: '#232834', line: '#2a3240', ink: '#e8ecf3', accent: dark,  fill: dark,  input: '#8791a6' /* H4 */ },
    light: { paper: '#ffffff', sidebar: '#f6f7f9', raised: '#ffffff', line: '#e3e6ea', ink: '#111827', accent: light, fill: light, input: '#767e8b' /* H4 */ },
  },
}
applyTheme(root, { theme, scheme: stored ?? 'dark', tone: { intensity: 'theme', light: 'theme' } })
applyDensity(root, compact)   // the compact preset of src/density.ts; the exact call was not checked
```

Variables this writes on the root (the names are Sigrid's, the same for every theme):

- Set directly: `--color-paper`, `--color-background`, `--color-sidebar-paper`, `--color-paper-2`, `--color-raised`,
  `--color-popover`, `--color-line`, `--color-border`, `--color-ink`, `--color-foreground`, `--color-accent`,
  `--color-ring`, `--color-primary`.
- Derived by the engine from them: `--color-ink-soft`, `--color-ink-mute`, `--color-muted-foreground`,
  `--color-selected`, `--color-selected-ink`, `--color-sidebar-selected`, `--color-accent-soft`,
  `--color-accent-hover`, `--color-primary-foreground`, the sidebar inks, the eighteen mark colours, `--elevation-*`.
- Shape: `--radius-sm: 4px`, `--radius-md: 6px`, `--radius-lg: 10px`, `--radius-xl: 10px`, `--radius-button: 6px`,
  `--radius-chip: 4px`.
- Density: `--density-control-md: 32px`, `-sm: 28px`, `-xs: 24px`, `--density-pad-*: 10/8/6px`,
  `--density-row-height: 32px`, `--density-row-pad: 4px`.
- Attributes: `data-scheme="dark"` by default, `data-density="compact"`.

First paint: `theme.css` paints the gray baseline and follows the system's scheme. Imago ships the preset's variables
for both schemes as its own static block (the output of `themeVariables`) and sets `data-scheme` before the first
frame, so a window never flashes gray or light.

The accent of each app stays the app's: the preset fixes lightness and chroma and takes the hue from the app. Xiox's
amber is Xiox's. The surfaces are the suite's.

### (b) New hooks in Sigrid, each off by default

| Hook | What it is | Default | Who is touched |
|---|---|---|---|
| H1 Boxed keys | `ThemeDef.keys?: 'plain' \| 'boxed'`, written by `applyTheme` as `data-keys` on the root (as `data-sidebar` is today). `Kbd` draws the cap under `[data-keys="boxed"]` | `plain` | Only apps whose theme asks for it |
| H2 Badge tone | `Badge` prop `tone?: 'success' \| 'warning' \| 'danger' \| 'info'`: status text on its soft ground and a 6px dot. Two new status tokens: `info` `#9DB8EA` on `info-soft` `#2C3547` (dark), `#2B4A80` on `#E1E6ED` (light) | no tone | Only where an app writes `tone` |
| H3 Control borders | `ThemeDef.controls?: 'divider' \| 'strong'`, written as `data-controls`. With `strong`, `FIELD_SURFACE` and the outline button take `--color-input` instead of `--color-line` | `divider` | Only apps whose theme asks for it |
| H4 Stated control border | `Surfaces.input?: string`, so a curated palette states its control border (`#8791A6`, `#767E8B`); the engine still corrects it to 3:1 on its backgrounds. Without it the engine derives one from the line (lightness 0.525 / 0.63) and checks it on the page, the sidebar and the sheets, not on a chosen row | absent | **Required by the preset**: without it a checkbox in a chosen row is under 3:1, as it is in Sigrid today (2.21 dark, 2.39 light) |

Each hook needs its row in `docs/component-inventory.md`, its words in `DESIGN.md` and its tests, as Sigrid's rules ask.

### (c) What Imago composes

Section 3.7. No Sigrid change: the parts exist. Imago chooses the default scheme (dark), keeps the person's choice,
and offers light, dark and the system's as commands (item 05, already decided).

## 5. Rule changes the owner must approve

Listed apart, as asked. All four can be scoped to the preset: Sigrid's defaults, and so Ethel and Qamille, keep the
rule as written.

| # | Rule today | Change | Scoped to the preset? |
|---|---|---|---|
| 1 | **R5**: «key hints are plain 12px text». Must-avoid: «Key hints drawn as boxes». `design-laws.md`: «Keys as words… never a boxed cap» | A theme may ask for boxed caps (H1). The three texts gain the exception; plain stays the default | Yes: `data-keys="boxed"` |
| 2 | Preserve (owner, 2026-11-22): «fields and outline buttons use the light divider»; the `Control` section of `DESIGN.md` | A theme may ask for the 3:1 control border on fields and outline buttons (H3) | Yes: `data-controls="strong"` |
| 3 | **R11**: «the default tone is Vivid» | The preset passes the Balanced tone, so the accent is exactly Xiox's `0.82 0.12` and `0.47 0.13`. Vivid multiplies its chroma by 1.7 | Yes: Imago passes `tone` in its `ThemePick`; no Sigrid code |
| 4 | `DESIGN.md` intent: light and dark, the first paint follows the system | Imago's apps open dark until the person chooses | Yes: Imago's choice; no Sigrid code |

Additions that are not rule changes but must be written in `DESIGN.md`: the `info` and `info-soft` status tokens, the
`tone` of `Badge` with its 6px dot (`x-zsd.icons` has only the 8px dot of R10).

Rules that do **not** change:

- **R1**: the chosen row keeps tint, stronger text and the accent bar. Xiox has no bar; question 2 asks.
- **R2**: the accent still means «act here» or «this is on». A status badge uses a status colour, not the accent.
- **R3**: one solid primary, a solid red to delete.
- **R4**: a border or a shadow, never both. Xiox's floats have both; not taken.
- **R6**: Lucide.
- **R7**: `soft` radii and `compact` heights are values R7 already names; weights stay 400, 500, 600.
- **R8**, **R9**: focus ring and accent text; see the numbers below.
- **R10**: data colours stay 8px dots. A status tone is a meaning, not a colour the person gave, and it always comes
  with a word.
- **R12**, **R13**, **R14**: untouched.

## 6. Contrast

WCAG 2 relative luminance, ratio `(L1 + 0.05) / (L2 + 0.05)`. Text needs 4.5:1, interface parts 3:1.

The values are the ones `comparison.html` draws: the surfaces, the ink, the accents and the control border are stated
by the preset; the secondary text, the muted text and the chosen row are the engine's formulas computed by hand. The
muted text of the dark scheme was lightened until it reached 4.55:1 on the chosen row, as the engine does (it checks
the muted text on every background and on the selection, with its own small margin).

### Pairs that do not depend on the accent

| Pair | Dark | Ratio | Light | Ratio | Needs |
|---|---|---|---|---|---|
| Text on sheet | `#E8ECF3` on `#1A202C` | 13.77 | `#111827` on `#FFFFFF` | 17.74 | 4.5 |
| Text on ground | on `#12161E` | 15.29 | on `#F6F7F9` | 16.55 | 4.5 |
| Text on raised | on `#232834` | 12.44 | on `#FFFFFF` | 17.74 | 4.5 |
| Secondary text on sheet | `#BABEC5` | 8.75 | `#3A4254` | 10.06 | 4.5 |
| Secondary text on ground | | 9.71 | | 9.39 | 4.5 |
| Badge neutral: text on the ink at 6% | `#E8ECF3` on `#262C38` | 11.9 | `#111827` on `#F1F1F2` | 15.7 | 4.5 |
| Badge success: word and dot | `#7FD3A0` on `#1C3326` | 7.56 | `#1C6B3F` on `#EEF8F1` | 6.00 | 4.5 |
| Badge warning | `#F0B85A` on `#3A2C12` | 7.56 | `#855000` on `#FDF4E3` | 6.11 | 4.5 |
| Badge danger | `#FF9A8D` on `#3D2420` | 6.97 | `#AD2A1E` on `#FEF1EF` | 6.09 | 4.5 |
| Badge info (new) | `#9DB8EA` on `#2C3547` | 6.14 | `#2B4A80` on `#E1E6ED` | 6.99 | 4.5 |
| Note: text on the warning ground | `#E8ECF3` on `#3A2C12` | 11.44 | `#111827` on `#FDF4E3` | 16.24 | 4.5 |
| Note: text on the success / error ground | | 11.43 / 12.04 | | 16.33 / 16.09 | 4.5 |
| Toast (inverted) | `#1A202C` on `#E8ECF3` | 13.77 | `#FFFFFF` on `#111827` | 17.74 | 4.5 |
| Control border on sheet | `#8791A6` | 5.15 | `#767E8B` | 4.10 | 3 |
| Control border on ground | | 5.72 | | 3.82 | 3 |
| Control border on raised | | 4.65 | | 4.10 | 3 |
| Hairline and key-cap border on sheet | `#2A3240` | 1.27 | `#E3E6EA` | 1.25 | none |
| Hairline and key-cap border on ground | | 1.41 | | 1.17 | none |

The hairline is decorative and under 3:1 by design, as Sigrid's `line` is today (1.36 and 1.30). The key cap's border
is decorative too: the key is read by its letter, which is the muted text below. No control is told only by a
hairline: with H3 fields and outline buttons take the control border.

### Pairs that depend on the app's accent (the least and the most over the five apps)

The dark muted text depends on the app because the engine fits it to the app's chosen row: `#A1A5AB` for Daodan and
Muro, `#9EA2A8` for Xiox, Shinatama and Mukade. The light one is `#5A6376` for all.

| Pair | Dark, least – most | Light, least – most | Needs |
|---|---|---|---|
| Label on the primary button | 9.85 (Shinatama) – 10.74 (Muro) | 6.04 (Muro) – 7.35 (Shinatama) | 4.5 |
| Accent as text on sheet (R9) | 8.80 – 9.81 | 6.04 – 7.35 | 4.5 |
| Accent as text on ground (R9) | 9.77 – 10.89 | 5.64 (Muro) – 6.86 | 4.5 |
| Muted text and key letter on sheet | 6.36 – 6.59 | 6.03 | 4.5 |
| Muted text and key letter on ground | 7.06 – 7.32 | 5.63 | 4.5 |
| Muted text on raised | 5.75 – 5.96 | 6.03 | 4.5 |
| Muted text on a hovered row, sheet / ground | 5.31 / 5.99 or more | 5.44 / 5.10 | 4.5 |
| Text of a chosen row on its tint | 9.66 (Daodan) – 9.87 | 7.71 (Muro) – 8.43 | 4.5 |
| Second line of a chosen row (the row's text at 80%, as today) | 6.81 – 6.98 | 4.79 (Muro) – 5.33 | 4.5 |
| Secondary text on a chosen row | 6.12 – 6.37 | 8.20 – 8.49 | 4.5 |
| Muted text on a chosen row | **4.56** (Xiox) – 4.64 | 4.92 (Shinatama) – 5.09 | 4.5 |
| Focus ring on sheet / ground (R8) | 8.80 / 9.77 or more | 6.04 / 5.64 or more | 3 |
| Focus ring and selection bar on a chosen row | 6.41 – 6.86 | 5.10 (Muro) – 5.99 | 3 |
| Control border on a chosen row (with H4) | 3.60 (Muro) – 3.75 | **3.34** (Shinatama) – 3.46 | 3 |

Worst text pair: muted text on a chosen row, dark: **4.56:1** in this computation. That number is the engine's floor,
not a property of the palette: the engine moves the muted text until 4.5:1 holds there, so the real value is 4.5:1 plus
its margin. Worst interface pair that must hold: the control border on a chosen row, light, Shinatama's accent:
**3.34:1**. Nothing that must hold fails, given H4.

Without H4 the control border the engine derives is `#626B7B` in dark and `#87898D` in light: 3.04:1 on the sheet,
2.74:1 on raised before the engine corrects it there, and 2.12 to 2.21:1 on a chosen row in dark (2.86 to 2.96:1 in
light), which the engine does not check. That is why H4 is required. Xiox's own dark border `#7A8396` was not taken
either: on Xiox's own selection it gives 2.97:1 with Daodan's accent.

### Sigrid today, for comparison (Daodan)

| Pair | Dark (computed) | Light (measured) | Needs |
|---|---|---|---|
| Text on sheet | 13.11 | 17.49 | 4.5 |
| Muted text on sheet / ground | 5.57 / 6.10 | 5.81 / 4.99 | 4.5 |
| Text on a chosen row | 10.06 | 6.53 | 4.5 |
| Label on the primary button | 5.58 | 9.28 | 4.5 |
| Accent as text on sheet | 9.02 | 6.27 | 4.5 |
| Border of fields and outline buttons (`line`) | 1.36 | 1.30 | 3 not reached, by the owner's choice of 2026-11-22 |
| Border of checkbox and radio (`input`) on sheet | 3.08 | 3.38 | 3 |
| Border of checkbox and radio on a chosen row | 2.21 | 2.39 | 3 not reached |

## 7. What does not change

- Accessibility: every threshold above, the focus ring on every control (R8), state never told by colour alone,
  screen-reader words, forced colours, the skip link.
- Touch: 44px for every control and row with a coarse pointer, at every density. Key hints hidden on a phone.
- Reduced motion: states change at once; no loop except loading skeletons; no spinner.
- One solid primary per screen (R3).
- Density stays the person's choice where an app offers it: the preset only changes what an Imago app starts with.
- Sigrid's fonts, type scale, icon set, elevation, toasts, motion.
- Sigrid's gray baseline, `colorTheme`, and every default of every component.

## 8. Risk for the apps

| App | Uses Imago? | What changes | Risk |
|---|---|---|---|
| Ethel | No | Nothing. The hooks are off by default | Only that of adding the hooks to Sigrid: its tests must stay green |
| Qamille | No | Nothing. It keeps its violet theme, its normal density and its plain keys | The same |
| Daodan | Yes | Surfaces, dark by default, compact density, soft radii, boxed keys, toned badges, stronger control borders. Its accent stays hue 235; in light it is the same `#006398` it passes today | Medium. Its graph (`GraphCanvas`) reads Sigrid's tokens, so cards and edges follow; the layout tests that count pixels of a 40px row or a 36px control must be rewritten. The Viewer's built pages change and must be taken again from CI |
| Muro | Yes | The same; accent hue 170 | Medium. Its light accent `#00714F` gives the lowest light ratios (5.64 as text on the ground, 4.79 for the second line of a chosen row): they pass |
| Xiox, Shinatama, Mukade | Yes | The same; their own hues | Low for Xiox (it is the reference). Shinatama's and Mukade's screens were drawn for Imago's own CSS: their port to Sigrid is the larger work, and it is not part of this proposal |

Risks of the proposal itself:

- The engine was not run. The chosen row, the secondary and the muted text are its formulas computed by hand; its
  corrections may move them by a few units. Xiox's own, quieter selection and its bluer muted text are not reachable
  today: if the owner wants them exact, H4 is the way, extended to `mute` and `selected`.
- A pure white page in light: `colorTheme` keeps white for the sheets only, on a near-white page. With the preset the
  page is white and a raised card on it is told by its shadow ring alone.
- Balanced tone: the three tone presets still work; an Imago app that offers the tone as a choice starts on Balanced.
- Compact density with 14px Plex in a 32px row leaves 6px above and below a single line. It is Sigrid's own compact
  preset, already tested there.

## 9. What was not done

- Nothing was built, run or tested: the engine's real output, the gallery and the contrast tests wait for CI.
- `comparison.html` was opened in a browser, once in each scheme, to see that it draws; it is a static drawing, not
  Sigrid's components.
- The Marionette coordinator's plan and record commands were not run: they write a `.marionette` folder outside this
  folder. Its guidance on a look direction with a brand reference and on contrast was followed by reading.
