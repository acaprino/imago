// node tests/demo.mjs, after `npm run build` (it opens what `npm run demo:web` built, examples/demo/dist).
// The demo app in a browser, and in a window that only pretends to be Tauri's. At each width where the frame changes and in
// both schemes nothing overflows, the views are where the width puts them, the shared controls keep their places and Sigrid's
// audit of the page as drawn (`auditPage`: sizes, spaces, corners, contrast, targets) finds nothing; then
// the keys, the palette, the focus, the notices, a screen of two views, a screen that fails, and what the window is told. Photographs of the page
// go to examples/demo/shots.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_FONT, DEFAULT_MOTION_SETTINGS, motionVariables, THEME_PRESETS } from '@acaprino/sigrid';
import { auditPage } from '@acaprino/sigrid/page-audit';
import { chromium } from 'playwright';
import { SHELL_MOTION } from '../lib/preset.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'examples', 'demo', 'dist');
const shots = join(root, 'examples', 'demo', 'shots');
rmSync(shots, { recursive: true, force: true });
mkdirSync(shots, { recursive: true });
const policy = JSON.parse(readFileSync(join(root, 'examples/demo/src-tauri/tauri.conf.json'), 'utf8')).app.security.csp;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.woff2': 'font/woff2' };
const WIDTHS = [340, 390, 500, 620, 860, 1000, 1440];
const SHOTS = [340, 390, 620, 860, 1440];
const VIEWS = { items: 'Items', new: 'New item', notices: 'Notices', failure: 'Failure', window: 'Window' };
const TABS = ['items', 'notices'];
const NAVIGATION = '[data-slot="toolbar-tabs"], [data-slot="bottom-tabs"]';

