// What the parts of the shell share, for the whole page: the app, its words, the one stack of notices and the window.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useDesktopGuard, useInteractionEvents, useWords, type ThemeDef } from '@acaprino/sigrid';
import { useCommand, useInteractionUndo, useKeptMotion, useKeptSound, useMotionCommands, useSchemeCommands, type KeptMotion, type KeptSound, type SchemeCommandsOptions } from '@acaprino/sigrid/assemblies';
import { Toasts, type ToastItem } from '@acaprino/sigrid/components';
import { Icon, Text } from '@acaprino/sigrid/primitives';
import { readHost, tauriApi, useBackNavigation, useHaptics, useNativeHost, useWindowTheme, useZoom, type TauriErrorHandler } from '@acaprino/sigrid/tauri';
import type { App } from './app.js';
import { motionOf, shellTheme, SHELL_TONE } from './preset.js';
import { useFocusFollowed } from './focus.js';
import { shellWords, type ShellWords } from './words.js';

/**
 * Says something in a notice. `options` are those of Sigrid's notice: `kind: 'error'` stays until it is closed, `undo` and
 * `actions` are its buttons, and a notice with the `id` of one that is there takes its place: it is read again, and its time
 * starts again, also when the text is the same.
 */
export type Notify = (text: string, options?: Partial<Omit<ToastItem, 'text'>>) => void;

/** A notice the shell keeps, for an app that keeps them (`keepNotices`). */
export interface KeptNotice {
  readonly id: string;
  readonly text: string;
  readonly kind: ToastItem['kind'];
  /** When it was said. */
  readonly at: Date;
  /** Said since the person last read them. */
  readonly unread: boolean;
}

/** The notices kept, the newest first, at most thirty: an app draws them in a place of its own. Without `keepNotices` there are none. */
export interface Notices {
  readonly items: readonly KeptNotice[];
  readonly unread: number;
  /** The person has them before their eyes. */
  read(): void;
  clear(): void;
}

/** The window the app runs in. In a browser it does nothing but the title of the page. */
export interface WindowHandle {
  /** The app runs in a window of its own, and not in a browser. */
  readonly own: boolean;
  /** The title of the window; null is the app's name. */
  setTitle(title: string | null): void;
  /** The percent of the job in progress, on the taskbar; null is no job. One that ends behind other windows asks for attention. */
  setProgress(percent: number | null): void;
  /** Calls `handler` when the window is shown again (from the notification area, or because the app was started again); returns how to stop. */
  onShown(handler: () => void): () => void;
  /**
   * Says something on the desktop, when the window is not in front: resolves to whether it is said. A notice that is pressed while it
   * is on the screen brings the window back and calls `pressed`. With the window before the person, and in a browser, nothing is
   * said: what matters there is on the page.
   */
  tell(title: string, text: string, pressed?: () => void): Promise<boolean>;
  /** The zoom of the page, the one the shell controls with the keys and the wheel: 1 is 100%, from 0.5 to 2. In a browser it is 1. */
  readonly zoom: number;
  /** Zooms to `level` (to the nearest tenth, kept in the app's storage); 1 is back to 100%. Resolves to whether the window took it; in a browser it does nothing and resolves to false. */
  setZoom(level: number): Promise<boolean>;
}

/**
 * Whether the window is glass, and how to make it so or not: Windows' acrylic behind the page, or the opaque ground. In a
 * window of its own the choice is the window's, kept for the next start; in a browser there is no glass, and `set` does
 * nothing.
 */
export type Glass = readonly [on: boolean, set: (on: boolean) => void];

/**
 * The app's colour, as it is drawn now, and how to change it while the app runs: the whole theme follows at once (Sigrid's
 * engine computes it again from the one colour), in light and in dark. For a preview of colours, a settings page of the look,
 * or the demo; the app's own colour is the one `defineApp` was given, and `reset` goes back to it. Not kept between starts.
 */
