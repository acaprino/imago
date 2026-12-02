// The look of the suite (ts/preset.ts): Imago computes no colour. From an app's one colour Sigrid's engine makes the whole
// theme (the accent of each scheme from its hue, the grays from the suite's ground, the colour of attention), and what it
// makes holds every contrast, for the five apps and in both schemes.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { colorTheme, contrast, fromHex, over, tokensFor } from '@acaprino/sigrid';
import { defineApp } from '../lib/app.js';
import { accentsOf, SHELL_TONE, shellTheme } from '../lib/preset.js';

/** The colours of the five apps: the one each gives (its dark accent), and the light one approved for it before. */
const ACCENTS = [
  { id: 'daodan', dark: '#6ed0ff', light: '#006398' },
  { id: 'xiox', dark: '#f2b966', light: '#844c00' },
  { id: 'muro', dark: '#68ddb8', light: '#00714f' },
  { id: 'shinatama', dark: '#ffa3c8', light: '#90355e' },
  { id: 'mukade', dark: '#d0b2ff', light: '#674698' },
];
const SCHEMES = ['dark', 'light'] as const;
const hueApart = (a: number, b: number): number => Math.abs(((a - b + 540) % 360) - 180);

describe('the accent', () => {
  for (const { id, dark, light } of ACCENTS) {
    test(`${id}: either of its two colours gives the same accents, deep in light and light in dark, in its hue`, () => {
      const [one, other] = [accentsOf(dark), accentsOf(light.toUpperCase())];
      for (const scheme of SCHEMES) {
        const [a, b] = [fromHex(one[scheme]), fromHex(other[scheme])];
        // The two approved shades of an app are up to 11° apart on the wheel, and a screen holds less saturation in some hues
        // than in others: the same lightness, a saturation close to it.
        assert.ok(Math.abs(a.L - b.L) < 0.01 && Math.abs(a.C - b.C) < 0.03, `${scheme}: ${one[scheme]} and ${other[scheme]}`);
        assert.ok(hueApart(a.h, b.h) < 12, `${scheme}: hues ${a.h.toFixed(0)} and ${b.h.toFixed(0)}`);
        assert.ok(hueApart(a.h, fromHex(dark).h) < 12, `${scheme}: the hue of ${dark}`);
      }
      assert.ok(fromHex(one.light).L < 0.5 && fromHex(one.dark).L > 0.75);
    });
  }

  test('a colour that is not one of the suite gives its hue, at the lightness each scheme reads best', () => {
    const { dark, light } = accentsOf('#ff0000');
    assert.ok(hueApart(fromHex(light).h, fromHex('#ff0000').h) < 3);
    assert.notEqual(light, '#ff0000');
    assert.ok(fromHex(light).L < 0.5 && fromHex(dark).L > 0.75);
  });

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

  test('the colours are Sigrid\'s colour theme, from the app\'s colour and the suite\'s ground; the corners, keys, controls, tabs and tone are the suite\'s', () => {
    const sigrid = colorTheme({ id: 'daodan', label: 'Daodan', color: '#6ed0ff', accentAt: 'scheme', ground: '#1a202c' });
    assert.deepEqual(theme.surfaces, sigrid.surfaces);
    assert.equal(theme.accent[1], sigrid.accent[1]);
    const { shape, radii, keys, controls, tabs, statusStrip } = theme;
    assert.deepEqual({ shape, radii, keys, controls, tabs, statusStrip }, { shape: 'soft', radii: { sm: 4, md: 6, lg: 10, xl: 10, chip: 4 }, keys: 'boxed', controls: 'strong', tabs: 'bold', statusStrip: 'tall' });
    assert.deepEqual(SHELL_TONE, { intensity: 'theme', light: 'theme' });
  });

  test('the grays take the slate of the suite\'s ground, a breath in light and more in dark', () => {
    for (const scheme of SCHEMES) {
      const page = fromHex(theme.surfaces![scheme].paper);
      assert.ok(hueApart(page.h, fromHex('#1a202c').h) < 10, `${scheme}: hue ${page.h.toFixed(0)}`);
    }
    assert.ok(fromHex(theme.surfaces!.dark.paper).C > fromHex(theme.surfaces!.light.paper).C);
  });

  for (const { id, dark } of ACCENTS) {
    for (const scheme of SCHEMES) {
      test(`${id}, ${scheme}: the engine keeps the grounds as stated, and the suite\'s attributes are on the page`, () => {
        const stated = shellTheme({ id, name: id, accent: dark }).surfaces![scheme];
        const { colors, attributes } = tokensFor(shellTheme({ id, name: id, accent: dark }), scheme, SHELL_TONE);
        assert.equal(attributes['data-keys'], 'boxed');
        assert.equal(attributes['data-controls'], 'strong');
        assert.equal(attributes['data-tabs'], 'bold');
        assert.equal(attributes['data-status-strip'], 'tall');
        assert.deepEqual({ paper: colors.paper, ground: colors['sidebar-paper'], raised: colors.raised }, { paper: stated.paper, ground: stated.sidebar, raised: stated.raised });
      });
    }
  }
});

