// The look of the suite (ts/preset.ts): Imago computes no colour. It names the suite's choices (the ground, the corners, the
// keys, the borders, the tabs, the tone) and hands an app's one colour to Sigrid's engine, whose colours and contrasts are
// Sigrid's to prove.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { colorTheme, spotOf } from '@acaprino/sigrid';
import { defineApp } from '../lib/app.js';
import { accentsOf, SHELL_TONE, shellTheme } from '../lib/preset.js';

describe('the accent', () => {
  test('defineApp refuses what is not a colour', () => {
    const app = { id: 'x', name: 'X', lang: 'en', storage: { scheme: 'x.theme', zoom: 'x.zoom', sidebar: 'x.sidebar' } };
    for (const accent of ['red', '#fff', '006398', '']) assert.throws(() => defineApp({ ...app, accent }), /#rrggbb/);
    assert.equal(defineApp({ ...app, accent: '#006398' }).theme.label, 'X');
  });

  test('defineApp carries the places that keep their own keys, and refuses an empty one', () => {
    const app = { id: 'x', name: 'X', lang: 'en', accent: '#006398', storage: { scheme: 'x.theme', zoom: 'x.zoom', sidebar: 'x.sidebar' } };
    assert.equal(defineApp(app).ownKeysIn, undefined);
    assert.equal(defineApp({ ...app, ownKeysIn: '.xterm, .cm-editor' }).ownKeysIn, '.xterm, .cm-editor');
    for (const ownKeysIn of ['', '  ']) assert.throws(() => defineApp({ ...app, ownKeysIn }), /ownKeysIn of x/);
  });
});

describe('what the preset states', () => {
  const theme = shellTheme({ id: 'daodan', name: 'Daodan', accent: '#6ed0ff' });

  test('the colours are Sigrid\'s colour theme, from the app\'s colour and the suite\'s ground; the corners, keys, tabs and tone are the suite\'s, and the borders of the controls are Sigrid\'s light ones', () => {
    const sigrid = colorTheme({ id: 'daodan', label: 'Daodan', color: '#6ed0ff', accentAt: 'scheme', ground: '#1a202c' });
    assert.deepEqual(theme.surfaces, sigrid.surfaces);
    assert.equal(theme.accent[1], sigrid.accent[1]);
    const { shape, radii, keys, controls, tabs, statusStrip } = theme;
    assert.deepEqual({ shape, radii, keys, controls, tabs, statusStrip }, { shape: 'soft', radii: { sm: 4, md: 6, lg: 10, xl: 10, chip: 4 }, keys: 'boxed', controls: undefined, tabs: 'bold', statusStrip: 'tall' });
    assert.deepEqual(SHELL_TONE, { intensity: 'theme', light: 'theme' });
    assert.deepEqual(accentsOf('#6ed0ff'), { dark: theme.surfaces!.dark.accent, light: theme.surfaces!.light.accent });
  });
});

describe('the spot', () => {
  test('the automatic spot is complementary and a custom colour overrides it', () => {
    const app = { id: 'muro', name: 'Muro', accent: '#00714f' };
    const automatic = shellTheme(app);
    assert.equal(automatic.harmony, 'complementary');
    assert.equal(automatic.spot, undefined);
    assert.equal(shellTheme({ ...app, spot: '#FF8A00' }).spot, '#ff8a00');
  });

  test('the named spots follow Sigrid\'s analogous and complementary harmonies', () => {
    const color = '#00714f';
    const app = { id: 'muro', name: 'Muro', accent: color };
    const complementary = spotOf({ color, harmony: 'complementary' });
    assert.equal(shellTheme({ ...app, spot: 'quiet' }).spot, spotOf({ color, harmony: 'analogous' }));
    assert.equal(shellTheme({ ...app, spot: 'balanced' }).spot, complementary);
    assert.equal(shellTheme({ ...app, spot: 'loud' }).spot, complementary);
  });

  test('defineApp refuses a spot that is neither a kind nor a colour', () => {
    const app = { id: 'muro', name: 'Muro', lang: 'en', accent: '#00714f', storage: { scheme: 's', zoom: 'z', sidebar: 'b' } };
    assert.equal(defineApp({ ...app, spot: 'none' }).theme.spot, 'none');
    assert.throws(() => defineApp({ ...app, spot: 'orange' }), /spot of muro/);
  });
});
