// The suite uses Sigrid's desktop preset with the system face and generated slate surfaces.
// Sigrid owns the palette, shapes, density, typography, regional tints and sounds.
import {
  DREAMDIVER_THEME, extendTheme, isAccentColor, isColorHarmony, isThemePresetId, profileMotion,
  spotOf, SYSTEM_FONT, themePresetById, themeSpec, TONE_PRESETS, type ColorHarmony, type ThemeDef,
  type ThemePreset, type ThemePresetId, type TonePreset,
} from '@acaprino/sigrid';
import type { KeptMotion, KeptMotionOptions, SchemeCommandsOptions } from '@acaprino/sigrid/assemblies';

export interface Appearance {
  accent: string;
  spot?: string;
  preset?: ThemePresetId;
  harmony?: ColorHarmony;
  tone?: TonePreset;
}

export type LookChange = { accent?: string; spot?: string | null; preset?: ThemePresetId | null; harmony?: ColorHarmony | null; tone?: TonePreset | null };

// An explicit ground asks Sigrid to generate both ladders, including the translucent surfaces for acrylic.
// The suite keeps its sheet, title bar and keyboard navigation with every preset.
const SUITE = extendTheme(DREAMDIVER_THEME, {
  font: SYSTEM_FONT.id,
  heading: null,
  ground: DREAMDIVER_THEME.look.ground,
});

const validSpot = (value: string) => isAccentColor(value) || (typeof value === 'string' && /^(quiet|balanced|loud|none)$/i.test(value));

export function checkAppearance(app: Appearance & { id: string }): void {
  if (!isAccentColor(app.accent)) throw new Error(`the accent of ${app.id} is ${app.accent}, not a colour as #rrggbb`);
  if (app.spot !== undefined && !validSpot(app.spot)) throw new Error(`the spot of ${app.id} is ${app.spot}, not quiet, balanced, loud, none or a colour as #rrggbb`);
  if (app.preset !== undefined && !isThemePresetId(app.preset)) throw new Error(`unknown preset of ${app.id}: ${app.preset}`);
  if (app.harmony !== undefined && !isColorHarmony(app.harmony)) throw new Error(`unknown harmony of ${app.id}: ${app.harmony}`);
  if (app.tone !== undefined && !TONE_PRESETS.includes(app.tone)) throw new Error(`unknown tone of ${app.id}: ${app.tone}`);
}

export function appearanceOf({ accent, spot, preset, harmony, tone }: Appearance): Appearance {
  return { accent: accent.toLowerCase(), spot: spot?.toLowerCase(), preset, harmony, tone };
}

/** A picker can send incomplete values. Keep the last valid choice for each field until its replacement is complete. */
export function changeAppearance(now: Appearance, next: LookChange): Appearance {
  return {
    accent: isAccentColor(next.accent) ? next.accent.toLowerCase() : now.accent,
    spot: next.spot === null ? undefined : next.spot !== undefined && validSpot(next.spot) ? next.spot.toLowerCase() : now.spot,
    preset: next.preset === null ? undefined : isThemePresetId(next.preset) ? next.preset : now.preset,
    harmony: next.harmony === null ? undefined : isColorHarmony(next.harmony) ? next.harmony : now.harmony,
    tone: next.tone === null ? undefined : next.tone && TONE_PRESETS.includes(next.tone) ? next.tone : now.tone,
  };
}

function spotColor({ accent, spot }: Appearance): string | null | undefined {
  switch (spot?.toLowerCase()) {
    case 'quiet': return spotOf({ color: accent, harmony: 'analogous' });
    case 'balanced':
    case 'loud': return spotOf({ color: accent, harmony: 'complementary' });
    case 'none': return null;
    default: return spot?.toLowerCase();
  }
}

/** Keep the app's identity and brand when changing preset. Derive named spots again whenever the seed changes. */
export function shellPreset(app: { id: string; name: string }, look: Appearance): ThemePreset {
  const base = look.preset ? themePresetById(look.preset) : SUITE;
  // The quiet chrome in Sigrid 0.0.34 draws checkboxes and segments at 3px and navigation at 4px.
  // Match its smallest control while preserving Ashfall's larger corners and chip and button sizes.
  const radii = base.look.chrome === 'quiet' && base.look.radii ? { ...base.look.radii, sm: 3 } : base.look.radii;
  const preset = extendTheme(base, {
    look: { radii },
    id: app.id, label: app.name, color: look.accent, spot: spotColor(look),
    harmony: look.harmony, tone: look.tone,
  });
  return { ...preset, frame: SUITE.frame };
}

/** The public palette stays a ThemeDef, so existing consumers can still read its surfaces. */
export function shellTheme(app: Appearance & { id: string; name: string }): ThemeDef {
  return themeSpec(shellPreset(app, app));
}

/** The preset applied before paint and on every scheme change. Never let a preset replace the person's motion. */
export function lookOf(key: string, preset: ThemePreset, motion: KeptMotion, glass: boolean, secondary: boolean): SchemeCommandsOptions {
  const material = secondary ? 'clear' : glass ? 'glass' : 'solid';
  return { storageKey: key, theme: extendTheme(preset, { look: { material }, motion: { ease: motion.ease, pace: motion.pace } }) };
}

/** How the suite moves until the person chooses. */
export const SHELL_MOTION: KeptMotion = { enabled: true, ...SUITE.motion, settings: profileMotion(SUITE.tone) };

export const motionOf = (app: { storage: { motion: string } }): KeptMotionOptions => ({ storageKey: app.storage.motion, defaultEnabled: true });

/** Seed only an empty key. Every subsequent start, including a secondary window, respects the saved choice. */
export function keepShellMotion(key: string, preset: ThemePreset): void {
  try {
    if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify({ ...SHELL_MOTION, ...preset.motion }));
  } catch {
    // Sigrid keeps a choice made without storage in memory for this page.
  }
}

/** The accent of an app in each scheme before Sigrid holds the contrast. */
export function accentsOf(accent: string): { dark: string; light: string } {
  const { surfaces } = shellTheme({ id: 'accent', name: 'accent', accent });
  return { dark: surfaces!.dark.accent, light: surfaces!.light.accent };
}