export interface Look {
  /** The colour the theme is made from now, as `#rrggbb`. */
  readonly accent: string;
  /** The colour of attention named now: a kind, a colour, `none`, or absent for the one Sigrid works out. */
  readonly spot: string | undefined;
  /** The theme drawn now. */
  readonly theme: ThemeDef;
  /** The scheme drawn now: the person's light or dark, or the system's. */
  readonly scheme: 'light' | 'dark';
  /** Whether the colour and the colour of attention are the app's own (nothing changed them). */
  readonly own: boolean;
  /** Another colour, another colour of attention, or both; `spot: null` goes back to the one Sigrid works out. */
  set(next: { accent?: string; spot?: string | null }): void;
  /** Back to the app's own colour and colour of attention. */
  reset(): void;
}

interface Shell {
  app: App;
  words: ShellWords;
  notify: Notify;
  notices: Notices;
  window: WindowHandle;
  glass: Glass;
  look: Look;
  /** The scheme drawn now: the person's light or dark, or the system's for the system's look. */
  scheme: 'light' | 'dark';
  /** A call to the window that failed: one the person asked for is said to them, the others are written in the console. */
  failed: TauriErrorHandler;
}

const ShellContext = createContext<Shell | null>(null);

export function useShell(): Shell {
  const shell = useContext(ShellContext);
  if (!shell) throw new Error('outside startApp');
  return shell;
}

/** Says something to the person, in the one stack of notices of the window. */
export const useNotify = (): Notify => useShell().notify;

/** The notices the shell keeps, for an app that draws them (`keepNotices`). */
export const useNotices = (): Notices => useShell().notices;

/** The window the app runs in. */
export const useWindow = (): WindowHandle => useShell().window;

/** Whether the window is glass, and how to change it, for an app's settings. In a browser it is off. */
export const useGlass = (): Glass => useShell().glass;

/** The app's colour as it is drawn now, and how to change it live: the whole theme follows. */
export const useLook = (): Look => useShell().look;

/**
 * How the app moves, the person's choice, and how to change it: for the app's settings, handed to Sigrid's `MotionChoice`
 * as its `value` and `onChange`. The palette has the same choice as commands, and it is kept between starts.
 */
export type MotionKept = readonly [kept: KeptMotion, change: (next: Partial<KeptMotion>) => void];
export const useMotionChoice = (): MotionKept => useKeptMotion(motionOf(useShell().app));

/**
 * How the app sounds, the person's choice, and how to change it: for the app's settings, handed to Sigrid's `SoundSettings`
 * as its `value` and `onChange`. The shell plays the sounds, once for the window: off until the person turns them on, and kept.
 */
export type SoundKept = readonly [kept: KeptSound, change: (next: Partial<KeptSound>) => void];
export const useSoundChoice = (): SoundKept => useKeptSound(useShell().app.storage.sound);

// The theme of an app as glass, or as clear for a secondary window: one object for each app and material, so that the theme is put
// again only when the material changes.
const materials = { glass: new WeakMap<ThemeDef, ThemeDef>(), clear: new WeakMap<ThemeDef, ThemeDef>() };
const themeOf = (base: ThemeDef, glass: boolean, secondary: boolean): ThemeDef => {
  const material = secondary ? 'clear' : glass ? 'glass' : null;
  if (!material) return base;
  let theme = materials[material].get(base);
  if (!theme) materials[material].set(base, (theme = { ...base, material }));
  return theme;
};

/**
 * The app's look, as glass, or as clear in a secondary window, and the key its light, dark or system's choice is kept under.
 * `theme` is the one drawn now (`useLook`); absent, the app's own.
 */
export const lookOf = (app: App, glass = false, secondary = false, theme: ThemeDef = app.theme): SchemeCommandsOptions => ({ theme: themeOf(theme, glass, secondary), tone: SHELL_TONE, storageKey: app.storage.scheme });