describe('contrast', () => {
  /** Every pair that must hold, with what it needs: text at 4.5, a part of the interface at 3. */
  function pairs(c: Record<string, string>): [string, number, number][] {
    const out: [string, number, number][] = [];
    const text = (name: string, on: string, under: string) => out.push([name, contrast(on, under), 4.5]);
    const part = (name: string, on: string, under: string) => out.push([name, contrast(on, under), 3]);
    for (const ground of ['paper', 'paper-2', 'raised', 'sidebar-paper']) {
      const bg = c[ground];
      for (const ink of ['ink', 'ink-soft', 'ink-mute', 'accent', 'success', 'warning', 'destructive', 'info']) text(`${ink} on ${ground}`, c[ink], bg);
      text(`ink-mute on a hovered row of ${ground}`, c['ink-mute'], over(c.selected, bg, 0.6));
      for (const line of ['input', 'ring', 'primary']) part(`${line} on ${ground}`, c[line], bg);
    }
    text('the text of a chosen row', c['selected-ink'], c.selected);
    text('the second line of a chosen row', over(c['selected-ink'], c.selected, 0.8), c.selected);
    for (const ink of ['ink-soft', 'ink-mute']) text(`${ink} on a chosen row`, c[ink], c.selected);
    for (const fill of ['primary', 'accent-hover']) text(`the label on ${fill}`, c['primary-foreground'], c[fill]);
    for (const tone of ['success', 'warning', 'destructive', 'info']) {
      text(`the badge ${tone}`, c[tone], c[`${tone}-soft`]);
      text(`ink on ${tone}-soft`, c.ink, c[`${tone}-soft`]);
    }
    text('the neutral badge', c.ink, over(c.ink, c.paper, 0.06));
    text('a notice', c.paper, c.ink);
    text('the chosen item of a segment', c.ink, over(c.accent, c['paper-2'], 0.16));
    for (const line of ['input', 'ring']) part(`${line} on a chosen row`, c[line], c.selected);
    return out;
  }

  for (const { id, dark } of ACCENTS) {
    for (const scheme of SCHEMES) {
      test(`${id}, ${scheme}: every text is 4.5:1 or more and every part 3:1`, (t) => {
        const measured = pairs(tokensFor(shellTheme({ id, name: id, accent: dark }), scheme, SHELL_TONE).colors as Record<string, string>);
        assert.ok(measured.length >= 60, `only ${measured.length} pairs`);
        const worst = (needs: number) => measured.filter((pair) => pair[2] === needs).reduce((a, b) => (b[1] < a[1] ? b : a));
        for (const needs of [4.5, 3]) t.diagnostic(`least of ${needs}: ${worst(needs)[0]}, ${worst(needs)[1].toFixed(2)}`);
        assert.deepEqual(measured.filter(([, ratio, needs]) => !(ratio >= needs)).map(([name, ratio]) => `${name} ${ratio.toFixed(2)}`), []);
      });
    }
  }
});

describe('the spot', () => {
  test('an app that names none leaves it to the engine, and one that names it gets that one', () => {
    assert.equal('spot' in shellTheme({ id: 'muro', name: 'Muro', accent: '#00714f' }), false);
    const loud = colorTheme({ id: 'muro', label: 'Muro', color: '#00714f', spot: 'loud' }).spot;
    assert.equal(shellTheme({ id: 'muro', name: 'Muro', accent: '#00714f', spot: 'loud' }).spot, loud);
    assert.equal(shellTheme({ id: 'muro', name: 'Muro', accent: '#00714f', spot: '#FF8A00' }).spot, '#ff8a00');
  });

  test('defineApp refuses a spot that is neither a kind nor a colour', () => {
    const app = { id: 'muro', name: 'Muro', lang: 'en', accent: '#00714f', storage: { scheme: 's', zoom: 'z', sidebar: 'b' } };
    assert.equal(defineApp({ ...app, spot: 'none' }).theme.spot, 'none');
    assert.throws(() => defineApp({ ...app, spot: 'orange' }), /spot of muro/);
  });
});
