// The words the shell says by itself, besides Sigrid's, in the languages Sigrid speaks: an app names its language in
// `defineApp` and translates nothing. What it gives of its own in `words.shell` takes the place of the shell's.
import { WORDS_BY_LANGUAGE, type SigridLanguage } from '@acaprino/sigrid';

export interface ShellWords {
  /** The name of the views, and of their group in the palette. */
  views: string;
  /** The command on Ctrl+F, and what is said where the view has no search. */
  search: string;
  noSearch: string;
  /** The key F6, in the foot. */
  nextRegion: string;
  /** A screen that failed while it was drawn, and the button that draws it again. */
  screenFailed: string;
  retry: string;
  /** The button of the title bar that draws the other scheme, in the dark scheme and in the light one. */
  toLight: string;
  toDark: string;
  /** The command of the look that makes the window glass: Windows' acrylic behind the page. */
  glass: string;
  /** A window that did not do what the person asked (`minimize`, `toggleMaximize`, `close`, `setZoom`), and why. */
  windowFailed: (call: string, cause: string) => string;
  /** An undo that failed, named by what it would have taken back, and the button of its notice that tries it again. */
  undoFailed: (label: string) => string;
  retryUndo: string;
  /** Shown on the first Android Back press at the root before exiting on a second press. */
  backToExit: string;
}

export const SHELL_WORDS: ShellWords = {
  views: 'Views',
  search: 'Search in this view',
  noSearch: 'This view has no search.',
  nextRegion: 'Next region',
  screenFailed: 'This screen could not be shown',
  retry: 'Try again',
  toLight: 'Switch to light',
  toDark: 'Switch to dark',
  glass: 'Glass',
  windowFailed: (call, cause) => `The window did not answer (${call}): ${cause}`,
  undoFailed: (label) => `Could not undo: ${label}`,
  retryUndo: 'Retry undo',
  backToExit: 'Press back again to exit',
};

const ITALIAN_SHELL_WORDS: ShellWords = {
  views: 'Viste',
  search: 'Cerca in questa vista',
  noSearch: 'Questa vista non ha una ricerca.',
  nextRegion: 'Regione successiva',
  screenFailed: 'Impossibile mostrare questa schermata',
  retry: 'Riprova',
  toLight: 'Passa al tema chiaro',
  toDark: 'Passa al tema scuro',
  glass: 'Vetro',
  windowFailed: (call, cause) => `La finestra non ha risposto (${call}): ${cause}`,
  undoFailed: (label) => `Impossibile annullare: ${label}`,
  retryUndo: 'Riprova ad annullare',
  backToExit: 'Premi di nuovo indietro per uscire',
};

/** The shell's words in each language Sigrid speaks. */
const SHELL_WORDS_BY_LANGUAGE: Readonly<Record<SigridLanguage, ShellWords>> = { en: SHELL_WORDS, it: ITALIAN_SHELL_WORDS };

/** The language of Sigrid's an app's `lang` names (`it`, `it-IT`); English for one Sigrid does not speak. */
export function languageOf(lang: string): SigridLanguage {
  const primary = lang.trim().toLowerCase().split('-')[0]!;
  return Object.hasOwn(WORDS_BY_LANGUAGE, primary) ? (primary as SigridLanguage) : 'en';
}

/** The shell's words in the app's language. */
export const shellWords = (lang: string): ShellWords => SHELL_WORDS_BY_LANGUAGE[languageOf(lang)];
