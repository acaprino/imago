import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { defineApp } from '@acaprino/imago';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (file: string): string => readFileSync(join(root, file), 'utf8');
type Manifest = { version: string; exports: Record<string, string>; files: string[]; peerDependencies: Record<string, string>; devDependencies: Record<string, string> };
const manifest = (): Manifest => JSON.parse(read('package.json'));

test('every path in "exports" and "files" is there', () => {
  const { exports, files } = manifest();
  // "./icons/*": "./icons/*" exposes the folder: check the folder.
  for (const [entry, target] of Object.entries(exports)) assert.ok(existsSync(join(root, target.replace(/\*.*$/, ''))), `exports["${entry}"] points to ${target}, which does not exist`);
  for (const file of files) assert.ok(existsSync(join(root, file)), `"files" names ${file}, which does not exist`);
});

test('the version is major.minor.patch', () => {
  assert.match(manifest().version, /^\d+\.\d+\.\d+$/);
});

test('Sigrid, React and the API of Tauri are peers, and the Sigrid the package is built with is one the peer allows', () => {
  const { peerDependencies, devDependencies } = manifest();
  // The release the package is built with is the one suite.yml last took; the peer follows it.
  const pin = /^https:\/\/github\.com\/acaprino\/sigrid\/releases\/download\/v(\d+\.\d+\.\d+)\/acaprino-sigrid-\1\.tgz$/.exec(devDependencies['@acaprino/sigrid']);
  assert.ok(pin, `devDependencies names ${devDependencies['@acaprino/sigrid']}, not a release tarball of Sigrid`);
  assert.deepEqual(peerDependencies, { '@acaprino/sigrid': `>=${pin[1]}`, '@tauri-apps/api': '^2.0.0', react: '^19.0.0', 'react-dom': '^19.0.0' });
});

test('Node loads the root entry with no browser, and defineApp gives back what it is given, with the theme and every key of its storage', () => {
  const app = { id: 'demo', name: 'Demo', lang: 'en', accent: '#006398', storage: { scheme: 'demo.scheme', zoom: 'demo.zoom', sidebar: 'demo.sidebar' } };
  const { theme, ...rest } = defineApp(app);
  assert.deepEqual(rest, { ...app, storage: { ...app.storage, motion: 'demo.motion', sound: 'demo.sound' } });
  assert.equal(theme.id, 'demo');
});

test('what is read of Sigrid by the shell is not handed on: the root exports its own names only', async () => {
  assert.deepEqual(Object.keys(await import('@acaprino/imago')).sort(), ['AppWindow', 'ScreenBoundary', 'defineApp', 'focusContent', 'startApp', 'useFocusKept', 'useGlass', 'useLook', 'useMotionChoice', 'useNotices', 'useNotify', 'useSoundChoice', 'useWindow']);
});