const PLUGIN = 'plugin:imago-shell|';
const MOBILE_SYSTEM_BARS = 'set_system_bars';
const EXIT_CONFIRM_MS = 2000;
const READY_FALLBACK_MS = 250;
const NOTICE_MS = 5000;
/** How many notices are kept: a place to look back at, not a log. */
const KEPT = 30;
/** What the person asks the window for: a failure of these is said. */
const ASKED = new Set(['minimize', 'toggleMaximize', 'close', 'setZoom']);
const message = (error: unknown): string => (error instanceof Error ? error.message : String(error));
/** Not in development, where reload and the developer tools are needed. */
const released = !(import.meta as { env?: { DEV?: boolean } }).env?.DEV;

/** Tells the window something by itself: a failure is written in the console. */
const tell = (command: string, args?: Record<string, unknown>): Promise<void> =>
  tauriApi.invoke(PLUGIN + command, args).then(() => {}, (error: unknown) => console.warn(`imago: ${command}:`, error));

/**
 * A command that is sent one call at a time, and of the calls that came meanwhile the last: the plugin answers two that are
 * sent together in no fixed order, and an old value would land after the new one.
 */
function inTurn(command: string): (args: Record<string, unknown>) => Promise<void> {
  let next: Record<string, unknown> | undefined;
  let running: Promise<void> | undefined;
  return (args) => {
    next = args;
    running ??= (async () => {
      while (next) {
        const now = next;
        next = undefined;
        await tell(command, now);
      }
      running = undefined;
    })();
    return running;
  };
}
const setTheme = inTurn('set_theme');
const setGlass = inTurn('set_glass');
/** The choice the window keeps, written as the person makes it: what the browser keeps reaches the disk later. Null is none. */
export const keptTheme = (): Promise<unknown> => tauriApi.invoke(`${PLUGIN}kept_theme`);
/** Whether the window is glass: the person's choice it keeps, or the app's default. */
export const keptGlass = (): Promise<unknown> => tauriApi.invoke(`${PLUGIN}kept_glass`);
const chrome = inTurn('chrome');
let themeTold: Promise<void> = Promise.resolve();
let glassTold: Promise<void> = Promise.resolve();

/** A notice in the stack: its `id` is its own, and `said` is the one its caller gave. */
type Notice = ToastItem & { said: string | undefined };
/** One that is kept, with the id the app gave it. */
type Said = KeptNotice & { said: string | undefined };

let notices = 0; // not crypto.randomUUID, which a page served over plain http does not have
let told = 0; // the notices of the desktop

/** What the window said it keeps when the page started: its theme (`untold` when it did not say), and whether it is glass (null when it did not say). */
export interface Kept {
  untold: boolean;
  glass: boolean | null;
}