const server = createServer((request, response) => {
  const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  const file = resolve(dist, `.${path.endsWith('/') ? `${path}index.html` : path}`);
  if (!file.startsWith(dist + sep) || !statSync(file, { throwIfNoEntry: false })?.isFile()) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream', 'content-security-policy': policy });
  response.end(readFileSync(file));
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const url = `http://127.0.0.1:${server.address().port}/`;

/**
 * The window of Tauri as the page finds it: it answers every call and writes it down, but for those of `window.refused`. The
 * plugin answers late, as off the window's thread; `together` is the most calls of a command that were in the air at once.
 */
function fakeWindow({ kept = null, glass = false, refused = [] }) {
  window.calls = [];
  window.refused = refused;
  window.log = [];
  window.together = {};
  const late = { 'plugin:imago-shell|set_theme': 400, 'plugin:imago-shell|chrome': 1000 };
  const air = {};
  const handlers = [];
  const listeners = {};
  window.emit = (event, payload) => { for (const handler of listeners[event] ?? []) handlers[handler]({ event, id: 1, payload }); };
  window.__TAURI_INTERNALS__ = {
    metadata: { currentWindow: { label: 'main' }, currentWebview: { label: 'main', windowLabel: 'main' } },
    transformCallback: (callback) => handlers.push(callback) - 1,
    unregisterCallback: () => {},
    invoke: async (command, args) => {
      window.calls.push([command, args]);
      window.log.push(command);
      air[command] = (air[command] ?? 0) + 1;
      window.together[command] = Math.max(window.together[command] ?? 0, air[command]);
      if (late[command]) await new Promise((done) => setTimeout(done, late[command]));
      air[command] -= 1;
      window.log.push(`${command} answered`);
      if (window.refused.includes(command)) throw new Error('refused');
      if (command === 'plugin:event|listen') (listeners[args.event] ??= []).push(args.handler);
      if (command === 'plugin:app|register_listener' && args.event === 'back-button') {
        window.pressBack = () => args.handler.onmessage({ canGoBack: false });
      }
      const answers = { 'plugin:window|is_maximized': false, 'plugin:event|listen': 1, 'plugin:imago-shell|kept_theme': kept, 'plugin:imago-shell|kept_glass': glass, 'plugin:imago-shell|notice': true };
      return command in answers ? answers[command] : null;
    },
  };
  window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener: () => {} };
}

// Text in gray, as the window draws it (`browser_args` of imago-shell).
const browser = await chromium.launch({ args: ['--disable-lcd-text'] });
const failures = [];

/** Opens the page in a context of its own, with `scheme` as the choice kept, and runs `look` on it; an error of the page fails it. */
async function onPage(name, { width = 1440, scheme, system = 'light', own = false, android = false, kept, glass, refused, reduced = false, touch = false, mobile = false, expected, query = '' } = {}, look) {
  const context = await browser.newContext({ viewport: { width, height: 800 }, colorScheme: system, reducedMotion: reduced ? 'reduce' : 'no-preference', hasTouch: touch, isMobile: mobile,
    userAgent: android ? 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Mobile' : undefined });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const problems = [];
  const scripts = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error' && !(expected && message.text().includes(expected))) problems.push(message.text()); });
  page.on('requestfailed', (request) => problems.push(`${request.url()} failed: ${request.failure()?.errorText ?? 'unknown error'}`));
  page.on('request', (request) => { if (request.resourceType() === 'script') scripts.push(new URL(request.url()).pathname); });
  if (scheme) await page.addInitScript((value) => { if (!localStorage.getItem('imago.scheme')) localStorage.setItem('imago.scheme', value); }, scheme);
  if (own || android) await page.addInitScript(fakeWindow, { kept, glass, refused });
  const load = async () => {
    await page.goto(url + query);
    await page.waitForSelector('[data-slot="app-shell"]');
  };
  try {
    await load().catch(async (error) => {
      // The Windows runner can lose a localhost request before the app starts. Retry that load once.
      if (problems.length === 0 || !problems.every((problem) => problem.includes('net::ERR_NO_BUFFER_SPACE'))) throw error;
      console.log(`retry   ${name}: Chromium ran out of network buffers`);
      problems.length = 0;
      scripts.length = 0;
      await load();
    });
    await page.evaluate(() => document.fonts.ready);
    await look(page, scripts);
    assert.deepEqual(problems, []);
    console.log(`ok   ${name}`);
  } catch (error) {
    failures.push(name);
    console.log(`FAIL ${name}\n     ${String(error?.stack ?? error).split('\n').slice(0, 24).join('\n     ')}${problems.length ? `\n     the page said: ${problems.join(' | ')}` : ''}`);
    await page.screenshot({ path: join(shots, `FAIL ${name.replace(/[^\w ]/g, '')}.png`) }).catch(() => {});
  }
  await context.close();
}

/** How many movements of the page a clock runs: not those a scroll does. */
const movements = (page) => page.evaluate(() => document.getAnimations().filter(({ timeline }) => timeline === document.timeline).length);
/** Waits for what moves after a press. */
const still = (page) => page.evaluate(() => Promise.race([
  Promise.all(document.getAnimations().filter(({ timeline }) => timeline === document.timeline).map(({ finished }) => finished.catch(() => {}))),
  new Promise((done) => setTimeout(done, 1000)),
]).then(() => {}));

/** What sticks out of the page (sideways or past the foot of the window) or of a region of the frame, sideways. */
const overflow = (page) => still(page).then(() => page.evaluate(() => {
  const out = [];
  const wide = document.documentElement;
  if (wide.scrollWidth > wide.clientWidth) out.push(`the page is ${wide.scrollWidth} wide in ${wide.clientWidth}`);
  if (wide.scrollHeight > wide.clientHeight) out.push(`the page is ${wide.scrollHeight} tall in ${wide.clientHeight}`);
  for (const slot of ['title-bar', 'app-shell-tabs', 'app-shell-status', 'sidebar', 'app-shell-content', 'app-shell-actions', 'app-shell-footer', 'app-shell-bottom', 'panel-header', 'panel-tools', 'panel-body', 'panel-footer', 'inspector-body', 'inspector-footer', 'key-hints']) {
    for (const region of document.querySelectorAll(`[data-slot="${slot}"]`)) {
      if (region.clientWidth > 1 && region.scrollWidth > region.clientWidth) out.push(`${slot} is ${region.scrollWidth} wide in ${region.clientWidth}`);
    }
  }
  const foot = document.querySelector('[data-slot="app-shell-footer"]')?.clientHeight ?? 0;
  if (foot > 36) out.push(`the foot is ${foot} tall: more than a line`);
  for (const control of document.querySelectorAll('button, input, textarea')) {
    const box = control.getBoundingClientRect();
    if (box.width > 1 && (box.left < 0 || box.right > innerWidth)) out.push(`"${control.textContent || control.getAttribute('aria-label')}" goes from ${box.left} to ${box.right} in ${innerWidth}`);
  }
  return out;
}));

/**
 * What Sigrid's audit finds on the page as it is drawn now, but for the shortfalls of Sigrid's own parts (`known`), which are
 * not an app's to mend: a size or a weight of text off the scale, a space off the grid, a corner, a colour or a size written
 * by hand, text under its contrast, and with a finger (`touch`: a view that emulates one) a target that is too small.
 */
const AUDIT_IGNORE = [{ selector: '[data-slot="hover-highlight"]', rule: 'inline-style', reason: 'the pill Sigrid moves under the pointer: its corner is written by the movement, not by the app' }];
const audit = (page, touch = false) => still(page).then(() => page.evaluate(auditPage, { touch, ignore: AUDIT_IGNORE }))
  .then(({ findings }) => findings.filter(({ known }) => !known).map(({ rule, where, text, message }) => `${rule} at ${where} «${text}»: ${message}`));

const scheme = (page) => page.evaluate(() => document.documentElement.dataset.scheme);
const tab = (page, view) => page.locator(NAVIGATION).getByRole('button', { name: VIEWS[view], exact: true });
const open = async (page, view) => {
  const content = page.getByRole('main', { name: VIEWS[view], exact: true });
  if (TABS.includes(view)) {
    await tab(page, view).click();
    assert.equal(await tab(page, view).getAttribute('aria-current'), 'page', view);
  } else if (!(await content.isVisible())) {
    const create = page.getByRole('button', { name: VIEWS.new, exact: true });
    if (view === 'new' && await create.isVisible()) {
      await create.click();
    } else {
      const command = view === 'new' ? VIEWS.new : `Go to ${VIEWS[view]}`;
      await palette(page, command);
      await page.getByRole('option').filter({ hasText: command }).click();
    }
  }
  await content.waitFor();
};
const shot = async (page, name) => { await still(page); await page.screenshot({ path: join(shots, `${name}.png`) }); };
const palette = async (page, text) => {
  await page.keyboard.press('Control+k');
  await page.getByRole('dialog').waitFor();
  await page.keyboard.type(text);
};
// The palette describes the command's state independently of the highlighted row.
const optionDescription = (option) => option.evaluate((element) => {
  const id = element.getAttribute('aria-describedby');
  return id ? element.ownerDocument.getElementById(id)?.textContent ?? null : null;
});
/** The region of the frame that has the focus. */
const region = (page) => page.evaluate(() => {
  const at = document.activeElement;
  if (at === document.body) return 'nowhere';
  const held = at?.closest('[data-slot="app-shell-skip"], [data-slot="title-bar"], [data-slot="sidebar"], [data-slot="sidebar-resize"], [data-slot="inspector"], [data-slot="app-shell-content"], [data-slot="app-shell-actions"], [data-slot="app-shell-footer"], [data-toasts]');
  if (held?.hasAttribute('data-toasts')) return 'notices';
  const slot = held?.getAttribute('data-slot');
  return slot === 'sidebar-resize' ? 'sidebar' : slot ?? at?.tagName.toLowerCase();
});

/** The places of the controls every view shares, from the start of the bar to its end. */
const places = async (page) => {
  const box = async (locator) => {
    const found = await locator.boundingBox();
    return found && { x: Math.round(found.x), y: Math.round(found.y), width: Math.round(found.width) };
  };
  return {
    brand: await box(page.locator('[data-slot="toolbar-brand"]')),
    views: await box(page.locator(NAVIGATION)),
    commands: await box(page.locator('[data-slot="title-bar"]').getByRole('button', { name: /^Commands/ })),
  };
};

const FORM = (width, own) => (width >= 860 ? 'title-bar' : width < 620 && !own ? 'app-shell-bottom' : 'app-shell-tabs');

/** Every view at one width: no overflow, the views in their one place, the shared controls where they were; a photograph of each. */
async function everyView(page, name, width, own, touch = false) {
  const photographed = SHOTS.includes(width);
  const first = [];
  for (const view of Object.keys(VIEWS)) {
    await open(page, view);
    if (view === 'items' && width >= 1000) {
      await page.getByRole('button', { name: /^Model cache/ }).click();
      await page.locator('[data-slot="inspector-body"]').waitFor();
    }
    if (view === 'failure') {
      await page.locator('[data-slot="app-shell-actions"]').getByRole('button', { name: 'Mend the screen' }).waitFor();
    }
    if (photographed) await shot(page, `${name}-${view}`);
    assert.deepEqual(await overflow(page), [], `${view}: overflow`);
    assert.deepEqual(await audit(page, touch), [], `${view}: the page as drawn`);
    const form = FORM(width, own);
    const navigation = page.locator(`[data-slot="${form}"]`).locator(NAVIGATION);
    assert.equal(await page.locator(NAVIGATION).count(), 1, 'the views are drawn once');
    assert.equal(await navigation.getAttribute('data-slot'), form === 'app-shell-bottom' ? 'bottom-tabs' : 'toolbar-tabs');
    assert.deepEqual(await navigation.getByRole('button').allTextContents(), TABS.map((id) => VIEWS[id]));
    const now = await places(page);
    if (!first.length) {
      first.push(now);
      assert.ok(now.brand.x < now.commands.x, 'the brand comes before Commands');
      if (width >= 860) assert.ok(now.brand.x < now.views.x && now.views.x + now.views.width <= now.commands.x, 'the views are between the brand and Commands');
      if (own) {
        const buttons = await page.locator('[data-slot="window-controls"]').boundingBox();
        assert.ok(now.commands.x + now.commands.width <= buttons.x && Math.round(buttons.x + buttons.width) === width, 'the window buttons are the last, at the corner');
      }
    } else assert.deepEqual(now, first[0], `${view}: the shared controls have moved`);
  }
  await open(page, 'items');
  if (width < 1000) {
    await page.getByRole('button', { name: /^Model cache/ }).click();
    await page.locator('[data-slot="inspector-body"]').waitFor();
    if (photographed) await shot(page, `${name}-details`);
    assert.deepEqual(await overflow(page), [], 'the details: overflow');
  }
}

try {
  for (const chosen of ['dark', 'light']) {
    for (const width of WIDTHS) {
      // The system says the other scheme: what is drawn is the choice.
      const mobile = width === 390;
      await onPage(`${chosen} at ${width}`, { width, scheme: chosen, system: chosen === 'dark' ? 'light' : 'dark', touch: mobile, mobile, expected: 'items.json' }, async (page) => {
        await everyView(page, `${chosen}-${width}`, width, false, mobile);
        assert.equal(await scheme(page), chosen);
      });
    }
    for (const width of [500, 1440]) {
      await onPage(`${chosen} at ${width}, in a window`, { width, scheme: chosen, own: true, expected: 'items.json' }, async (page) => {
        await everyView(page, `window-${chosen}-${width}`, width, true);
        await shot(page, `window-${chosen}-${width}`);
      });
    }
  }

  await onPage('the look: dark until the person chooses, boxed keys, bold tabs, a tall strip, the font of the system, compact', { system: 'light' }, async (page) => {
    assert.equal(await scheme(page), 'dark');
    const look = await page.evaluate(() => {
      const root_ = document.documentElement;
      const style = getComputedStyle(root_);
      return {
        lang: root_.lang, keys: root_.dataset.keys, controls: root_.dataset.controls, density: root_.dataset.density,
        tabs: root_.dataset.tabs, font: [root_.dataset.font, getComputedStyle(document.body).fontFamily.split(',')[0]],
        loaded: [...document.fonts].filter(({ status }) => status !== 'unloaded').map(({ family }) => family),
        weights: [...document.querySelectorAll('[data-slot="toolbar-tab"]')].map((tab) => getComputedStyle(tab).fontWeight),
        strip: [document.querySelector('[data-slot="app-shell-status"]').getBoundingClientRect().height, getComputedStyle(document.querySelector('[data-slot="app-shell-status"]')).fontSize],
        segment: ['toggle-group', 'toggle-group-item'].map((slot) => getComputedStyle(document.querySelector(`[data-slot="${slot}"]`)).borderTopLeftRadius),
        bar: document.querySelector('[data-slot="title-bar"]').getBoundingClientRect().height,
        head: (({ fontWeight }, { borderTopLeftRadius, backgroundColor }) => [fontWeight, parseFloat(borderTopLeftRadius) > 8, backgroundColor !== 'rgba(0, 0, 0, 0)'])(
          getComputedStyle(document.querySelector('[data-slot="sidebar-row"]')), getComputedStyle(document.querySelector('[data-slot="sidebar-row"] [data-slot="count"]'))),
        control: style.getPropertyValue('--density-control-md'), radius: [style.getPropertyValue('--radius-md'), style.getPropertyValue('--radius-lg')],
      };
    });
    assert.deepEqual(look, { lang: 'en', keys: 'boxed', controls: undefined, density: 'compact', tabs: 'bold', font: ['system', '"Segoe UI Variable Text"'], loaded: [], weights: ['700', '500'], strip: [40, '14px'], segment: ['6px', '4px'], bar: 46, head: ['600', true, true], control: '32px', radius: ['6px', '10px'] });
  });

  await onPage('the palette: the views and the look, and the choice is kept', { system: 'dark' }, async (page) => {
    await palette(page, '');
    const options = await page.getByRole('option').allTextContents();
    const at = (word) => options.findIndex((option) => option.includes(word));
    for (const word of ['Check all items', 'Search in this view', 'Go to Items', 'Go to Notices', 'New item', 'Go to Failure', 'Go to Window', 'Light theme', 'System theme']) assert.notEqual(at(word), -1, `${word} is not in ${options.join(' | ')}`);
    assert.equal(at('Glass'), -1, 'a browser has no glass');
    assert.ok(at('Go to Items') < at('Go to Notices'), options.join(' | '));
    await shot(page, 'palette');
    await page.keyboard.type('light theme');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.documentElement.dataset.scheme === 'light');
    await page.reload();
    await page.waitForSelector('[data-slot="app-shell"]');
    assert.equal(await scheme(page), 'light');
  });

  await onPage('a view opened from the palette gives the focus to its content', {}, async (page) => {
    await palette(page, 'new item');
    await page.keyboard.press('Enter');
    await page.getByRole('textbox', { name: 'Name' }).waitFor();
    await page.waitForFunction(() => document.activeElement?.getAttribute('data-slot') === 'app-shell-content');
  });

  await onPage('Ctrl+F is the search of the view, and where there is none the shell says so', {}, async (page) => {
    assert.ok((await page.locator('[data-slot="key-hints"]').textContent()).includes('Search in this view'));
    await page.keyboard.press('Control+f');
    await page.waitForFunction(() => document.activeElement?.getAttribute('type') === 'search');
    await open(page, 'new');
    assert.ok(!(await page.locator('[data-slot="key-hints"]').textContent()).includes('Search in this view'));
    await page.keyboard.press('Control+f');
    await page.getByText('This view has no search.').waitFor();
  });

  await onPage('the segmented filter of the list is beside the search, and under it on a phone', {}, async (page) => {
    const rows = () => page.getByRole('list', { name: 'Items' }).getByRole('listitem').count();
    const box = (locator) => locator.boundingBox();
    const filter = page.getByRole('group', { name: 'Which items' });
    const [field, group] = [await box(page.getByRole('searchbox')), await box(filter)];
    assert.ok(group.x >= field.x + field.width && Math.abs(group.y + group.height / 2 - field.y - field.height / 2) <= 1, 'the filter is not beside the search');
    await filter.getByRole('button', { name: 'Caution' }).click();
    assert.equal(await rows(), 2);
    await page.waitForTimeout(300); // The mark of the filter is moved by a script, which `still` does not see.
    await shot(page, 'filter');
    await filter.getByRole('button', { name: 'All' }).click();
    assert.equal(await rows(), 6);
    await page.setViewportSize({ width: 340, height: 800 });
    await page.locator('[data-slot="app-shell-bottom"]').waitFor();
    const [under, over] = [await box(filter), await box(page.getByRole('searchbox'))];
    assert.ok(under.y >= over.y + over.height && over.width > 250, 'the filter is not under the search');
  });

  await onPage('filters can be cleared from empty results, and a new item is visible after saving', { width: 390, mobile: true, touch: true }, async (page) => {
    const search = page.getByRole('searchbox');
    const filter = page.getByRole('group', { name: 'Which items' });
    await filter.getByRole('button', { name: 'Caution' }).click();
    await search.fill('no matching cache');
    await page.getByText('No matching items', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await page.getByText('6 results', { exact: true }).waitFor();
    assert.equal(await search.inputValue(), '');
    assert.ok(await search.evaluate((input) => input === document.activeElement));

    await filter.getByRole('button', { name: 'Caution' }).click();
    await search.fill('Package');
    await page.getByText('1 result', { exact: true }).waitFor();
    await open(page, 'new');
    await page.getByRole('textbox', { name: 'Name' }).fill('New cache');
    await page.getByRole('button', { name: 'Add the item' }).click();
    await page.getByRole('button', { name: /^New cache/ }).waitFor();
    await page.getByText('7 results', { exact: true }).waitFor();
    assert.equal(await search.inputValue(), '');

    await filter.getByRole('button', { name: 'Open' }).click();
    await search.fill('New');
    await page.getByText('1 result', { exact: true }).waitFor();
    await open(page, 'new');
    await page.locator('[data-toasts]').getByText('«New cache» is in the list.', { exact: true }).waitFor();
    await shot(page, 'mobile-new-item-with-undo');
    await page.getByRole('textbox', { name: 'Name' }).fill('New workspace');
    await page.getByRole('button', { name: 'Add the item' }).click();
    await page.getByRole('button', { name: /^New workspace/ }).waitFor();
    await page.getByText('2 results', { exact: true }).waitFor();
    assert.equal(await search.inputValue(), 'New');
    assert.equal(await filter.getByRole('button', { name: 'Open' }).getAttribute('aria-pressed'), 'true');
  });

  await onPage('F6 goes round the regions, and Tab goes through them in the order they are read', {}, async (page) => {
    await page.getByRole('button', { name: /^Model cache/ }).click();
    await page.locator('[data-slot="inspector-body"]').waitFor();
    await page.evaluate(() => document.activeElement.blur());
    const round = [];
    for (let k = 0; k < 6; k++) {
      await page.keyboard.press('F6');
      round.push(await region(page));
    }
    assert.deepEqual(round, ['title-bar', 'sidebar', 'app-shell-content', 'inspector', 'notices', 'title-bar']);
    await page.reload();
    await page.getByRole('button', { name: /^Model cache/ }).click();
    await page.evaluate(() => document.activeElement.blur());
    const order = [];
    // From the top of the page: a press on nothing is where the round begins.
    await page.evaluate(() => { document.body.tabIndex = -1; document.body.focus(); document.body.removeAttribute('tabindex'); });
    for (let k = 0; k < 40; k++) {
      await page.keyboard.press('Tab');
      const now = await region(page);
      if (order.at(-1) !== now) order.push(now);
      if (now === 'app-shell-actions') break;
    }
    assert.deepEqual(order, ['app-shell-skip', 'title-bar', 'sidebar', 'app-shell-content', 'inspector', 'app-shell-actions']);
  });

  await onPage('the focus goes to the content when what held it goes', { width: 1000 }, async (page) => {
    await tab(page, 'notices').focus();
    await page.setViewportSize({ width: 500, height: 800 });
    await page.locator('[data-slot="app-shell-bottom"]').waitFor();
    await page.waitForFunction(() => document.activeElement?.getAttribute('data-slot') === 'app-shell-content');
    await page.locator('[data-slot="app-shell-content"] button').first().focus();
    await page.setViewportSize({ width: 1000, height: 800 });
    await page.locator('[data-slot="title-bar"] [data-slot="toolbar-tabs"]').waitFor();
    assert.equal(await page.evaluate(() => document.activeElement.tagName), 'BUTTON', 'what stays keeps the focus');
  });

  await onPage('the sidebar collapses to its rail and opens again, by its button and by the palette, and is kept', {}, async (page) => {
    const sidebar = page.locator('[data-slot="sidebar"]');
    const button = page.locator('[data-slot="sidebar-collapse"]');
    const name = page.locator('[data-slot="sidebar-row"]');
    const top = async (locator) => (await locator.boundingBox()).y;
    const is = async (collapsed, why) => {
      await page.waitForFunction((wanted) => document.querySelector('[data-slot="sidebar"]').hasAttribute('data-collapsed') === wanted, collapsed);
      await still(page);
      const { width } = await sidebar.boundingBox();
      assert.ok(collapsed ? width < 60 : width === 256, `${why}: the sidebar is ${width} wide`);
      assert.deepEqual([await button.getAttribute('aria-expanded'), await name.isVisible()], [String(!collapsed), !collapsed], why);
      assert.ok(await top(button) < await top(sidebar.getByRole('listitem').first()), `${why}: the button is at the head`);
      assert.deepEqual(await overflow(page), [], why);
    };
    const kept = () => page.evaluate(() => localStorage.getItem('imago.sidebar'));
    const row = async (word) => {
      await palette(page, word);
      return page.getByRole('option').filter({ hasText: 'Collapse the sidebar' });
    };
    await is(false, 'at first');
    assert.equal(await page.locator('[data-slot="sidebar-group-heading"]').count(), 0, 'the name of the list is its head');
    await button.focus();
    await page.keyboard.press('Enter');
    await is(true, 'after Enter on the button');
    assert.equal(await kept(), 'collapsed');
    assert.ok(await button.evaluate((element) => element === document.activeElement), 'the button keeps the focus');
    await shot(page, 'rail');
    // A place of the rail has its name, and takes there.
    await sidebar.getByRole('button', { name: /^Failed/ }).click();
    assert.equal(await page.getByRole('list', { name: 'Items' }).getByRole('listitem').count(), 1);
    await page.reload();
    await page.waitForSelector('[data-slot="app-shell"]');
    await is(true, 'after a reload');
    await button.focus();
    await page.keyboard.press('Space');
    await is(false, 'after Space on the button');
    assert.equal(await kept(), 'open');
    await button.click();
    await is(true, 'after a press');

    const open_ = await row('expand');
    assert.equal(await optionDescription(open_), 'Checked');
    await page.keyboard.press('Enter');
    await is(false, 'after the command');
    const collapse = await row('collapse');
    assert.equal(await optionDescription(collapse), 'Unchecked');
    await page.keyboard.press('Enter');
    await is(true, 'after the command again');
    await page.reload();
    await page.waitForSelector('[data-slot="app-shell"]');
    await is(true, 'after a reload again');
  });

  await onPage('where the width decides the form of the sidebar there is nothing to choose, and the choice stays', {}, async (page) => {
    const sidebar = page.locator('[data-slot="sidebar"]');
    const button = page.locator('[data-slot="sidebar-collapse"]');
    const at = async (width) => {
      await page.setViewportSize({ width, height: 800 });
      await page.waitForFunction((form) => document.querySelector('[data-slot="app-shell"]').dataset.sidebar === form, width >= 850 ? 'full' : width >= 620 ? 'rail' : 'drawer');
      await still(page);
    };
    const dimmed = async () => {
      await palette(page, 'collapse');
      const said = await page.getByRole('option').filter({ hasText: 'Collapse the sidebar' }).getAttribute('aria-disabled');
      await page.keyboard.press('Escape');
      await page.getByRole('dialog').waitFor({ state: 'hidden' });
      return said === 'true';
    };
    for (const collapsed of [false, true]) {
      await at(1000);
      if (collapsed) await button.click();
      assert.deepEqual([await sidebar.getAttribute('data-collapsed') !== null, await button.count(), await dimmed()], [collapsed, 1, false], 'at 1000');
      await at(700);
      assert.deepEqual([await sidebar.getAttribute('data-collapsed') !== null, await button.count(), await dimmed()], [true, 0, true], 'at 700');
      await at(500);
      assert.equal(await sidebar.count(), 0, 'at 500 it is out of the page');
      assert.ok(await dimmed(), 'at 500');
      await page.locator('[data-slot="title-bar"] button').first().click();
      const drawer = page.getByRole('dialog');
      await drawer.locator('[data-slot="sidebar-row"]').waitFor();
      assert.deepEqual([await drawer.locator('[data-slot="sidebar"]').getAttribute('data-collapsed'), await button.count()], [null, 0], 'the drawer is whole');
      await page.keyboard.press('Escape');
      await drawer.waitFor({ state: 'hidden' });
    }
    await at(1000);
    assert.notEqual(await sidebar.getAttribute('data-collapsed'), null, 'the choice is still there');
  });

  await onPage('the drawer of the sidebar opens from the bar, and a place closes it', { width: 500 }, async (page) => {
    await page.locator('[data-slot="title-bar"] button').first().click();
    await page.getByRole('dialog').waitFor();
    await shot(page, 'drawer');
    await page.getByRole('dialog').getByRole('button', { name: /^Failed/ }).click();
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    assert.equal(await page.getByRole('list', { name: 'Items' }).getByRole('listitem').count(), 1, 'the list is filtered');
  });

  await onPage('the open drawer closes at the rail and stays closed when the frame narrows again', { width: 500 }, async (page) => {
    const button = page.locator('[data-slot="title-bar"] button[aria-expanded]').first();
    assert.equal(await button.getAttribute('aria-expanded'), 'false');
    await button.click();
    await page.getByRole('dialog').waitFor();
    assert.equal(await button.getAttribute('aria-expanded'), 'true');
    await page.setViewportSize({ width: 620, height: 800 });
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    await page.setViewportSize({ width: 500, height: 800 });
    await button.waitFor();
    assert.equal(await button.getAttribute('aria-expanded'), 'false');
    assert.equal(await page.getByRole('dialog').count(), 0);
  });

  await onPage('the notices: one goes by itself, one is undone, one takes the place of another, an error stays', {}, async (page) => {
    await open(page, 'notices');
    await page.getByRole('button', { name: 'Always the same' }).click();
    await page.getByRole('button', { name: 'Always the same' }).click();
    await page.getByText('The server is busy.').first().waitFor();
    // The one before leaves, out of reach, while the one that takes its place enters.
    await page.waitForFunction(() => document.querySelectorAll('[data-toasts] [data-part="root"]').length === 1);
    const field = page.getByRole('textbox', { name: 'Words' });
    await field.fill('Keep this text');
    await page.getByRole('button', { name: 'Clear words' }).click();
    assert.equal(await field.inputValue(), '');
    await page.getByRole('button', { name: /^Undo/ }).click();
    await page.getByText('The words are back.').waitFor();
    assert.equal(await field.inputValue(), 'Keep this text');
    await page.getByRole('button', { name: 'An error' }).click();
    await page.getByText('The server did not answer.').waitFor();
    await page.waitForTimeout(600);
    await shot(page, 'notices');
    assert.deepEqual(await overflow(page), []);
    await page.mouse.move(700, 200);
    await page.getByText('The words are back.').waitFor({ state: 'hidden', timeout: 15000 });
    assert.equal(await page.getByText('The server did not answer.').count(), 1, 'the error is gone');
    await page.getByRole('button', { name: /Close the notice: The server did not answer/ }).click();
    await page.getByText('The server did not answer.').waitFor({ state: 'hidden' });
  });

  // A screen reader reads what is added to the region: a notice that only stays there is not heard again.
  await onPage('a notice said again is added again, and its time starts again', {}, async (page) => {
    await open(page, 'notices');
    await page.waitForFunction(() => document.documentElement.hasAttribute('data-motion'));
    const say = page.getByRole('button', { name: 'Always the same' });
    const left = async () => Number(await page.locator('[data-toasts] [data-part="root"]:not([inert]) [data-slot="toast-timer"]').textContent());
    await say.click();
    await page.getByText('The server is busy.').waitFor();
    await page.waitForTimeout(2500);
    assert.ok(await left() <= 3, 'no time has gone');
    await page.evaluate(() => {
      window.added = [];
      new MutationObserver((changes) => {
        for (const { addedNodes } of changes) for (const node of addedNodes) if (node.textContent.includes('The server is busy.')) window.added.push(node.textContent);
      }).observe(document.querySelector('[data-toasts]'), { childList: true, subtree: true });
    });
    await say.click();
    await page.waitForFunction(() => window.added.length > 0);
    assert.ok(await left() >= 4, 'its time goes on');
    await page.waitForFunction(() => document.querySelectorAll('[data-toasts] [data-part="root"]').length === 1);
  });

  await onPage('an app that keeps its notices draws them: one that asks for nothing does not float, and is heard', { query: '?kept' }, async (page) => {
    await open(page, 'notices');
    await page.getByRole('button', { name: 'A notice', exact: true }).click();
    const kept = page.getByRole('list', { name: 'Notices kept' }).getByRole('listitem');
    await kept.filter({ hasText: 'The item is saved.' }).waitFor();
    assert.equal(await page.locator('[data-toasts] [data-part="root"]').count(), 0, 'it floats');
    await page.getByRole('status').filter({ hasText: 'The item is saved.' }).waitFor({ state: 'attached' });
    await page.getByRole('button', { name: 'Always the same' }).click();
    await page.getByRole('button', { name: 'Always the same' }).click();
    await kept.filter({ hasText: 'The server is busy.' }).waitFor();
    assert.equal(await kept.count(), 2, 'one with the id of another takes its place');
    await page.getByRole('button', { name: 'An error' }).click();
    await page.locator('[data-toasts]').getByText('The server did not answer.').waitFor();
    assert.equal(await kept.count(), 3, 'all are kept, the newest first');
    assert.match(await kept.first().innerText(), /The server did not answer/);
    await page.getByText('3 to read').waitFor();
    await page.getByRole('button', { name: 'Read', exact: true }).click();
    await page.getByText('0 to read').waitFor();
    await shot(page, 'notices-kept');
    await page.getByRole('button', { name: 'Clear', exact: true }).click();
    await kept.first().waitFor({ state: 'detached' });
    // Keeping a notice does not give `useWindow()` a new object, which would restart an effect that depends on it (here, the job's timer).
    await palette(page, 'Check all items');
    await page.keyboard.press('Enter');
    const progress = page.getByRole('progressbar', { name: 'Items checked' });
    await progress.waitFor();
    for (let k = 0; k < 6; k++) {
      await page.waitForTimeout(120);
      await page.getByRole('button', { name: 'A notice', exact: true }).click();
    }
    const done = await progress.count() ? Number(await progress.getAttribute('aria-valuenow')) : 100;
    assert.ok(done > 0, `the job did not move past ${done}% while notices were kept`);
  });

  await onPage('a notice of the desktop is asked of the window, and calls the page when it is pressed', { own: true }, async (page) => {
    await open(page, 'window');
    await page.getByRole('button', { name: 'On the desktop, in three seconds' }).click();
    const asked = () => page.evaluate(() => window.calls.filter(([name]) => name === 'plugin:imago-shell|notice').map(([, args]) => args));
    await page.waitForFunction(() => window.calls.some(([name]) => name === 'plugin:imago-shell|notice'));
    assert.deepEqual(await asked(), [{ key: '1', title: 'Imago demo', text: '3 items · Imago demo' }]);
    await page.evaluate(() => window.emit('notice-pressed', '1'));
    await page.getByText('The notice was pressed.').waitFor();
  });

  await onPage('shared screens keep their fields and new item drafts survive view changes and reloads', {}, async (page) => {
    const words = page.getByRole('textbox', { name: 'Words' });
    const name = page.getByRole('textbox', { name: 'Name' });
    await open(page, 'notices');
    await words.fill('Typed by the person');
    const field = await words.elementHandle();
    for (const [view, part] of [['window', 'Its own title'], ['notices', 'Always the same']]) {
      await open(page, view);
      await page.getByRole('button', { name: part }).waitFor();
      assert.deepEqual([await field.evaluate((element) => element.isConnected), await words.inputValue()], [true, 'Typed by the person'], view);
    }
    await open(page, 'new');
    await name.fill('An item');
    const about = page.getByRole('textbox', { name: 'What it is' });
    const daily = page.getByRole('switch', { name: 'Check it every day' });
    await about.fill('A description');
    await daily.press('Space');
    assert.equal(await field.evaluate((element) => element.isConnected), false);
    await open(page, 'window');
    await name.waitFor({ state: 'hidden' });
    await open(page, 'new');
    assert.deepEqual([await name.inputValue(), await about.inputValue(), await daily.isChecked()], ['An item', 'A description', false]);
    await page.reload();
    await open(page, 'new');
    assert.deepEqual([await name.inputValue(), await about.inputValue(), await daily.isChecked()], ['An item', 'A description', false]);
  });

  await onPage('adding items offers Z undo and reopening runs only the saved daily checks', { width: 390, mobile: true, touch: true }, async (page) => {
    const name = page.getByRole('textbox', { name: 'Name' });
    const add = page.getByRole('button', { name: 'Add the item' });
    const row = (title) => page.getByRole('button', { name: new RegExp('^' + title) });
    const events = () => page.evaluate(() => (window.__sigridInteractions?.events() ?? [])
      .filter(({ commandId }) => commandId === 'demo.add')
      .map(({ kind, source }) => kind + ':' + source));

    await open(page, 'new');
    await add.click();
    await page.getByText('Write a name.').waitFor();
    assert.ok(!(await events()).some((event) => event.startsWith('commit:')));

    for (const [title, daily] of [['Daily item', true], ['On demand item', false], ['Undo target', true]]) {
      await open(page, 'new');
      assert.equal(await name.inputValue(), '', 'saving clears the draft');
      const choice = page.getByRole('switch', { name: 'Check it every day' });
      assert.equal(await choice.isChecked(), true);
      if (!daily) await choice.press('Space');
      await name.fill(title);
      await add.click();
      await row(title).waitFor();
    }
    await page.locator('[data-slot="app-shell-content"]').focus();
    await page.keyboard.press('z');
    await row('Undo target').waitFor({ state: 'hidden' });
    await row('On demand item').waitFor();
    assert.ok((await events()).includes('undo:keyboard'));

    await page.addInitScript(() => {
      const now = Date.now.bind(Date);
      Date.now = () => now() + 24 * 60 * 60 * 1000;
    });
    await page.reload();
    await row('Daily item').waitFor();
    await row('On demand item').waitFor();
    assert.equal(await row('Undo target').count(), 0);
    await page.getByText('Daily check complete for 1 item.').waitFor();
    await row('Daily item').click();
    await page.getByText('Every day', { exact: true }).waitFor();
    const inspector = page.locator('[data-inspector-form="drawer"]');
    await inspector.locator('[data-slot="inspector-header"]').getByRole('heading', { name: 'Daily item', exact: true }).waitFor();
    assert.deepEqual(await inspector.locator('[data-slot="inspector-footer"]').getByRole('button').allTextContents(), ['Check']);
    await inspector.getByRole('button', { name: 'Close', exact: true }).click();
    await row('On demand item').click();
    await page.getByText('On demand', { exact: true }).waitFor();
  });

  await onPage('a view opened after a screen that failed is drawn, and the failed one fails again', { expected: 'items.json' }, async (page) => {
    const failed = page.getByText('This screen could not be shown');
    for (const [view, part] of [['notices', page.getByRole('textbox', { name: 'Words' })], ['items', page.getByRole('list', { name: 'Items' })]]) {
      await open(page, 'failure');
      await failed.waitFor();
      await page.getByRole('button', { name: 'Try again' }).focus();
      // The view changes with no press of the person, which would take the focus to the bar.
      await tab(page, view).evaluate((element) => element.click());
      await part.waitFor();
      assert.equal(await failed.count(), 0);
      assert.equal(await region(page), 'app-shell-content', 'the content takes the focus of the button that went');
    }
  });

  await onPage('a screen that fails says so in its place, the bar stays, and it can be drawn again', { expected: 'items.json' }, async (page) => {
    await open(page, 'failure');
    await page.getByText('This screen could not be shown').waitFor();
    await page.getByText('items.json, line 12').waitFor();
    await page.getByRole('button', { name: 'Try again' }).click();
    await page.getByText('This screen could not be shown').waitFor();
    await page.getByRole('button', { name: 'Mend the screen' }).click();
    await page.getByRole('button', { name: 'Try again' }).click();
    await page.getByText('The screen is drawn').waitFor();
    assert.equal(await region(page), 'app-shell-content');
    await open(page, 'items');
  });

  await onPage('what sticks out is found', { width: 340 }, async (page) => {
    await page.evaluate(() => {
      const wide = document.createElement('button');
      wide.style.width = '2000px';
      document.querySelector('[data-slot="app-shell-content"]').append(wide);
    });
    assert.ok((await overflow(page)).length >= 2, 'a button of 2000px in a page of 340px is not found');
  });

  await onPage('a tall list with screen-reader notes scrolls inside its region, never the page', { width: 1280 }, async (page) => {
    await page.evaluate(() => {
      const host = document.querySelector('[data-slot="panel-body"]') ?? document.querySelector('[data-slot="app-shell-content"]');
      const tail = document.createElement('div');
      tail.style.paddingTop = '2400px';
      const sr = document.createElement('span');
      sr.className = 'sr-only';
      sr.textContent = 'tail note';
      tail.append(sr);
      host.append(tail);
    });
    assert.deepEqual(await overflow(page), [], 'sr-only inside a tall scroller must not inflate the page');
    await page.evaluate(() => {
      const leak = document.createElement('div');
      leak.style.height = '200px';
      document.body.append(leak);
    });
    assert.ok((await overflow(page)).some((line) => /tall in/.test(line)), 'vertical page overflow is not found');
  });

  for (const chosen of ['dark', 'light']) {
    for (const width of [1440, 860, 700]) {
      await onPage(`the line of the chosen view is clear of the sheet, ${chosen} at ${width}`, { width, scheme: chosen }, async (page) => {
        for (const view of TABS) {
          await open(page, view);
          await still(page);
          const clear = await page.evaluate(() => {
            const chosenTab = document.querySelector('[data-slot="toolbar-tab"][aria-current="page"]');
            const line = getComputedStyle(chosenTab, '::after');
            const end = chosenTab.getBoundingClientRect().bottom - parseFloat(line.bottom);
            return { tall: line.height, gap: document.querySelector('[data-slot="app-shell-work"]').getBoundingClientRect().top - end };
          });
          assert.ok(clear.tall === '2px' && clear.gap >= 2, `${view}: the line is ${clear.tall} tall, ${clear.gap}px from the sheet`);
        }
      });
    }
  }

  const MOTION = /\/motion-impl-[\w-]+\.js$/;
  await onPage('the line of a view grows from its middle', {}, async (page, scripts) => {
    await page.waitForFunction(() => document.documentElement.hasAttribute('data-motion'));
    const line = await page.evaluate(async () => {
      const [from, to] = document.querySelectorAll('[data-slot="toolbar-tab"]');
      const scaled = () => [from, to].map((one) => parseFloat(getComputedStyle(one, '::after').scale));
      const before = scaled();
      to.click();
      await new Promise(requestAnimationFrame);
      const moves = document.getAnimations().filter(({ effect }) => effect.pseudoElement === '::after' && [from, to].includes(effect.target));
      const each = moves.map(({ transitionProperty, effect }) => [transitionProperty, effect.getTiming().duration, effect.getTiming().easing]);
      for (const move of moves) {
        move.pause();
        move.currentTime = 40;
      }
      const during = scaled();
      const { transformOrigin, width } = getComputedStyle(to, '::after');
      for (const move of moves) move.finish();
      return { before, each, during, middle: Math.abs(parseFloat(transformOrigin) - parseFloat(width) / 2) < 1, after: scaled() };
    });
    const motion = motionVariables(SHELL_MOTION, { ...DEFAULT_MOTION_SETTINGS, ...SHELL_MOTION.settings });
    const scaleTransition = ['scale', parseFloat(motion['--motion-t-tab-pill']), motion['--motion-ease-enter']];
    assert.deepEqual([line.before, line.each, line.middle, line.after], [[1, 0], [scaleTransition, scaleTransition], true, [0, 1]]);
    for (const scale of line.during) assert.ok(scale > 0 && scale < 1, `the two lines are at ${line.during.join(' and ')}`);
    // So that the test below can fail: what moves by script is loaded here.
    assert.ok(scripts.some((script) => MOTION.test(script)), `nothing of the motion was loaded: ${scripts.join(' ')}`);
  });

  await onPage('how the app moves is the person\'s choice: the suite\'s until they choose, a command of the palette, and kept', {}, async (page) => {
    const kept = () => page.evaluate(() => JSON.parse(localStorage.getItem('imago-demo.motion')));
    const moving = () => page.evaluate(() => document.documentElement.hasAttribute('data-motion'));
    const option = (name) => page.getByRole('option').filter({ hasText: name });
    // Nobody chose yet: the suite's motion is what is kept, and what is on the page.
    assert.deepEqual(await kept(), JSON.parse(JSON.stringify(SHELL_MOTION)));
    await page.waitForFunction(() => document.documentElement.hasAttribute('data-motion'));
    await palette(page, 'motion');
    assert.deepEqual(await page.getByRole('option').allTextContents(), ['No motion', 'Rich motion', 'Calm motion', 'Minimal motion']);
    assert.equal(await optionDescription(option('Calm motion')), 'Checked');
    await option('No motion').click();
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-motion'));
    assert.equal((await kept()).enabled, false);
    await open(page, 'notices');
    assert.equal(await movements(page), 0, 'a view that opens with no motion');
    // The next start is as the person left it, from its first frame.
    await page.reload();
    await page.waitForSelector('[data-slot="app-shell"]');
    assert.equal(await moving(), false);
    await palette(page, 'motion');
    assert.equal(await optionDescription(option('No motion')), 'Checked');
    await option('Minimal motion').click();
    await page.waitForFunction(() => document.documentElement.hasAttribute('data-motion'));
    assert.deepEqual([(await kept()).enabled, (await kept()).settings.preset], [true, 'quiet']);
    // The same choice in the app's settings, with Sigrid's own control of it.
    await page.keyboard.press('Control+Shift+U');
    const animations = page.getByRole('switch', { name: 'Animations' });
    assert.equal(await animations.isChecked(), true);
    await animations.focus();
    await page.keyboard.press('Space');
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-motion'));
    assert.equal((await kept()).enabled, false);
  });

  await onPage('a person who asked for less motion sees none', { reduced: true }, async (page, scripts) => {
    const moving = [];
    const look = async (what) => { if (await movements(page)) moving.push(what); };
    for (const view of TABS) {
      await open(page, view);
      await look(view);
    }
    await open(page, 'items');
    await page.getByRole('group', { name: 'Which items' }).getByRole('button', { name: 'Open' }).click();
    await look('the filter');
    await page.getByRole('list', { name: 'Items' }).getByRole('button').first().click();
    await look('the details');
    await palette(page, 'notices');
    await look('the palette');
    await page.keyboard.press('Enter');
    await look('the palette that closes');
    await page.setViewportSize({ width: 500, height: 800 });
    await page.waitForFunction(() => document.querySelector('[data-slot="app-shell"]')?.dataset.sidebar === 'drawer');
    await page.locator('[data-slot="title-bar"] button').first().click();
    await page.getByRole('dialog').waitFor();
    await look('the drawer');
    assert.deepEqual(moving, []);
    assert.deepEqual(scripts.filter((script) => MOTION.test(script)), []);
  });

  await onPage('what a press does is done at once, with the movements all but stopped', { own: true, width: 1000 }, async (page) => {
    await page.waitForFunction(() => window.calls.some(([name]) => name === 'plugin:imago-shell|ready'));
    const engine = await page.context().newCDPSession(page);
    await engine.send('Animation.enable');
    await engine.send('Animation.setPlaybackRate', { playbackRate: 0.001 });
    page.setDefaultTimeout(1500);
    await open(page, 'notices');
    await page.getByRole('textbox', { name: 'Words' }).waitFor();
    assert.ok(await movements(page) > 0, 'nothing moves: the test shows nothing');
    await palette(page, 'go to items');
    await page.keyboard.press('Enter');
    await page.getByRole('list', { name: 'Items' }).waitFor();
    await page.waitForFunction(() => document.activeElement?.getAttribute('data-slot') === 'app-shell-content');
    await page.getByRole('group', { name: 'Which items' }).getByRole('button', { name: 'Caution' }).press('Enter');
    assert.equal(await page.getByRole('list', { name: 'Items' }).getByRole('listitem').count(), 2);
    await page.getByRole('list', { name: 'Items' }).getByRole('button').first().press('Enter');
    await page.locator('[data-slot="inspector-body"]').waitFor();
    await page.evaluate(() => window.emit('window-shown', null));
    await page.getByText('The window is back.').waitFor();
  });

  const TAURI = /\/(?:core|event|window|webview)-[\w-]+\.js$/;
  await onPage('in a browser there are no window buttons, and nothing of Tauri is loaded', {}, async (page, scripts) => {
    for (const view of TABS) await open(page, view);
    assert.equal(await page.locator('[data-slot="window-controls"]').count(), 0);
    await open(page, 'window');
    assert.equal(await page.getByRole('switch', { name: 'Glass' }).count(), 0, 'a browser has no glass to set');
    assert.equal(await page.evaluate(() => document.documentElement.dataset.material ?? null), null);
    assert.deepEqual(scripts.filter((script) => TAURI.test(script)), []);
    assert.ok(scripts.length > 0);
  });

  await onPage('in a window the bar has its buttons, and the window is told what it must be', { system: 'dark', own: true }, async (page, scripts) => {
    const calls = (command) => page.evaluate((name) => window.calls.filter(([each]) => each === name).map(([, args]) => args), command);
    const called = (command) => page.waitForFunction((name) => window.calls.some(([each]) => each === name), command);
    assert.equal(await page.locator('[data-slot="window-controls"] button').count(), 3);
    assert.equal(await page.locator('[data-slot="title-bar"][data-tauri-drag-region]').count(), 1);
    await called('plugin:imago-shell|ready');
    // So that the test above can fail: in a window what it looks for is loaded.
    assert.ok(scripts.some((script) => TAURI.test(script)), `nothing of Tauri was loaded: ${scripts.join(' ')}`);
    await page.waitForTimeout(400);
    assert.equal((await calls('plugin:imago-shell|ready')).length, 1, 'ready is said once');
    const log = await page.evaluate(() => window.log);
    assert.ok(log.indexOf('plugin:imago-shell|set_theme answered') < log.indexOf('plugin:imago-shell|ready'), 'the window is shown in its theme');

    assert.deepEqual(await calls('plugin:imago-shell|set_theme'), [{ theme: 'dark', resolved: 'dark' }]);
    // The system's look on a dark system draws the same scheme: the choice is told all the same.
    await palette(page, 'system theme');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.calls.filter(([name]) => name === 'plugin:imago-shell|set_theme').length === 2);
    assert.deepEqual((await calls('plugin:imago-shell|set_theme'))[1], { theme: 'system', resolved: 'dark' });
    await page.emulateMedia({ colorScheme: 'light' });
    await page.waitForFunction(() => window.calls.filter(([name]) => name === 'plugin:imago-shell|set_theme').length === 3);
    assert.deepEqual((await calls('plugin:imago-shell|set_theme'))[2], { theme: 'system', resolved: 'light' });

    const box = await page.locator('[data-window-control="maximize"]').boundingBox();
    assert.deepEqual((await calls('plugin:imago-shell|caption')).at(-1), { x: Math.round(box.x), y: Math.round(box.y), width: Math.round(box.width), height: Math.round(box.height) });
    await page.evaluate(() => window.emit('caption-maximize', { hover: true, pressed: false }));
    await page.locator('[data-window-control="maximize"][data-os-state="hover"]').waitFor();

    assert.deepEqual(await calls('plugin:imago-shell|chrome'), [], 'the window has its own title until the app says another');
    await page.getByRole('button', { name: 'Check all' }).click();
    // Each progress value lasts only 300 ms. A locator's polling interval can skip the halfway point.
    await page.waitForFunction(() => document.querySelector('[role="progressbar"][aria-valuenow="50"]')?.checkVisibility());
    await shot(page, 'window-job');
    await page.getByText('All items are checked.').waitFor({ timeout: 15000 });
    await page.waitForFunction(() => window.calls.filter(([name]) => name === 'plugin:imago-shell|chrome').at(-1)[1].progress === null);
    const jobs = await calls('plugin:imago-shell|chrome');
    assert.deepEqual(jobs[0], { title: 'Imago demo', progress: 0 });
    assert.deepEqual(jobs.at(-1), { title: 'Imago demo', progress: null });
    const together = await page.evaluate(() => window.together);
    assert.deepEqual([together['plugin:imago-shell|chrome'], together['plugin:imago-shell|set_theme']], [1, 1], 'the next call waits for the answer to the one before');
    assert.ok(jobs.length < 12, `${jobs.length} calls: of the values that came meanwhile only the last is sent`);
    await open(page, 'window');
    await page.getByRole('button', { name: 'Title of the window' }).click();
    await page.waitForFunction(() => window.calls.filter(([name]) => name === 'plugin:imago-shell|chrome').at(-1)[1].title === '3 items · Imago demo');
    assert.equal(await page.title(), '3 items · Imago demo');

    await page.keyboard.press('Control+Equal');
    await page.waitForFunction(() => window.calls.some(([name, args]) => name === 'plugin:webview|set_webview_zoom' && args.value === 1.1));
    assert.equal(await page.evaluate(() => localStorage.getItem('imago.zoom')), '1.1');
    await page.getByText('110%').waitFor();
    await page.getByRole('button', { name: 'Reset zoom' }).click();
    await page.waitForFunction(() => window.calls.filter(([name]) => name === 'plugin:webview|set_webview_zoom').at(-1)[1].value === 1);
    await page.getByText('100%').waitFor();
    assert.equal(await page.evaluate(() => localStorage.getItem('imago.zoom')), '1');

    // The keys of the browser are taken away, but not in the place the app named in `ownKeysIn`; and a command's key is not run there.
    const refused = (selector, key) => page.evaluate(([where, name]) => {
      const event = new KeyboardEvent('keydown', { key: name, code: `Key${name.toUpperCase()}`, ctrlKey: true, bubbles: true, cancelable: true });
      document.querySelector(where).dispatchEvent(event);
      return event.defaultPrevented;
    }, [selector, key]);
    assert.equal(await refused('[data-engine]', 'r'), false, 'Ctrl+R reaches the engine');
    assert.equal(await refused('body', 'r'), true, 'Ctrl+R elsewhere is refused');
    await page.evaluate(() => document.querySelector('[data-engine]').dispatchEvent(new KeyboardEvent('keydown', { key: 'k', code: 'KeyK', ctrlKey: true, bubbles: true, cancelable: true })));
    assert.equal(await page.getByRole('dialog').count(), 0, 'Ctrl+K in the engine opens no palette');

    await page.evaluate(() => window.emit('window-shown', null));
    await page.getByText('The window is back.').waitFor();

    await page.evaluate(() => window.refused.push('plugin:window|minimize'));
    await page.click('[data-window-control="minimize"]');
    await page.getByText('The window did not answer (minimize): refused').waitFor();
    await page.evaluate(() => window.refused.push('plugin:imago-shell|chrome'));
    await page.getByRole('button', { name: 'Its own title' }).click();
    await page.waitForFunction(() => document.title === 'Imago demo');
    assert.equal(await page.getByText(/chrome/).count(), 0, 'what the page tells by itself is not said to the person');
  });

  // WebView2 writes the page's storage some seconds late: after it dies, what the browser keeps is old, or gone.
  const themes = (page) => page.evaluate(() => window.calls.filter(([name]) => name === 'plugin:imago-shell|set_theme').map(([, args]) => args));
  const drawn = (page) => page.waitForFunction(() => window.calls.some(([name]) => name === 'plugin:imago-shell|ready'));
  for (const [before, chosen] of [['none', undefined], ['another', 'dark']]) {
    await onPage(`in a window the theme it keeps is the page's, with ${before} in the browser`, { system: 'dark', own: true, kept: 'light', scheme: chosen }, async (page) => {
      await drawn(page);
      assert.equal(await scheme(page), 'light');
      assert.equal(await page.evaluate(() => localStorage.getItem('imago.scheme')), 'light');
      assert.deepEqual(await themes(page), [{ theme: 'light', resolved: 'light' }]);
    });
  }

  await onPage('a window that keeps none is told the browser\'s', { system: 'dark', own: true, scheme: 'light' }, async (page) => {
    await drawn(page);
    assert.deepEqual(await themes(page), [{ theme: 'light', resolved: 'light' }]);
  });

  await onPage('a window that does not say which theme it keeps is told none until the person chooses', { own: true, scheme: 'dark', refused: ['plugin:imago-shell|kept_theme'] }, async (page) => {
    const told = (count) => page.waitForFunction((n) => window.calls.filter(([name]) => name === 'plugin:imago-shell|set_theme').length === n, count);
    await drawn(page);
    assert.equal(await scheme(page), 'dark');
    assert.deepEqual(await themes(page), []);
    for (const word of ['light', 'dark']) {
      await palette(page, `${word} theme`);
      await page.keyboard.press('Enter');
      await told(word === 'light' ? 1 : 2);
    }
    assert.deepEqual(await themes(page), [{ theme: 'light', resolved: 'light' }, { theme: 'dark', resolved: 'dark' }]);
  });

  // The switch of the bar: its name says what a press does, and it is the palette's command of the other scheme.
  const switcher = (page) => page.locator('[data-slot="title-bar"]').getByRole('button', { name: /^Switch to (light|dark)$/ });
  const kept = (page) => page.evaluate(() => localStorage.getItem('imago.scheme'));
  for (const width of [340, 1440]) {
    await onPage(`the switch of the bar draws the other scheme at one press, and the choice is kept, at ${width}`, { width, system: 'light' }, async (page) => {
      const button = switcher(page);
      await page.locator('[data-slot="title-bar"]').getByRole('button', { name: 'Switch to light' }).waitFor();
      const bar = await page.locator('[data-slot="title-bar"]').boundingBox();
      const [own, commands] = [await button.boundingBox(), await page.locator('[data-slot="title-bar"]').getByRole('button', { name: /^Commands/ }).boundingBox()];
      assert.ok(own.x + own.width <= commands.x && own.y >= bar.y && own.y + own.height <= bar.y + bar.height, 'the switch is in the bar, before Commands');
      const before = await places(page);
      await button.click();
      await page.waitForFunction(() => document.documentElement.dataset.scheme === 'light');
      assert.equal(await kept(page), 'light');
      await page.getByRole('button', { name: 'Switch to dark' }).waitFor();
      assert.deepEqual(await places(page), before, 'the press moves nothing of the bar');
      assert.deepEqual(await overflow(page), []);
      await shot(page, `switch-light-${width}`);
      await page.reload();
      await page.waitForSelector('[data-slot="app-shell"]');
      assert.equal(await scheme(page), 'light');
      // From the keyboard too.
      await page.getByRole('button', { name: 'Switch to dark' }).focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => document.documentElement.dataset.scheme === 'dark');
      assert.equal(await kept(page), 'dark');
      await shot(page, `switch-dark-${width}`);
    });
  }

  await onPage("the system's look, then a press of the switch: the other scheme, chosen", { system: 'dark' }, async (page) => {
    await palette(page, 'system theme');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => localStorage.getItem('imago.scheme') === 'system');
    assert.equal(await scheme(page), 'dark');
    await switcher(page).click();
    await page.waitForFunction(() => document.documentElement.dataset.scheme === 'light');
    assert.equal(await kept(page), 'light');
    await palette(page, 'theme');
    assert.equal(await optionDescription(page.getByRole('option').filter({ hasText: 'Light theme' })), 'Checked', 'the palette shows the choice');
  });

  await onPage('the switch is as big as a finger needs', { width: 500, touch: true }, async (page) => {
    assert.ok(await page.evaluate(() => matchMedia('(pointer: coarse)').matches), 'the page is not told of a finger: the test shows nothing');
    const box = await switcher(page).boundingBox();
    // Sigrid 6.21 draws coarse controls at 36px and lays a 44px hit area around them (.touch-area::after).
    const hit = await switcher(page).evaluate((el) => {
      const area = getComputedStyle(el, '::after');
      return area.content === 'none' ? null : { width: parseFloat(area.width), height: parseFloat(area.height) };
    });
    const width = Math.max(box.width, hit?.width ?? 0);
    const height = Math.max(box.height, hit?.height ?? 0);
    assert.ok(box.width >= 36 && box.height >= 36, `the switch is drawn ${box.width} by ${box.height}`);
    assert.ok(width >= 44 && height >= 44, `the switch target is ${width} by ${height}`);
    assert.deepEqual(await overflow(page), []);
  });

  await onPage('in a window the switch tells the window its theme', { own: true, system: 'dark' }, async (page) => {
    await drawn(page);
    await switcher(page).click();
    await page.waitForFunction(() => window.calls.filter(([name]) => name === 'plugin:imago-shell|set_theme').length === 2);
    assert.deepEqual((await themes(page)).at(-1), { theme: 'light', resolved: 'light' });
  });

  const glassCalls = (page) => page.evaluate(() => window.calls.filter(([name]) => name === 'plugin:imago-shell|set_glass').map(([, args]) => args));
  const material = (page) => page.evaluate(() => document.documentElement.dataset.material ?? null);
  const glassOption = async (page) => {
    await palette(page, 'glass');
    return page.getByRole('option').filter({ hasText: 'Glass' });
  };
  await onPage('in a window glass is a command of the look and a setting, told to the window and drawn by the page', { own: true }, async (page) => {
    await drawn(page);
    const log = await page.evaluate(() => window.log);
    assert.ok(log.indexOf('plugin:imago-shell|kept_glass answered') < log.indexOf('plugin:imago-shell|ready'), 'the window says its glass before the page is drawn');
    assert.deepEqual([await glassCalls(page), await material(page)], [[], null], 'a window that is not glass is told nothing at the start');
    const option = await glassOption(page);
    assert.equal(await optionDescription(option), 'Unchecked');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.documentElement.dataset.material === 'glass');
    await page.waitForFunction(() => window.calls.some(([name]) => name === 'plugin:imago-shell|set_glass'));
    assert.deepEqual(await glassCalls(page), [{ glass: true }]);
    // The levels of the suite: what floats takes its glass too.
    assert.equal(await page.evaluate(() => document.documentElement.dataset.float), 'glass');
    await shot(page, 'window-glass');
    assert.equal(await optionDescription(await glassOption(page)), 'Checked');
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    // A theme chosen under glass keeps it.
    await palette(page, 'light theme');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.documentElement.dataset.scheme === 'light');
    assert.equal(await material(page), 'glass');
    await open(page, 'window');
    const setting = page.getByRole('switch', { name: 'Glass' });
    assert.equal(await setting.isChecked(), true);
    await setting.focus();
    await page.keyboard.press('Space');
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-material'));
    await page.waitForFunction(() => window.calls.filter(([name]) => name === 'plugin:imago-shell|set_glass').length === 2);
    assert.deepEqual(await glassCalls(page), [{ glass: true }, { glass: false }]);
    assert.deepEqual(await overflow(page), []);
  });

  await onPage('a window that is glass starts the page as glass, and is told nothing', { own: true, glass: true }, async (page) => {
    await drawn(page);
    assert.equal(await material(page), 'glass');
    assert.deepEqual(await glassCalls(page), []);
    assert.equal(await optionDescription(await glassOption(page)), 'Checked');
  });

  await onPage('a window that does not say whether it is glass draws the page without it', { own: true, refused: ['plugin:imago-shell|kept_glass'], expected: 'kept_glass' }, async (page) => {
    await drawn(page);
    assert.deepEqual([await material(page), await glassCalls(page)], [null, []]);
    await (await glassOption(page)).click();
    await page.waitForFunction(() => document.documentElement.dataset.material === 'glass');
    await page.waitForFunction(() => window.calls.some(([name]) => name === 'plugin:imago-shell|set_glass'));
    assert.deepEqual(await glassCalls(page), [{ glass: true }]);
  });

  // A second window of the app (secondary.html, started with `{ secondary: true }`): in a window of its own, the shell asks the plugin
  // nothing, the page paints no ground, and it follows the scheme the main window keeps.
  for (const [chosen, system] of [['dark', 'light'], ['light', 'dark']]) {
    const name = `a second window, ${chosen}`;
    const context = await browser.newContext({ viewport: { width: 440, height: 220 }, colorScheme: system });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const problems = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error' || message.type() === 'warning') problems.push(message.text()); });
    await page.addInitScript((value) => { localStorage.setItem('imago.scheme', value); }, chosen);
    await page.addInitScript(fakeWindow, { kept: null, glass: false, refused: [] });
    try {
      await page.goto(`${url}secondary.html`);
      const card = page.getByRole('region', { name: 'A notice' });
      await card.waitFor();
      await page.evaluate(() => document.fonts.ready);
      // It asked the plugin nothing; the main window's page, in the same fake window, asks it.
      assert.deepEqual((await page.evaluate(() => window.calls.map(([name]) => name))).filter((name) => name.startsWith('plugin:imago-shell|')), []);
      // No ground: the page and the body are transparent, and the material is the clear one.
      assert.deepEqual(await page.evaluate(() => [document.documentElement.dataset.material, getComputedStyle(document.documentElement).backgroundColor, getComputedStyle(document.body).backgroundColor]), ['clear', 'rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0)']);
      assert.equal(await scheme(page), chosen);
      // No frame, and no shell's command: the card is all the page holds.
      assert.equal(await page.locator('[data-slot="app-shell"], [data-slot="title-bar"]').count(), 0);
      // The main window changes the scheme; this page, of the same origin, follows it.
      const other = chosen === 'dark' ? 'light' : 'dark';
      await page.evaluate((value) => { localStorage.setItem('imago.scheme', value); window.dispatchEvent(new StorageEvent('storage', { key: 'imago.scheme', newValue: value })); }, other);
      await page.waitForFunction((value) => document.documentElement.dataset.scheme === value, other);
      assert.deepEqual(await page.evaluate(() => window.calls.map(([name]) => name)).then((names) => names.filter((call) => call.startsWith('plugin:imago-shell|'))), [], 'a choice made elsewhere is not told to the plugin');
      await page.screenshot({ path: join(shots, `second-window-${chosen}.png`), omitBackground: true });
      assert.deepEqual(problems, []);
      console.log(`ok   ${name}`);
    } catch (error) {
      failures.push(name);
      console.log(`FAIL ${name}\n     ${String(error?.stack ?? error).split('\n').slice(0, 24).join('\n     ')}${problems.length ? `\n     the page said: ${problems.join(' | ')}` : ''}`);
    }
    await context.close();
  }

  await onPage('Android sends the scheme and haptics once, dismisses overlays and confirms exit even with kept notices',
    { width: 390, touch: true, mobile: true, android: true, query: '?kept', reduced: true }, async (page) => {
      await page.waitForFunction(() => window.pressBack && window.log.includes('set_system_bars'));
      const calls = (command) => page.evaluate((name) => window.calls.filter(([cmd]) => cmd === name).map(([, args]) => args), command);
      assert.equal((await calls('set_system_bars')).at(-1).theme, 'dark');
      await page.getByRole('button', { name: 'Switch to light' }).click();
      await page.waitForFunction(() => window.calls.some(([cmd, args]) => cmd === 'set_system_bars' && args.theme === 'light'));
      const bars = (await calls('set_system_bars')).at(-1);
      assert.equal(bars.background, await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-paper').trim()));
      assert.equal(await page.evaluate(() => window.log.some((cmd) => cmd.startsWith('plugin:imago-shell|'))), false);
      await page.keyboard.press('Control+Shift+U');
      await page.getByRole('tab', { name: 'Controls' }).click();
      const impacts = () => calls('plugin:haptics|impact_feedback');
      const before = (await impacts()).length;
      await page.getByRole('button', { name: 'Primary action' }).click();
      await still(page);
      assert.equal((await impacts()).length, before + 1);
      await palette(page, '');
      const back = () => page.evaluate(() => window.pressBack());
      const prompt = page.getByText('Press back again to exit');
      await back();
      await page.getByRole('dialog').waitFor({ state: 'hidden' });
      assert.equal(await prompt.count(), 0);
      await back();
      await prompt.waitFor();
      assert.equal((await calls('plugin:app|exit')).length, 0);
      await back();
      await page.waitForFunction(() => window.log.includes('plugin:app|exit'));
      assert.deepEqual(await calls('plugin:app|exit'), [{ code: 0 }]);
    });

  for (const width of [340, 1440]) {
    const touch = width === 340;
    await onPage(`the complete preset gallery keeps the frame and preferences at ${width}`,
      { width, touch, mobile: touch, reduced: true }, async (page, scripts) => {
        await page.keyboard.press('Control+Shift+U');
        const gallery = page.getByRole('radiogroup', { name: 'Window theme' });
        await gallery.waitFor();
        const choices = () => page.evaluate(() => ['imago-demo.motion', 'imago-demo.sound'].map((key) => localStorage.getItem(key)));
        const original = await choices();
        assert.equal(scripts.some((path) => path.includes('/icons-')), false, 'optional icons should load on demand');
        for (const { id, label, font, soundPack } of THEME_PRESETS) {
          const tile = gallery.getByRole('radio', { name: label, exact: true });
          await tile.click();
          await page.waitForFunction((face) => document.documentElement.dataset.font === face, font === DEFAULT_FONT ? undefined : font);
          await page.getByText(new RegExp(`icons · ${soundPack} sounds`)).waitFor();
          assert.equal(await tile.getAttribute('aria-checked'), 'true');
          assert.equal(await page.locator('[data-slot="app-shell"]').count(), 1);
          for (const chosen of ['dark', 'light']) {
            if (await scheme(page) !== chosen) await page.getByRole('button', { name: `Switch to ${chosen}` }).click();
            await page.evaluate(() => document.fonts.ready);
            assert.equal(await scheme(page), chosen);
            assert.equal(await page.locator('[data-icon-empty]').count(), 0, id);
            assert.deepEqual(await overflow(page), [], id);
            assert.deepEqual(await audit(page, touch), [], id);
            if (!touch) await shot(page, `studio-${id}-${chosen}`);
            // Quiet chrome also changes the radii of checkboxes and segmented controls.
            if (id === 'ashfall') {
              await page.getByRole('tab', { name: 'Controls' }).click();
              assert.deepEqual(await audit(page, touch), [], id);
              await page.getByRole('tab', { name: 'Look' }).click();
            }
          }
        }
        await page.getByRole('button', { name: 'Reset look' }).click();
        await page.waitForFunction(() => document.documentElement.dataset.font === 'system');
        assert.equal(await scheme(page), 'light');
        assert.deepEqual(await choices(), original);
      });
  }

  await onPage('UI Studio actions copy the edited endpoint, confirm, expand and sort', {}, async (page) => {
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.keyboard.press('Control+Shift+U');
    await page.getByRole('tab', { name: 'Controls' }).click();
    await page.getByRole('textbox', { name: 'Command endpoint' }).fill('example.com/test');
    await page.getByRole('button', { name: 'Copy endpoint' }).click();
    await page.waitForFunction(async () => await navigator.clipboard.readText() === 'https://example.com/test');
    await page.getByRole('button', { name: 'Save draft' }).click();
    await page.locator('button[aria-busy="true"]').waitFor();
    await page.getByText('Saved', { exact: true }).first().waitFor();
    await page.getByRole('tab', { name: 'Layouts' }).click();
    const card = page.getByRole('button', { name: 'Build progress' });
    assert.equal(await card.getAttribute('aria-expanded'), 'false');
    await card.click();
    assert.equal(await card.getAttribute('aria-expanded'), 'true');
    const layer = page.getByRole('columnheader', { name: /Layer/ });
    await layer.getByRole('button').click();
    assert.equal(await layer.getAttribute('aria-sort'), 'ascending');
    assert.match(await page.getByRole('row').nth(1).innerText(), /Application/);
    await page.getByRole('button', { name: 'Columns', exact: true }).click();
    await page.getByRole('menuitemcheckbox', { name: 'Responsibility' }).click();
    assert.equal(await page.getByRole('columnheader', { name: 'Responsibility' }).count(), 0);
  });

  // The Studio tabs fit at every frame width in both schemes.
  for (const chosen of ['dark', 'light']) {
    for (const width of WIDTHS) {
      await onPage(`UI Studio tabs have no overflow at ${width}, ${chosen}`, { width, scheme: chosen }, async (page) => {
        await page.locator('[data-slot="title-bar"]').getByRole('button', { name: 'UI Studio' }).click();
        await page.getByRole('tablist', { name: 'Studio sections' }).waitFor();
        for (const tabName of ['Look', 'Controls', 'Layouts', 'Events']) {
          await page.getByRole('tab', { name: tabName }).click();
          await still(page);
          if (width === 1440) await shot(page, `studio-${tabName.toLowerCase()}-${chosen}`);
          assert.deepEqual(await overflow(page), [], `studio ${tabName} at ${width}, ${chosen}: overflow`);
          assert.deepEqual(await audit(page), [], `studio ${tabName} at ${width}, ${chosen}: the page as drawn`);
        }
      });
    }
  }

  await onPage('UI Studio: the app colour live, sounds and the interaction bridge Z undo work end to end', { width: 1440, scheme: 'dark' }, async (page) => {
    await page.keyboard.press('Control+Shift+U');
    await page.getByRole('tablist', { name: 'Studio sections' }).waitFor();

    // The app's colour, live through the shell (`useLook`): a colour of the suite and one of the person's own make the whole
    // theme again at once; going back restores the app's own.
    const primary = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim());
    const before = await primary();
    const back = page.getByRole('button', { name: 'Reset look' });
    assert.equal(await back.getAttribute('aria-disabled'), 'true', 'the app\'s own colour has nothing to go back to');
    // A swatch's own input is hidden: the person presses the swatch, which is its label.
    await page.locator('label', { has: page.getByRole('radio', { name: 'Xiox' }) }).click();
    await page.waitForFunction((prev) => getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim() !== prev, before);
    const xiox = await primary();
    await page.getByRole('button', { name: 'Theme color: Pick any color' }).click();
    const hex = page.locator('[data-slot="color-picker-hex"]');
    await hex.fill('#2e8b57');
    await hex.press('Tab');
    await page.waitForFunction((prev) => getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim() !== prev, xiox);
    await page.keyboard.press('Escape');
    await hex.waitFor({ state: 'hidden' });

    const harmony = page.getByRole('radiogroup', { name: 'Harmony' });
    const tone = page.getByRole('radiogroup', { name: 'Tone' });
    await harmony.getByRole('radio', { name: 'Analogous' }).click();
    await tone.getByRole('radio', { name: 'Vivid' }).click();
    assert.equal(await harmony.getByRole('radio', { checked: true }).innerText(), 'Analogous');
    assert.equal(await tone.getByRole('radio', { checked: true }).innerText(), 'Vivid');
    const spot = page.getByRole('radiogroup', { name: 'Spot color' });
    const automatic = spot.getByRole('radio', { name: 'Automatic' });
    const none = spot.getByRole('radio', { name: 'None' });
    assert.equal(await automatic.getAttribute('aria-checked'), 'true');
    await none.click();
    assert.equal(await none.getAttribute('aria-checked'), 'true');
    await automatic.click();
    assert.equal(await automatic.getAttribute('aria-checked'), 'true');

    // Opt-in interaction sounds, the shell's (`useSoundChoice` into Sigrid's `SoundSettings`): off until the person turns them on,
    // kept under the app's key, toggled cleanly with keyboard Space, and untouched by a reset of the visual look.
    const soundKept = () => page.evaluate(() => JSON.parse(localStorage.getItem('imago-demo.sound') ?? 'null'));
    const soundSwitch = page.getByRole('switch', { name: 'Interaction sounds' });
    assert.equal(await soundSwitch.isChecked(), false);
    assert.equal(await soundKept(), null, 'a choice nobody made is not kept as one');
    await soundSwitch.focus();
    await page.keyboard.press('Space');
    assert.equal(await soundSwitch.isChecked(), true);
    assert.equal((await soundKept()).enabled, true);

    await back.click();
    await page.waitForFunction((want) => getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim() === want && document.documentElement.dataset.density === 'compact', before);
    assert.equal(await harmony.getByRole('radio', { checked: true }).innerText(), 'Complementary');
    assert.equal(await tone.getByRole('radio', { checked: true }).innerText(), 'Balanced');
    assert.equal(await soundSwitch.isChecked(), true, 'resetting visual look must not turn off interaction sounds');
    await soundSwitch.focus();
    await page.keyboard.press('Space');
    assert.equal(await soundSwitch.isChecked(), false);
    assert.equal((await soundKept()).enabled, false);

    // Interaction bridge + automatic shell Undo + Z key (R12) + distant cue + zero orphans.
    await page.getByRole('tab', { name: 'Events' }).click();
    assert.deepEqual(await page.evaluate(() => window.__sigridInteractions?.orphans()), { commands: [], cues: [] });
    await page.getByRole('button', { name: 'Archive sample' }).click();
    await page.getByText('Archived «Release checklist»').waitFor();
    assert.equal(await page.getByRole('list', { name: 'Studio samples' }).getByRole('listitem').count(), 2);
    const traceAfterArchive = await page.evaluate(() => window.__sigridInteractions?.events().map((e) => `${e.kind}:${e.commandId ?? ''}`) ?? []);
    assert.ok(traceAfterArchive.includes('commit:studio.archive'), traceAfterArchive.join(', '));

    await page.keyboard.press('z');
    await page.getByText('Archived «Release checklist»').waitFor({ state: 'hidden' });
    assert.equal(await page.getByRole('list', { name: 'Studio samples' }).getByRole('listitem').count(), 3);
    const traceAfterUndo = await page.evaluate(() => window.__sigridInteractions?.events().map((e) => `${e.kind}:${e.source}:${e.commandId ?? ''}`) ?? []);
    assert.ok(traceAfterUndo.includes('undo:keyboard:studio.archive'), traceAfterUndo.join(', '));

    // An undo that fails says so in the place of its notice, as an error that stays, and its button tries it again.
    // A checkbox's own input is hidden: the person presses its label.
    await page.getByText('Fail the next undo of an archived sample once', { exact: true }).click();
    assert.equal(await page.getByRole('checkbox', { name: 'Fail the next undo of an archived sample once' }).isChecked(), true);
    await page.getByRole('button', { name: 'Archive sample' }).click();
    await page.getByText('Archived «Release checklist»', { exact: true }).waitFor();
    await page.keyboard.press('z');
    await page.getByText('Could not undo: Archived «Release checklist»', { exact: true }).waitFor();
    // The notice that offered the undo gives way to the failure.
    await page.getByText('Archived «Release checklist»', { exact: true }).waitFor({ state: 'hidden' });
    assert.equal(await page.getByRole('list', { name: 'Studio samples' }).getByRole('listitem').count(), 2, 'nothing was taken back');
    await page.getByRole('button', { name: /^Retry undo/ }).click();
    await page.getByText('Could not undo: Archived «Release checklist»', { exact: true }).waitFor({ state: 'hidden' });
    assert.equal(await page.getByRole('list', { name: 'Studio samples' }).getByRole('listitem').count(), 3);

    // Hold-to-confirm destructive button (`Button hold`): plain click is ignored, 500ms hold commits + offers Z undo.
    const clearBtn = page.getByRole('button', { name: 'Hold to clear' });
    await clearBtn.scrollIntoViewIfNeeded();
    await clearBtn.click();
    assert.equal(await page.getByRole('list', { name: 'Studio samples' }).getByRole('listitem').count(), 3, 'plain click must not trigger hold button');
    const clearBox = await clearBtn.boundingBox();
    await page.mouse.move(clearBox.x + clearBox.width / 2, clearBox.y + clearBox.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(650);
    await page.mouse.up();
    await page.getByText('Cleared 3 samples', { exact: true }).waitFor();
    const traceAfterHold = await page.evaluate(() => window.__sigridInteractions?.events().map((e) => `${e.kind}:${e.source}:${e.tone}`) ?? []);
    assert.ok(traceAfterHold.includes('detent:pointer:detent'), traceAfterHold.join(', '));
    assert.ok(traceAfterHold.includes('commit:pointer:delete'), traceAfterHold.join(', '));

    // FormField error recoil emits a reject event on the bridge with no false commit on failed validation.
    const commitsBeforeValidate = await page.evaluate(() => window.__sigridInteractions?.events().filter((e) => e.kind === 'commit').length ?? 0);
    await page.getByRole('button', { name: 'Validate tag' }).click();
    await page.getByText('Enter a tag before validating.').waitFor();
    const traceAfterReject = await page.evaluate(() => window.__sigridInteractions?.events().map((e) => `${e.kind}:${e.label ?? ''}`) ?? []);
    assert.ok(traceAfterReject.includes('reject:Sample tag'), traceAfterReject.join(', '));
    assert.equal(
      await page.evaluate(() => window.__sigridInteractions?.events().filter((e) => e.kind === 'commit').length ?? 0),
      commitsBeforeValidate,
      'failed validation must not emit a commit event',
    );

    // Adding a tag after clearing is preserved when Z undoes Hold to clear, and duplicate tags are rejected cleanly.
    const tagInput = page.getByPlaceholder('e.g. release-check');
    await tagInput.fill('release-check');
    await page.getByRole('button', { name: 'Validate tag' }).click();
    assert.equal(await page.getByRole('list', { name: 'Studio samples' }).getByRole('listitem').count(), 1);
    await page.keyboard.press('z');
    await page.getByText('Cleared 3 samples', { exact: true }).waitFor({ state: 'hidden' });
    assert.equal(await page.getByRole('list', { name: 'Studio samples' }).getByRole('listitem').count(), 4);

    await tagInput.fill('Release checklist');
    await page.getByRole('button', { name: 'Validate tag' }).click();
    await page.getByText('That tag is already in the list.').waitFor();
    assert.equal(await page.getByRole('list', { name: 'Studio samples' }).getByRole('listitem').count(), 4);
    assert.equal(
      await page.evaluate(() => window.__sigridInteractions?.events().filter((e) => e.kind === 'commit').length ?? 0),
      commitsBeforeValidate + 1,
      'duplicate tag rejection must not emit a commit event',
    );
  });

  await onPage('an app in Italian: the shell and Sigrid\'s parts speak it by themselves, with its dates and numbers', { query: '?it' }, async (page) => {
    assert.equal(await page.evaluate(() => document.documentElement.lang), 'it');
    const bar = page.locator('[data-slot="title-bar"]');
    // The shell's words, and Sigrid's.
    await bar.getByRole('button', { name: 'Passa al tema chiaro' }).waitFor();
    await bar.getByRole('button', { name: /^Comandi/ }).waitFor();
    await palette(page, 'tema');
    assert.deepEqual(await page.getByRole('option').allTextContents(), ['Tema chiaro', 'Tema scuro', 'Tema di sistema']);
    await page.keyboard.press('Escape');
    await palette(page, 'movimento');
    assert.deepEqual(await page.getByRole('option').allTextContents(), ['Movimento ricco', 'Movimento calmo', 'Movimento minimo', 'Nessun movimento']);
    await page.keyboard.press('Escape');
    // The key of the search, where the view has one, is named in the foot in the app's language.
    assert.match(await page.locator('[data-slot="key-hints"]').textContent(), /Cerca in questa vista.*Regione successiva/);
    await shot(page, 'italian');
  });

  // The components gallery (examples/demo/src/gallery): every component of Sigrid's catalogue is drawn there, in the window of
  // the shell, or named under "Not drawn here" with the reason. Over each block a turn of the wheel scrolls something
  // wherever a box around the pointer still has room: the box itself when it has more to show, else the page. Chromium
  // (and WebView2) stops the wheel at a box with `overscroll-behavior: contain` even when it has nothing to scroll, and
  // that froze Muro's Sync page over its table (2026-12-12). A block that keeps the wheel on purpose says why, and is left out.
  const catalogue = JSON.parse(readFileSync(join(root, 'node_modules', '@acaprino', 'sigrid', 'agents', 'catalog.json'), 'utf8'));
  const components = [...new Set(catalogue.entries.flatMap(({ files }) => files.flatMap((file) => (file.components ?? []).map(({ name }) => name))))];
  for (const [width, chosen] of [[1440, 'dark'], [390, 'light']]) {
    await onPage(`the components gallery: every component, and the wheel scrolls over each, at ${width}, ${chosen}`, { width, scheme: chosen }, async (page) => {
      await page.keyboard.press('Control+Shift+G');
      const main = page.locator('[data-slot="app-shell-content"]');
      await main.getByRole('heading', { name: 'Components', level: 1 }).waitFor();
      // The gallery's own sections, not the regions drawn inside a block (a ScrollArea is one too).
      const gallery = main.getByRole('heading', { name: 'Components', level: 1 }).locator('xpath=../..');
      const blocks = gallery.locator(':scope > section').filter({ hasNot: page.getByRole('heading', { name: 'Not drawn here' }) });
      const told = new Set();
      const notDrawn = await main.getByRole('region', { name: 'Not drawn here' }).getByRole('listitem').allTextContents();
      for (const line of notDrawn) told.add(line.split(':')[0].trim());
      const traps = [];
      const count = await blocks.count();
      assert.ok(count > 20, `the gallery draws ${count} blocks`);
      for (let index = 0; index < count; index++) {
        const block = blocks.nth(index);
        const title = await block.locator(':scope > div h2').first().textContent();
        const [names, owns] = await block.locator('p').evaluateAll((notes) => [notes[0]?.textContent ?? '', notes.some((note) => note.textContent.startsWith('Keeps the wheel:'))]);
        for (const name of names.split(' · ')) told.add(name.trim());
        if (owns) continue;
        await block.evaluate((element) => element.scrollIntoView({ block: 'start' }));
        const box = await block.boundingBox();
        const view = page.viewportSize();
        const top = Math.max(box.y, 0), bottom = Math.min(box.y + box.height, view.height);
        for (const fy of [0.2, 0.5, 0.8]) for (const fx of [0.25, 0.5, 0.75]) {
          const x = Math.round(box.x + box.width * fx), y = Math.round(top + (bottom - top) * fy);
          if (bottom - top < 8) continue;
          // Which way some box around the point still has room, and what was under the pointer.
          const at = await page.evaluate(([x, y]) => {
            const under = document.elementFromPoint(x, y);
            if (!under || under.closest('[role="dialog"], [data-slot="toolbar"], [data-slot="title-bar"], [data-slot="app-shell-status"], [data-slot="app-shell-actions"]')) return null;
            // The way a turn can go: the way the first box that keeps the wheel and has more than it shows still has room
            // (at its end it keeps the wheel on purpose, `overscroll-held`), else the way any box around the point has room.
            let down = false, up = false;
            for (let element = under; element; element = element.parentElement) {
              const style = getComputedStyle(element);
              if (!/auto|scroll/.test(style.overflowY)) continue;
              const below = element.scrollHeight - element.clientHeight - element.scrollTop > 2, above = element.scrollTop > 2;
              if (style.overscrollBehaviorY !== 'auto' && element.scrollHeight > element.clientHeight + 1) {
                down ||= below;
                up ||= !below && above;
                break;
              }
              down ||= below;
              up ||= above;
            }
            window.scrolled = 0;
            if (!window.counting) { window.counting = true; document.addEventListener('scroll', () => { window.scrolled++; }, true); }
            const name = (element) => element.tagName.toLowerCase() + (element.dataset.slot ? `[data-slot=${element.dataset.slot}]` : '');
            const path = [];
            for (let element = under, step = 0; element && step < 5; element = element.parentElement, step++) path.push(name(element));
            return { delta: down ? 90 : up ? -90 : 0, path: path.join(' < ') };
          }, [x, y]);
          if (!at || at.delta === 0) continue;
          await page.mouse.move(x, y);
          await page.mouse.wheel(0, at.delta);
          await page.waitForTimeout(80);
          if (await page.evaluate(() => window.scrolled) === 0) traps.push(`${title}: ${at.path}`);
          await block.evaluate((element) => element.scrollIntoView({ block: 'start' }));
        }
      }
      const missing = components.filter((name) => !told.has(name));
      assert.deepEqual(missing, [], 'every component of the catalogue is drawn in the gallery or named under "Not drawn here"');
      assert.deepEqual([...new Set(traps)], [], 'over these the wheel scrolled nothing');
    });
  }

  // For the eye: the top of Xiox, as Imago drew it on 2026-11-20 (tests/xiox), over the top of the demo, at twice its size.
  const tops = [];
  for (const chosen of ['dark', 'light']) {
    await onPage(`the top beside Xiox's, ${chosen}`, { width: 1180, scheme: chosen, own: true }, async (page) => {
      await still(page);
      tops.push(readFileSync(join(root, 'tests', 'xiox', `${chosen}.png`)), await page.screenshot({ clip: { x: 0, y: 0, width: 1180, height: 170 } }));
    });
  }
  const sheet = await browser.newPage({ viewport: { width: 2360, height: 800 } });
  await sheet.setContent(`<body style="margin:0">${tops.map((png) => `<img style="display:block;width:2360px;margin-bottom:12px;image-rendering:pixelated" src="data:image/png;base64,${png.toString('base64')}">`).join('')}`);
  await sheet.screenshot({ path: join(shots, 'compare.png'), fullPage: true });
} finally {
  await browser.close();
  server.close();
}
if (failures.length) {
  console.log(`\n${failures.length} failed: ${failures.join('; ')}`);
  process.exitCode = 1;
}
