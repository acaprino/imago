// The data of the demo.
import type { BadgeTone, IconName } from '@acaprino/sigrid/primitives';

export type State = 'done' | 'running' | 'late' | 'failed';
export type Item = { id: string; title: string; about: string; state: State; size: string; nextDailyCheck?: number };
export type Draft = Pick<Item, 'title' | 'about' | 'state'> & { daily: boolean };
type DemoData = { items: readonly Item[]; draft: Draft; nextId: number };

export const EMPTY_DRAFT: Draft = { title: '', about: '', state: 'running', daily: true };
export const DAILY_CHECK_INTERVAL = 24 * 60 * 60 * 1000;
const DATA_KEY = 'imago.demo.data';

export const STATES: { id: State; label: string; tone: BadgeTone; icon: IconName }[] = [
  { id: 'done', label: 'Done', tone: 'success', icon: 'check' },
  { id: 'running', label: 'Running', tone: 'info', icon: 'refresh' },
  { id: 'late', label: 'Late', tone: 'warning', icon: 'alert' },
  { id: 'failed', label: 'Failed', tone: 'danger', icon: 'error' },
];

export type Kind = 'all' | 'open' | 'caution';
/** The filter beside the search: what each of its parts shows. */
export const KINDS: { id: Kind; label: string; holds: (item: Item) => boolean }[] = [
  { id: 'all', label: 'All', holds: () => true },
  { id: 'open', label: 'Open', holds: ({ state }) => state === 'running' },
  { id: 'caution', label: 'Caution', holds: ({ state }) => state === 'late' || state === 'failed' },
];

export const ITEMS: Item[] = [
  { id: 'a', title: 'Browser cache', about: 'Pages and images saved to load faster', state: 'done', size: '1.50 GB' },
  { id: 'b', title: 'Model cache', about: 'Models downloaded for local tools', state: 'running', size: '14.0 GB' },
  { id: 'c', title: 'Package cache', about: 'Packages a package manager downloaded, with every version that was ever asked for by a project of this machine', state: 'late', size: '2.10 GB' },
  { id: 'd', title: 'Temporary files', about: 'Left behind by installers', state: 'failed', size: '640 MB' },
  { id: 'e', title: 'Cookies', about: 'Sites in the keep list stay signed in', state: 'done', size: '40 MB' },
  { id: 'f', title: 'Thumbnails', about: 'Small pictures of the files in a folder', state: 'done', size: '212 MB' },
];

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

function hasItemFields(value: Record<string, unknown>): value is Record<string, unknown> & Pick<Item, 'title' | 'about' | 'state'> {
  return typeof value.title === 'string' && typeof value.about === 'string' && STATES.some(({ id }) => id === value.state);
}

function isItem(value: unknown): value is Item {
  return isRecord(value) && hasItemFields(value) && typeof value.id === 'string' && typeof value.size === 'string'
    && (value.nextDailyCheck === undefined || (typeof value.nextDailyCheck === 'number' && Number.isFinite(value.nextDailyCheck)));
}

export function readDemoData(): DemoData {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(DATA_KEY) ?? 'null');
    if (isRecord(saved) && Array.isArray(saved.items) && saved.items.every(isItem)
      && isRecord(saved.draft) && hasItemFields(saved.draft) && typeof saved.draft.daily === 'boolean'
      && typeof saved.nextId === 'number' && Number.isSafeInteger(saved.nextId) && saved.nextId > 0) {
      const { title, about, state, daily } = saved.draft;
      return { items: saved.items, draft: { title, about, state, daily }, nextId: saved.nextId };
    }
  } catch {
    // The demo still runs when the browser's storage is unavailable or unreadable.
  }
  return { items: ITEMS, draft: EMPTY_DRAFT, nextId: 1 };
}

export function keepDemoData(data: DemoData): void {
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(data));
  } catch {
    // The current window keeps its data when the browser refuses the write.
  }
}