/** The state of the shell around the app, with the notices drawn once. */
export function ShellProvider({ app, kept, secondary = false, children }: { app: App; kept: Kept; secondary?: boolean; children: ReactNode }) {
  // Stamp `data-native-host`, `data-tauri` and `data-platform` on Tauri desktop and mobile so Sigrid locks document overscroll.
  useNativeHost();
  // `own`: the desktop window the plugin serves. A secondary window or a mobile Tauri shell is not that one.
  const host = useMemo(() => readHost(), []);
  const inWindow = host.ownWindow;
  const own = inWindow && !secondary;
  const mobileNative = host.native && host.mobile && !secondary;
  const words = useMemo(() => ({ ...shellWords(app.lang), ...app.words?.shell }), [app]);
  const [glass, setGlass] = useState(own && kept.glass === true);
  const [scheme, setScheme] = useState<'light' | 'dark'>(() => (document.documentElement.dataset.scheme === 'light' ? 'light' : 'dark'));
  const [items, setItems] = useState<Notice[]>([]);
  // The colour drawn now: the app's own until something changes it (`useLook`). The theme is made again only when it changes.
  const [colour, setColour] = useState<{ accent: string; spot: string | undefined }>(() => ({ accent: app.accent, spot: app.spot }));
  const theme = useMemo(
    () => (colour.accent === app.accent && colour.spot === app.spot ? app.theme : shellTheme({ id: app.id, name: app.name, accent: colour.accent, spot: colour.spot })),
    [app, colour],
  );
  const look = useMemo<Look>(() => ({
    accent: colour.accent,
    spot: colour.spot,
    theme,
    scheme,
    own: colour.accent === app.accent && colour.spot === app.spot,
    set: (next) => setColour((now) => ({
      accent: next.accent !== undefined && /^#[0-9a-f]{6}$/i.test(next.accent) ? next.accent.toLowerCase() : now.accent,
      spot: next.spot === undefined ? now.spot : next.spot === null ? undefined : next.spot,
    })),
    reset: () => setColour({ accent: app.accent, spot: app.spot }),
  }), [app, colour, theme, scheme]);
  const [said, setSaid] = useState<readonly Said[]>([]);
  const pressed = useRef(new Map<string, () => void>());
  const [title, setTitle] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const shown = useRef(new Set<() => void>());

  const notify = useCallback<Notify>((text, options) => {
    // A new id each time: Sigrid keeps the node of one it has, and a screen reader reads only what is added.
    const item: Notice = { ...options, id: `notice-${++notices}`, said: options?.id, text };
    if (app.keepNotices) {
      const kept: Said = { id: item.id, said: item.said, text, kind: item.kind, at: new Date(), unread: true };
      setSaid((now) => [kept, ...now.filter((other) => other.said === undefined || other.said !== kept.said)].slice(0, KEPT));
      if (item.kind !== 'error' && !item.undo && !item.actions) return;
    }
    setItems((now) => [...now.filter(({ said }) => said === undefined || said !== item.said), item]);
  }, [app]);
  const dismissSaid = useCallback((said: string) => setItems((now) => now.filter((item) => item.said !== said)), []);
  const read = useCallback(() => setSaid((now) => (now.some(({ unread }) => unread) ? now.map((item) => ({ ...item, unread: false })) : now)), []);
  const clear = useCallback(() => setSaid([]), []);
  const failed = useMemo<TauriErrorHandler>(() => (call, error) => {
    if (ASKED.has(call)) notify(words.windowFailed(call, message(error)), { id: `window-${call}`, kind: 'error' });
    else console.warn(`imago: ${call}:`, error);
  }, [notify, words]);
  // shortcut: the zoom is in the browser's storage alone, and is lost when every process of the engine is killed; when that
  // matters to an app, the plugin keeps it as it keeps the theme.
  // The one controller of the page: the app reads and sets it through `useWindow`, and never starts a second one.
  const { zoom, setZoom } = useZoom({ storageKey: app.storage.zoom, onError: failed, enabled: secondary ? false : undefined });

  // The handle stays the same object when a notice is kept, so an app's effect that depends on `useWindow()` does not run again.
  const window_ = useMemo<WindowHandle>(() => ({
    own, setTitle, zoom, setZoom,
    setProgress: (percent) => setProgress(percent === null ? null : Math.round(Math.min(100, Math.max(0, percent)))),
    onShown: (handler) => {
      shown.current.add(handler);
      return () => { shown.current.delete(handler); };
    },
    tell: async (title, text, press) => {
      if (!own) return false;
      const key = String(++told);
      if (press) pressed.current.set(key, press);
      let shown = false;
      try {
        shown = await tauriApi.invoke(`${PLUGIN}notice`, { key, title, text }) === true;
      } catch (error) {
        console.warn('imago: notice:', error);
      }
      if (!shown) pressed.current.delete(key);
      return shown;
    },
  }), [own, zoom, setZoom]);

  const shell = useMemo<Shell>(() => {
    return {
      app, words, notify, scheme,
      notices: { items: said, unread: said.filter(({ unread }) => unread).length, read, clear },
      glass: [glass, (on) => { if (own) setGlass(on); }],
      look,
      window: window_,
      failed,
    };
  }, [app, own, words, glass, look, notify, said, read, clear, failed, window_, scheme]);

  useFocusFollowed();
  useDesktopGuard(inWindow && released, { ownKeysIn: app.ownKeysIn });

  // The first frame is drawn: the window, which is hidden until then, is shown in its theme. A hidden window may run no
  // animation frame.
  useEffect(() => {
    if (!own) return;
    let sent = false;
    const send = (): void => {
      if (sent) return;
      sent = true;
      void Promise.all([themeTold, glassTold]).then(() => tell('ready'));
    };
    let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(send); });
    const timer = setTimeout(send, READY_FALLBACK_MS);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [own]);

  // The title and the job: sent from the first change on, always both.
  const sent = useRef(false);
  useEffect(() => {
    if (title === null && progress === null && !sent.current) return;
    sent.current = true;
    document.title = title ?? app.name;
    if (own) void chrome({ title: title ?? app.name, progress });
  }, [app, own, title, progress]);

  useEffect(() => {
    if (!own) return;
    const listening = tauriApi.listen('window-shown', () => { for (const handler of [...shown.current]) handler(); });
    listening.catch((error: unknown) => console.warn('imago: window-shown:', error));
    return () => { listening.then((stop) => stop(), () => {}); };
  }, [own]);

  // A notice of the desktop that was pressed, by its key.
  useEffect(() => {
    if (!own) return;
    const listening = tauriApi.listen<string>('notice-pressed', ({ payload }) => {
      pressed.current.get(payload)?.();
      pressed.current.delete(payload);
    });
    listening.catch((error: unknown) => console.warn('imago: notice-pressed:', error));
    return () => { listening.then((stop) => stop(), () => {}); };
  }, [own]);

  return (
    <ShellContext value={shell}>
      {children}
      {/* What is kept and does not float is heard. */}
      {app.keepNotices ? <Text as="div" srOnly role="status">{said[0] ? <Text key={said[0].id}>{said[0].text}</Text> : null}</Text> : null}
      {/* After the app, so that its commands come after the app's in the palette. */}
      {secondary ? null : <UndoBridge notify={notify} dismiss={dismissSaid} words={words} />}
      {secondary ? null : <HapticsBridge failed={failed} />}
      {secondary ? null : <BackBridge notify={notify} words={words} failed={failed} />}
      {secondary ? null : <MotionCommands app={app} />}
      <LookApplied app={app} theme={theme} own={own} mobileNative={mobileNative} secondary={secondary} untold={kept.untold} glass={glass} drawn={setScheme} failed={failed} />
      {own ? <GlassCommand /> : null}
      {own ? <GlassTold glass={glass} /> : null}
      <Toasts items={items} durationMs={NOTICE_MS} onDismiss={(id) => setItems((now) => now.filter((item) => item.id !== id))} />
    </ShellContext>
  );
}

