// The demo: a small app on the shell, as an app of the suite writes it. It has its identity, its views and its screens; the
// frame, the palette, the notices, the look and the window are the shell's.
import { useEffect, useRef, useState } from 'react';
import { Badge, Button, Count, Icon, Progress, Separator, Spacer, Text } from '@acaprino/sigrid/primitives';
import { NavItem, Sidebar, SidebarGroup, SidebarRow, ToolbarButton } from '@acaprino/sigrid/layout';
import { formatKeys, useCommand } from '@acaprino/sigrid/assemblies';
import { AppWindow, defineApp, focusContent, startApp, useNotify, useWindow, type AppView } from '@acaprino/imago';
import '@acaprino/sigrid/styles.css';
import { DAILY_CHECK_INTERVAL, EMPTY_DRAFT, KINDS, STATES, keepDemoData, readDemoData, type Item, type Kind, type State } from './items';
import { Broken, Form, ItemDetails, Items, mend, Words } from './screens';
import { Studio } from './studio';
import { Gallery } from './gallery';

const DEMO = defineApp({
  id: 'imago-demo',
  name: 'Imago demo',
  // `?it`: the shell and Sigrid's parts speak Italian by themselves; the demo's own words stay as they are written.
  lang: new URLSearchParams(location.search).has('it') ? 'it' : 'en',
  // design-check-ignore-next-line color-value: the demo's accent, the one colour an app gives
  accent: '#006398',
  storage: { scheme: 'imago.scheme', zoom: 'imago.zoom', sidebar: 'imago.sidebar' },
  ownKeysIn: '[data-engine]',
  // `?kept`: the notices are kept, and drawn on their own screen.
  keepNotices: new URLSearchParams(location.search).has('kept'),
});

type View = 'items' | 'new' | 'notices' | 'broken' | 'window' | 'studio' | 'gallery';
type CheckJob = { ids: ReadonlySet<string>; daily: boolean; progress: number };

const VIEW_LABELS: Record<View, string> = {
  items: 'Items', new: 'New item', notices: 'Notices', broken: 'Failure', window: 'Window', studio: 'UI Studio', gallery: 'Components',
};
const VIEWS: readonly AppView<View>[] = [
  { id: 'items', label: VIEW_LABELS.items, command: 'Go to Items', icon: 'layers' },
  { id: 'notices', label: VIEW_LABELS.notices, command: 'Go to Notices', icon: 'info' },
];

