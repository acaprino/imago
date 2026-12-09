// The look of the suite, after Xiox: a theme of Sigrid's engine, made from the one colour of an app. Imago computes no colour:
// it names the suite's choices (the ground's hue, the corners, the keys, the borders, the tabs) and Sigrid does the rest.
import { applyDensity, applyFont, colorTheme, DEFAULT_MOTION_SETTINGS, spotOf, SYSTEM_FONT, type ThemeDef, type ThemeTone } from '@acaprino/sigrid';
import type { KeptMotion, KeptMotionOptions } from '@acaprino/sigrid/assemblies';

// What the suite asks of Sigrid by name, beside its colours. Each is a choice Sigrid leaves off: the theme's own here, then
// the tone, then what is put on the page.
const HOOKS = {
  shape: 'soft',
  radii: { sm: 4, md: 6, lg: 10, xl: 10, chip: 4 },
  keys: 'boxed',
  tabs: 'bold',
  statusStrip: 'tall',
  material: 'solid',
} satisfies Partial<ThemeDef>;

/** The tone as the colours are written: Sigrid's default one would make them more saturated. */
export const SHELL_TONE: ThemeTone = { intensity: 'theme', light: 'theme' };

/**
 * How the suite moves until the person chooses: Sigrid's Calm preset with Fluent curves at 90% of Sigrid's durations.
 * It is the start of a choice that is the person's, kept between starts (Sigrid's `useKeptMotion`).
 */
export const SHELL_MOTION: KeptMotion = { enabled: true, ease: 'fluent', pace: 0.9, settings: { ...DEFAULT_MOTION_SETTINGS, preset: 'calm' } };

/** Where the person's choice of motion is kept, as Sigrid's hooks of it are asked: the app moves until the person says otherwise. */
export const motionOf = (app: { storage: { motion: string } }): KeptMotionOptions => ({ storageKey: app.storage.motion, defaultEnabled: true });

/**
 * Keeps the suite's motion as the choice under `key` where nothing is kept yet, so that Sigrid's kept motion starts from it
 * and the person's own choice, once made, takes its place.
 * shortcut: a browser that gives no storage at all starts from Sigrid's own motion, at Sigrid's pace; until Sigrid's kept
 * motion takes the start of an app.
 */
export function keepShellMotion(key: string): void {
  try {
    if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify(SHELL_MOTION));
  } catch {
    // No storage here.
  }
}

/** Puts on the page what is not the theme's. The bold tabs are at 700, which the system's font has and Sigrid's do not. */
export function dress(root: HTMLElement): void {
  applyDensity(root, 'compact');
  applyFont(root, SYSTEM_FONT.id);
}

/**
 * The ground of the suite: its hue tints the grays of every app (a slate, after Xiox's window), a breath in light and more in
 * dark. Only its hue counts: Sigrid's engine makes the grays.
 */
// design-check-ignore-next-line color-value: the hue of the suite's ground, which Sigrid's engine turns into its grays
const GROUND = '#1a202c';
const SPOT_HARMONY = 'complementary';

/**
 * The theme of an app, from its one colour. Sigrid's engine does all of it: the accent of each scheme from the colour's hue
 * (`accentAt: 'scheme'`, so a pale and a deep shade of one colour give the same app), the grays from the suite's ground, the
 * colour of attention from the accent (or the one the app names), and every contrast. Imago only says which of Sigrid's
 * choices the suite takes.
 */
export function shellTheme({ id, name, accent, spot }: { id: string; name: string; accent: string; spot?: string | undefined }): ThemeDef {
  let spotColor: string | null | undefined = spot?.toLowerCase();
  switch (spotColor) {
    case 'quiet':
      spotColor = spotOf({ color: accent, harmony: 'analogous' });
      break;
    case 'balanced':
    case 'loud':
      spotColor = spotOf({ color: accent, harmony: SPOT_HARMONY });
      break;
    case 'none':
      spotColor = null;
      break;
  }
  return { ...colorTheme({ id, label: name, color: accent, accentAt: 'scheme', ground: GROUND, harmony: SPOT_HARMONY, spot: spotColor }), ...HOOKS };
}

/** The accent of an app in each scheme, as Sigrid's engine states it before it holds the contrast: for an app's own drawing of its colour. */
export function accentsOf(accent: string): { dark: string; light: string } {
  const { surfaces } = shellTheme({ id: 'accent', name: 'accent', accent });
  return { dark: surfaces!.dark.accent, light: surfaces!.light.accent };
}