/**
 * Connects undoable commits on Sigrid's interaction bridge to the shell's notices and the Z shortcut (R12): apps declare
 * `undo` on `useCommand` and never wire notices or the Z key by hand. An undo that fails says so in the place of its
 * notice, as an error that stays, with a button that tries it again: Sigrid keeps the entry for it.
 */
function UndoBridge({ notify, dismiss, words }: { notify: Notify; dismiss: (said: string) => void; words: ShellWords }) {
  useInteractionUndo({
    onOffer: (entry) => notify(entry.label, { id: entry.id, undo: { hint: entry.hint, onClick: entry.undo } }),
    onConsumed: (entry) => dismiss(entry.id),
    onFailed: (entry) => notify(words.undoFailed(entry.label), { id: entry.id, kind: 'error', undo: { label: words.retryUndo, onClick: entry.undo } }),
  });
  return null;
}

/** Forwards Sigrid interaction events to native mobile haptics (`tauri-plugin-haptics`). Inert in browsers and on desktop. */
function HapticsBridge({ failed }: { failed: TauriErrorHandler }) {
  useInteractionEvents(useHaptics({ onError: failed }));
  return null;
}

/**
 * Wires Android hardware/gesture Back once for the shell: dismisses open Sigrid overlays first, walks browser history
 * when available, and asks for a second press within `EXIT_CONFIRM_MS` at the root before exiting. Inert outside Android Tauri.
 */
