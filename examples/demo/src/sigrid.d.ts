// Typed command and cue registries for the Imago demo (`SigridCommands`, `SigridCues` module augmentation).
// Gives compile-time autocomplete and typo checks on `useCommand`, `<Button command cue />`, `<Count cue />`,
// `<AppWindow hints />`, `useInteractionCue` and `useInteraction().cue`.
declare module '@acaprino/sigrid' {
  interface SigridCommands {
    'demo.add': true;
    'demo.check': true;
    'demo.close': true;
    'demo.mend': true;
    'demo.studio': true;
    'studio.archive': true;
    'studio.sync': true;
    'studio.fail': true;
    'imago.search': true;
    'imago.sidebar': true;
    'imago.glass': true;
    [viewCommand: `imago.view.${string}`]: true;
  }

  interface SigridCues {
    'studio-archive': true;
  }
}

export {};