function Demo() {
  const notify = useNotify();
  const window_ = useWindow();
  const [view, setView] = useState<View>('items');
  const [state, setState] = useState<State | null>(null);
  const [data, setData] = useState(readDemoData);
  const { items, draft, nextId } = data;
  const [tried, setTried] = useState(false);
  const [chosenId, setChosenId] = useState<string | null>(null);
  const chosen = items.find(({ id }) => id === chosenId) ?? null;
  const [asked, setAsked] = useState('');
  const [kind, setKind] = useState<Kind>('all');
  const submitted = useRef<string | null>(null);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => keepDemoData(data), [data]);
  useEffect(() => window_.onShown(() => notify('The window is back.')), [notify, window_]);
  // The job of the app: how far it is, in percent, while it runs.
  const [job, setJob] = useState<CheckJob | null>(null);
  useEffect(() => {
    window_.setProgress(job?.progress ?? null);
    if (job === null) return;
    const timer = setTimeout(() => {
      if (job.progress < 100) {
        setJob({ ...job, progress: job.progress + 10 });
        return;
      }
      const nextDailyCheck = Date.now() + DAILY_CHECK_INTERVAL;
      setData((now) => ({
        ...now,
        items: now.items.map((item) => job.ids.has(item.id) && item.nextDailyCheck !== undefined ? { ...item, nextDailyCheck } : item),
      }));
      setJob(null);
      if (job.daily) {
        const checked = items.filter(({ id }) => job.ids.has(id)).length;
        if (checked > 0) notify(`Daily check complete for ${checked} ${checked === 1 ? 'item' : 'items'}.`);
      } else {
        notify('All items are checked.');
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [items, job, notify, window_]);

  useEffect(() => {
    if (job !== null) return;
    const next = items.reduce((soonest, item) => Math.min(soonest, item.nextDailyCheck ?? Infinity), Infinity);
    if (!Number.isFinite(next)) return;
    let timer: ReturnType<typeof setTimeout>;
    const checkWhenDue = () => {
      const now = Date.now();
      if (next > now) {
        timer = setTimeout(checkWhenDue, Math.min(next - now, DAILY_CHECK_INTERVAL));
        return;
      }
      const ids = new Set(items.filter((item) => (item.nextDailyCheck ?? Infinity) <= now).map(({ id }) => id));
      setJob((running) => running ?? { ids, daily: true, progress: 0 });
    };
    timer = setTimeout(checkWhenDue, Math.min(Math.max(0, next - Date.now()), DAILY_CHECK_INTERVAL));
    return () => clearTimeout(timer);
  }, [items, job]);

  const { holds } = KINDS.find(({ id }) => id === kind)!;
  const query = asked.toLowerCase();
  const matches = (item: Item) => (state === null || item.state === state) && holds(item) && item.title.toLowerCase().includes(query);
  const shown = items.filter(matches);
  const clearFilters = () => {
    setState(null);
    setKind('all');
    setAsked('');
  };
  const go = (next: View) => {
    setChosenId(null);
    setView(next);
  };
  const openView = (next: View) => {
    go(next);
    focusContent();
  };
  const filter = (next: State | null) => {
    setState(next);
    go('items');
  };
  const itemId = `new-${nextId}`;
  const title = draft.title.trim();
  useCommand({
    id: 'demo.add', label: 'Add the item', group: 'Items', when: view === 'new',
    run: () => {
      if (!title) {
        setTried(true);
        return false;
      }
      if (submitted.current === itemId) return false;
      submitted.current = itemId;
      const item: Item = {
        id: itemId,
        title,
        about: draft.about,
        state: draft.state,
        size: '0 MB',
        nextDailyCheck: draft.daily ? Date.now() + DAILY_CHECK_INTERVAL : undefined,
      };
      setData((now) => ({ items: [item, ...now.items], draft: EMPTY_DRAFT, nextId: now.nextId + 1 }));
      setTried(false);
      if (!matches(item)) clearFilters();
      go('items');
    },
    undo: {
      label: `«${title}» is in the list.`,
      run: () => setData((now) => ({ ...now, items: now.items.filter(({ id }) => id !== itemId) })),
    },
  });
  useCommand({ id: 'demo.new', label: VIEW_LABELS.new, group: 'Items', icon: <Icon name="plus" />, when: view !== 'new', run: () => openView('new') });
  useCommand({
    id: 'demo.check', label: 'Check all items', group: 'Items', keys: 'Ctrl+Enter', icon: <Icon name="refresh" />, when: job === null,
    run: () => setJob((running) => running ?? { ids: new Set(items.map(({ id }) => id)), daily: false, progress: 0 }),
  });
  useCommand({ id: 'demo.close', label: 'Close the details', group: 'Items', keys: 'Escape', icon: <Icon name="close" />, when: chosen !== null, run: () => setChosenId(null) });
  useCommand({ id: 'demo.failure', label: 'Go to Failure', group: 'Demo tools', icon: <Icon name="alert" />, checked: view === 'broken', run: () => openView('broken') });
  useCommand({ id: 'demo.window', label: 'Go to Window', group: 'Demo tools', icon: <Icon name="windowMaximize" />, checked: view === 'window', run: () => openView('window') });
  useCommand({ id: 'demo.gallery', label: 'Open the components', group: 'Views', keys: 'Ctrl+Shift+G', icon: <Icon name="layers" />, checked: view === 'gallery', run: () => openView('gallery') });
  useCommand({ id: 'demo.studio', label: 'Open UI Studio', group: 'Views', keys: 'Ctrl+Shift+U', icon: <Icon name="colors" />, checked: view === 'studio', run: () => go('studio') });
  useCommand({
    id: 'demo.mend', label: 'Mend the screen', group: 'Views', when: view === 'broken',
    run: () => { mend(); notify('The screen is mended. Try it again.'); },
  });

  return (
    <AppWindow
      views={VIEWS}
      view={view}
      onView={go}
      contentLabel={VIEW_LABELS[view]}
      tools={
        <ToolbarButton label="UI Studio" icon={<Icon name="colors" />} shortcut={formatKeys('Ctrl+Shift+U')} pressed={view === 'studio'} onClick={() => go(view === 'studio' ? 'items' : 'studio')} />
      }
      search={view === 'items' ? () => field.current?.focus() : null}
      status={
        <>
          {job === null ? <Badge tone="success">Ready</Badge> : <Badge tone="info">Checking</Badge>}
          {job !== null && <Progress aria-label="Items checked" value={job.progress} size="sm" inline />}
          <Spacer />
          <Text>{window_.own ? 'Window' : 'Browser'}</Text>
        </>
      }
      sidebar={(sidebar) => (
        <Sidebar aria-label="States" header={<SidebarRow>States <Count value={STATES.length} label="states" /></SidebarRow>} {...sidebar}>
          <SidebarGroup>
            <NavItem icon={<Icon name="all" />} current={view === 'items' && state === null} onClick={() => { sidebar.onOpenChange(false); filter(null); }}>All</NavItem>
            {STATES.map(({ id, label, icon }) => (
              <NavItem key={id} icon={<Icon name={icon} />} current={view === 'items' && state === id} end={<Count value={items.filter((item) => item.state === id).length} label="items" reserve />} onClick={() => { sidebar.onOpenChange(false); filter(id); }}>{label}</NavItem>
            ))}
          </SidebarGroup>
          <Separator />
          <SidebarGroup>
            <NavItem icon={<Icon name="colors" />} current={view === 'studio'} onClick={() => { sidebar.onOpenChange(false); go('studio'); }}>UI Studio</NavItem>
            <NavItem icon={<Icon name="layers" />} current={view === 'gallery'} onClick={() => { sidebar.onOpenChange(false); openView('gallery'); }}>Components</NavItem>
          </SidebarGroup>
        </Sidebar>
      )}
      inspector={view === 'items' && <ItemDetails item={chosen} close={() => setChosenId(null)} />}
      actions={view === 'items' ? (
        <>
          <Button variant="outline" command="demo.check"><Icon name="refresh" />Check all</Button>
          <Button command="demo.new"><Icon name="plus" />New item</Button>
        </>
      ) : view === 'new' ? (
        <>
          <Button variant="outline" onAction={() => go('items')}>Cancel</Button>
          <Button command="demo.add">Add the item</Button>
        </>
      ) : view === 'broken' ? <Button variant="outline" command="demo.mend"><Icon name="check" />Mend the screen</Button> : undefined}
      hints={['demo.check']}
    >
      {view === 'items' && (
        <Items
          items={shown} chosen={chosen} choose={({ id }) => setChosenId(id)}
          asked={asked} ask={setAsked} field={field} kind={kind} filter={setKind}
          clearFilters={state !== null || kind !== 'all' || query !== '' ? clearFilters : undefined}
        />
      )}
      {view === 'new' && (
        <Form
          draft={draft}
          change={(patch) => setData((now) => ({ ...now, draft: { ...now.draft, ...patch } }))}
          invalid={tried && !title}
        />
      )}
      {/* One screen of two views: it is kept between them, with what was typed in it. */}
      {(view === 'notices' || view === 'window') && <Words view={view} />}
      {view === 'broken' && <Broken />}
      {view === 'studio' && <Studio />}
      {view === 'gallery' && <Gallery />}
    </AppWindow>
  );
}

startApp(DEMO, document.getElementById('app')!, <Demo />);