function BackBridge({ notify, words, failed }: { notify: Notify; words: ShellWords; failed: TauriErrorHandler }) {
  const lastPress = useRef(-Infinity);
  useBackNavigation(undefined, {
    onError: failed,
    onUnhandled: (payload) => {
      if (payload.canGoBack) {
        lastPress.current = -Infinity;
        window.history.back();
        return;
      }
      const now = Date.now();
      if (now - lastPress.current > EXIT_CONFIRM_MS) {
        lastPress.current = now;
        notify(words.backToExit, { id: 'imago.exit' });
        return;
      }
      lastPress.current = -Infinity;
      void tauriApi.exit?.(0).catch((error: unknown) => failed('exit', error));
    },
  });
  return null;
}

/** Reads the resolved `--color-paper` ground colour as `#rrggbb` for mobile system bars, or `undefined` when unavailable. */
function paperGround(): string | undefined {
  if (typeof document === 'undefined' || typeof getComputedStyle !== 'function') return undefined;
  const raw = document.documentElement.style.getPropertyValue('--color-paper') || getComputedStyle(document.documentElement).getPropertyValue('--color-paper');
  const value = raw.trim().toLowerCase();
  return /^#[0-9a-f]{6}$/.test(value) ? value : undefined;
}

/** No motion and Sigrid's presets of it as commands of the palette, the one in use checked: the same in every app, and kept. */
function MotionCommands({ app }: { app: App }) {
  useMotionCommands(motionOf(app));
  return null;
}

/**
 * Light, dark and the system's look as commands, and the window (or mobile system bars) told of the choice and of the
 * scheme drawn, when either changes; a desktop window that did not say what it keeps is told nothing until the person
 * chooses, so that its own is not written over.
 */
function LookApplied({ app, theme, own, mobileNative, secondary, untold, glass, drawn, failed }: { app: App; theme: ThemeDef; own: boolean; mobileNative: boolean; secondary: boolean; untold: boolean; glass: boolean; drawn: (scheme: 'light' | 'dark') => void; failed: TauriErrorHandler }) {
  const { choice, scheme } = useSchemeCommands(lookOf(app, glass, secondary, theme));
  useEffect(() => drawn(scheme), [drawn, scheme]);
  const unchosen = useRef(untold ? choice : null);
  useEffect(() => {
    if (!own || choice === unchosen.current) return;
    unchosen.current = null;
    themeTold = setTheme({ theme: choice, resolved: scheme });
  }, [own, choice, scheme]);
  useWindowTheme(scheme, {
    command: MOBILE_SYSTEM_BARS,
    mobile: true,
    enabled: mobileNative,
    args: (resolved) => {
      const background = paperGround();
      return background ? { theme: resolved, background } : { theme: resolved };
    },
    onError: failed,
  });
  return null;
}

/** Glass as a command of the look, checked when the window is glass. Only in a window of its own. */
function GlassCommand() {
  const { words, glass: [on, set] } = useShell();
  const { group, keywords } = useWords().scheme;
  useCommand({ id: 'imago.glass', label: words.glass, group, keywords, icon: <Icon name="layers" />, checked: on, run: () => set(!on) });
  return null;
}

/**
 * The window told whether it is glass when the person changes it. It is not told at the start: it is what it said, and a
 * choice nobody made is not kept as one.
 */
function GlassTold({ glass }: { glass: boolean }) {
  const unchosen = useRef<boolean | null>(glass);
  useEffect(() => {
    if (glass === unchosen.current) return;
    unchosen.current = null;
    glassTold = setGlass({ glass });
  }, [glass]);
  return null;
}
