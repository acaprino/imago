// What makes an app of the suite that app: its name, its one colour, its words and where it keeps the person's choices.
import type { ThemeDef, WordsOverride } from '@acaprino/sigrid';
import { shellTheme } from './preset.js';
import type { ShellWords } from './words.js';

export interface AppDefinition {
  /** Its id, in lower case: the folder of `icons/` when the package has one for it. */
  id: string;
  /** Its name, as the title bar writes it. */
  name: string;
  /** The language of its words, for the page (`it`, `en`). */
  lang: string;
  /** Its one colour, as `#rrggbb`. It gives the app its hue; the theme is the suite's, light and dark. */
  accent: string;
  /**
   * Its colour of attention: the second colour, for what asks for attention now and is neither the action nor a status
   * (what is not read yet, what is due today). Sigrid's engine works it out from the accent by its place on the colour
   * wheel and holds its contrast. The spot is complementary by default. `quiet` uses the analogous spot. `balanced` and
   * `loud` use the complementary spot. Pass `#rrggbb` to choose a colour, or `none` to use one colour.
   */
  spot?: 'quiet' | 'balanced' | 'loud' | 'none' | (string & {});
  /** The words in its language: Sigrid's, and the shell's. Absent: English. */
  words?: { sigrid?: WordsOverride; shell?: Partial<ShellWords> };
  /** The keys of the browser's storage for the scheme (light, dark or the system's), for the zoom and for the collapsed sidebar. */
  storage: { scheme: string; zoom: string; sidebar: string };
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

/** An app, with the theme computed from its colour. */
export interface App extends AppDefinition {
  readonly theme: ThemeDef;
}

/** The definition of an app, checked, with its theme. */
export function defineApp(app: AppDefinition): App {
  if (!/^#[0-9a-f]{6}$/i.test(app.accent)) throw new Error(`the accent of ${app.id} is ${app.accent}, not a colour as #rrggbb`);
  if (app.spot !== undefined && !/^(quiet|balanced|loud|none|#[0-9a-f]{6})$/i.test(app.spot)) throw new Error(`the spot of ${app.id} is ${app.spot}, not quiet, balanced, loud, none or a colour as #rrggbb`);
  if (app.ownKeysIn !== undefined && !app.ownKeysIn.trim()) throw new Error(`ownKeysIn of ${app.id} is empty: give a selector, or leave it out`);
  return { ...app, theme: shellTheme(app) };
}
