// What makes an app of the suite that app: its name, its one colour, its words and where it keeps the person's choices.
import type { ColorHarmony, ThemeDef, ThemePresetId, TonePreset, WordsOverride } from '@acaprino/sigrid';
import { checkAppearance, shellTheme } from './preset.js';
import type { ShellWords } from './words.js';

export interface AppDefinition {
  /** Its id, in lower case: the folder of `icons/` when the package has one for it. */
  id: string;
  /** Its name, as the title bar writes it. */
  name: string;
  /**
   * The language of its words, for the page (`it`, `en`). Sigrid's parts and the shell speak it by themselves where Sigrid
   * speaks it (English and Italian), with its dates and numbers; another language is drawn in English, but for the app's own words.
   */
  lang: string;
  /** Its one colour, as `#rrggbb`. It gives the app its hue; the theme is the suite's, light and dark. */
  accent: string;
  /** A Sigrid preset applied inside Imago's frame. Omit for the suite's system font and slate ground. */
  preset?: ThemePresetId;
  /** Override the preset's colour-wheel harmony or vividness without changing the app's brand. */
  harmony?: ColorHarmony;
  tone?: TonePreset;
  /**
   * Its colour of attention: the second colour, for what asks for attention now and is neither the action nor a status
   * (what is not read yet, what is due today). Sigrid's engine works it out from the accent by its place on the colour
   * wheel and holds its contrast. The spot follows the preset's harmony by default. `quiet` uses the analogous spot. `balanced` and
   * `loud` use the complementary spot. Pass `#rrggbb` to choose a colour, or `none` to use one colour.
   */
  spot?: 'quiet' | 'balanced' | 'loud' | 'none' | (string & {});
  /**
   * Words of the app's own in place of Sigrid's and of the shell's, some or all. Absent: those of its language (`lang`), which
   * an app in English or Italian does not translate.
   */
  words?: { sigrid?: WordsOverride; shell?: Partial<ShellWords> };
  /**
   * The keys of the browser's storage for the scheme (light, dark or the system's), for the zoom and for the sidebar (whether
   * it is collapsed and, under the same key with `.width`, how wide the person made it), and for the person's choice of how
   * the app moves and sounds. `motion` and `sound` absent: the app's id with `.motion` and `.sound`.
   */
  storage: { scheme: string; zoom: string; sidebar: string; motion?: string; sound?: string };
  /**
   * What the app says is kept, and the app draws it in a place of its own (`useNotices`): a notice that asks for nothing does not
   * float over the page, and is heard by a screen reader. An error, and a notice with a button, float as in any app. Absent: every
   * notice floats, and none is kept.
   */
  keepNotices?: boolean;
  /**
   * A CSS selector for the places of the app that run their own keys and menu (`'.xterm, .cm-editor'`: a terminal, a code
   * editor). There the shell leaves alone the browser's keys it takes away, and the keys of the commands. The app writes the
   * selector of its engines and nothing else: what it names no longer has the shell's keys.
   */
  ownKeysIn?: string;
}

/** An app, with the theme computed from its colour and every key of its storage. */
export interface App extends AppDefinition {
  readonly theme: ThemeDef;
  readonly storage: Required<AppDefinition['storage']>;
}

/** The definition of an app, checked, with its theme. */
export function defineApp(app: AppDefinition): App {
  checkAppearance(app);
  if (app.ownKeysIn !== undefined && !app.ownKeysIn.trim()) throw new Error(`ownKeysIn of ${app.id} is empty: give a selector, or leave it out`);
  const storage = { ...app.storage, motion: app.storage.motion ?? `${app.id}.motion`, sound: app.storage.sound ?? `${app.id}.sound` };
  return { ...app, storage, theme: shellTheme(app) };
}
