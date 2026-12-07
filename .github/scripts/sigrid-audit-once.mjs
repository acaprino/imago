import { spawn, spawnSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { contrast, themeTokens } from '@acaprino/sigrid';
import { auditPage } from '@acaprino/sigrid/page-audit';
import { chromium } from 'playwright';
import { SHELL_TONE, shellTheme } from '../../lib/preset.js';

const output = 'sigrid-audit-results';
const origin = 'http://127.0.0.1:1420';
const schemes = ['light', 'dark'];
const widths = [390, 1440];
const seeds = [
  ['Daodan', '#006398'],
  ['Xiox', '#844c00'],
  ['Muro', '#00714f'],
  ['Shinatama', '#90355e'],
  ['Mukade', '#674698'],
];
const screens = [
  { id: 'items' },
  { id: 'details', detail: true },
  { id: 'new', command: 'Go to New item' },
  { id: 'notices', command: 'Go to Notices' },
  { id: 'failure', command: 'Go to Failure' },
  { id: 'window', command: 'Go to Window' },
  { id: 'studio-look', tab: 'Look' },
  { id: 'studio-controls', tab: 'Controls' },
  { id: 'studio-layouts', tab: 'Layouts' },
  { id: 'studio-events', tab: 'Events' },
  { id: 'palette', palette: true },
  { id: 'secondary', path: '/secondary.html' },
];

await mkdir(output, { recursive: true });

function staticAudit(folder) {
  const script = 'node_modules/@acaprino/sigrid/bin/sigrid-audit.mjs';
  const result = spawnSync(process.execPath, [script, folder, '--json'], {
    encoding: 'utf8',
    maxBuffer: 8 * 1024 * 1024,
  });
  if (result.error || result.status > 1 || result.status === null) {
    throw new Error('Sigrid audit could not scan ' + folder + ': ' + (result.error?.message ?? result.stderr));
  }
  return JSON.parse(result.stdout);
}

function ratios(name, color) {
  const theme = shellTheme({ id: name.toLowerCase(), name, accent: color });
  const result = { name, color };
  for (const scheme of schemes) {
    const { colors } = themeTokens(theme, scheme, null, SHELL_TONE);
    result[scheme] = {
      primary: Number(contrast(colors['primary-foreground'], colors.primary).toFixed(2)),
      accent: Number(contrast(colors.accent, colors.paper).toFixed(2)),
    };
  }
  return result;
}

const sources = ['ts', 'examples/demo/src'].map(staticAudit);
await writeFile(output + '/sources.json', JSON.stringify(sources, null, 2));
await writeFile(output + '/contrast.json', JSON.stringify(seeds.map(([name, color]) => ratios(name, color)), null, 2));
for (const source of sources) console.log(source.root, source.files, source.scorecard);

const server = spawn(process.execPath, [
  'node_modules/vite/bin/vite.js', 'preview', '--config', 'examples/demo/vite.config.ts',
  '--host', '127.0.0.1', '--port', '1420', '--strictPort',
], { stdio: 'inherit' });

async function ready() {
  const deadline = Date.now() + 15_000;
  do {
    if (server.exitCode !== null) throw new Error('Vite exited before serving the built demo');
    try {
      if ((await fetch(origin)).ok) return;
    } catch {
      // The preview may still be binding its port.
    }
    await delay(250);
  } while (Date.now() < deadline);
  throw new Error('Vite did not serve the built demo within 15 seconds');
}

async function go(page, label) {
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog');
  await dialog.waitFor();
  await page.keyboard.type(label);
  await dialog.getByRole('option').filter({ hasText: label }).first().click();
  await dialog.waitFor({ state: 'hidden' });
}

async function show(page, screen, scheme) {
  await page.goto(origin + (screen.path ?? '/'));
  await page.waitForFunction((wanted) => document.documentElement.dataset.scheme === wanted, scheme);
  if (screen.path) {
    await page.getByRole('region', { name: 'A notice' }).waitFor();
  } else {
    await page.locator('[data-slot="app-shell"]').waitFor();
  }

  if (screen.command) await go(page, screen.command);
  if (screen.detail) await page.getByRole('button', { name: /^Model cache/ }).click();
  if (screen.tab) {
    const titleBar = page.locator('[data-slot="title-bar"]');
    await titleBar.getByRole('button', { name: 'UI Studio' }).click();
    await page.getByRole('tab', { name: screen.tab, exact: true }).click();
  }
  if (screen.palette) {
    await page.keyboard.press('Control+k');
    await page.getByRole('dialog').waitFor();
  }
  await page.evaluate(() => document.fonts.ready.then(() => new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  })));
}

const views = [];
const errors = [];
const flows = [];
let browser;
try {
  await ready();
  browser = await chromium.launch({ args: ['--disable-lcd-text'] });
  for (const width of widths) {
    for (const scheme of schemes) {
      const touch = width === 390;
      const context = await browser.newContext({
        viewport: { width, height: 900 }, colorScheme: scheme, hasTouch: touch, isMobile: touch,
        reducedMotion: 'reduce',
      });
      try {
        await context.addInitScript((value) => localStorage.setItem('imago.scheme', value), scheme);
        const page = await context.newPage();
        page.setDefaultTimeout(5000);
        for (const screen of screens) {
          const label = screen.id + '-' + width + '-' + scheme;
          try {
            await show(page, screen, scheme);
            const report = await page.evaluate(auditPage, { touch });
            views.push({ screen: screen.id, width, scheme, ...report });
            console.log(label, report.elements, 'elements,', report.findings.length, 'findings');
            if (['items', 'details', 'new', 'failure', 'studio-look'].includes(screen.id)) {
              await page.screenshot({ path: output + '/' + label + '.png' });
            }
          } catch (error) {
            errors.push({ screen: screen.id, width, scheme, error: error.message });
          }
        }
        try {
          await show(page, { command: 'Go to New item' }, scheme);
          const routes = page.locator(touch ? '[data-slot="app-shell-bottom"]' : '[data-slot="title-bar"]');
          const title = page.getByRole('textbox', { name: 'Name', exact: true });
          await title.fill('Draft continuity example');
          await routes.getByRole('button', { name: /^Items(?:\s*\d+)?$/i }).click();
          await page.getByRole('list', { name: 'Items', exact: true }).waitFor();
          await title.waitFor({ state: 'hidden' });
          await routes.getByRole('button', { name: 'New item', exact: true }).click();
          const draftRestored = await title.inputValue() === 'Draft continuity example';

          await title.fill('Audit undo sample');
          await page.getByRole('button', { name: 'Add the item', exact: true }).click();
          const added = page.getByRole('button', { name: /^Audit undo sample/ });
          await added.waitFor();
          await page.locator('[data-slot="app-shell-content"]').focus();
          await page.keyboard.press('z');
          const keyboardUndo = await added.waitFor({ state: 'hidden', timeout: 500 }).then(() => true, () => false);
          let noticeUndo = false;
          if (!keyboardUndo) {
            await page.getByRole('button', { name: /^Undo/ }).click();
            await added.waitFor({ state: 'hidden' });
            noticeUndo = true;
          }
          flows.push({ width, scheme, draftRestored, keyboardUndo, noticeUndo });
        } catch (error) {
          errors.push({ screen: 'draft-continuity', width, scheme, error: error.message });
        }
      } finally {
        await context.close();
      }
    }
  }
} finally {
  await browser?.close();
  server.kill();
  await writeFile(output + '/browser.json', JSON.stringify({ views, errors, flows }, null, 2));
}
if (errors.length) {
  for (const error of errors) console.error(error);
  process.exitCode = 1;
}
