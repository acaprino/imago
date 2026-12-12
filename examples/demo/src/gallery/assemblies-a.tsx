// Gallery blocks: assemblies-a. The large parts of Sigrid an app puts on a screen as they are (an agent's relay, a chat,
// a board, the forms of an account, the menus of a program), drawn with short, real content. A part that scrolls by
// itself is drawn twice where it can be: once with little in it, once with enough to scroll. Overlays (the viewer of an
// attachment, the lightbox, the palette) are drawn closed, with what opens them in the page.
import { useId, useRef, useState } from 'react';
import { COLOR_NAMES, COLORS, type ColorHarmony, type ThemeTone } from '@acaprino/sigrid';
import { Button, Card, Cluster, Column, Grid, Heading, Icon, Picture, ScrollArea, Text } from '@acaprino/sigrid/primitives';
import { Message, Reasoning, ToolCall, type MessageVote } from '@acaprino/sigrid/components';
import { Toolbar, ToolbarSpacer } from '@acaprino/sigrid/layout';
import {
  AgentHandoff,
  AgentSteering,
  AttachmentMarks,
  AttachmentsSection,
  AttachmentViewer,
  AudioPlayer,
  AuthForm,
  BaseColorChoice,
  Board,
  BoardCard,
  CardCarousel,
  Chat,
  ChoiceCard,
  ChoiceCards,
  ChoiceGroup,
  ColorMatch,
  CommandMenubar,
  CommandPalette,
  CommandToolbarItems,
  ContactForm,
  Conversation,
  Dictation,
  KeyHints,
  Lightbox,
  LinesComposer,
  LOOK_TEXT_BY_LANGUAGE,
  PALETTE_COMMAND,
  useCommand,
  type AttachmentView,
  type AuthMode,
  type BoardColumn,
  type ChatMessage,
  type Command,
  type CommandMenu,
  type CommandToolbarNode,
  type Handoff,
  type HandoffAgent,
  type HandoffTask,
  type LightboxImage,
  type SteeringNote,
  type SteeringStep,
  type ViewerPage,
} from '@acaprino/sigrid/assemblies';
import { useLook } from '@acaprino/imago';
import type { GalleryBlock } from './types';

// The commands the menus of the gallery are made of: declared while the gallery is on screen, so the menu bar, the
// toolbar and the key hints read them from the registry as a program's would.
declare module '@acaprino/sigrid' {
  interface SigridCommands {
    'gallery.note.new': true;
    'gallery.note.save': true;
    'gallery.note.print': true;
    'gallery.note.delete': true;
    'gallery.note.wrap': true;
    'gallery.note.outline': true;
    'gallery.note.small': true;
    'gallery.note.medium': true;
    'gallery.note.large': true;
  }
}

const nothing = () => {};

// Pictures the demo carries itself, as `data:` addresses: nothing is fetched.
const svg = (body: string, width: number, height: number) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${body}</svg>`)}`;

// The colours below are the pixels of pictures (a photo, a page, a cover), content the app shows, not its interface.
// design-check-ignore-next-line color-value: the pixels of a photo the demo shows, content and not the interface
const KITCHEN = svg('<rect width="400" height="300" fill="#efe6da"/><rect y="200" width="400" height="100" fill="#8a6a4f"/><rect x="40" y="80" width="140" height="120" fill="#ffffff"/><rect x="220" y="60" width="140" height="140" fill="#c9d8e2"/><circle cx="290" cy="130" r="30" fill="#f2c14e"/>', 400, 300);
// design-check-ignore-next-line color-value: the pixels of a photo the demo shows, content and not the interface
const TILES = svg('<rect width="400" height="300" fill="#dfe8ec"/><path d="M0 0 H400 V300 H0 Z M0 75 H400 M0 150 H400 M0 225 H400 M100 0 V300 M200 0 V300 M300 0 V300" stroke="#9fb3bf" stroke-width="4" fill="none"/>', 400, 300);
// design-check-ignore-next-line color-value: the pixels of a photo the demo shows, content and not the interface
const GARDEN = svg('<rect width="400" height="300" fill="#d8ecd2"/><path d="M0 220 C80 180 160 240 240 200 S360 190 400 210 V300 H0 Z" fill="#5e8c4a"/><circle cx="90" cy="80" r="28" fill="#f7d25c"/>', 400, 300);
// design-check-ignore-next-line color-value: the pixels of a page of a document the demo shows, content and not the interface
const PAGE = svg('<rect width="210" height="297" fill="#ffffff"/><rect x="20" y="24" width="120" height="10" fill="#2b2b2b"/><path d="M20 56 H190 M20 70 H190 M20 84 H170 M20 112 H190 M20 126 H190 M20 140 H150" stroke="#9a9a9a" stroke-width="4"/>', 210, 297);
// design-check-ignore-next-line color-value: the pixels of an album's cover, content and not the interface
const COVER = svg('<rect width="120" height="120" fill="#24324a"/><circle cx="60" cy="60" r="36" fill="#e0a458"/><circle cx="60" cy="60" r="10" fill="#24324a"/>', 120, 120);

// Eight seconds of silence, served by the demo itself (public/voice-note.wav): the window's policy loads media from its own origin only.
const VOICE_NOTE = './voice-note.wav';

// The loudness of a recording along its length: fixed numbers, so every capture is the same.
const PEAKS = [
  0.14, 0.32, 0.5, 0.44, 0.68, 0.8, 0.57, 0.36, 0.22, 0.46, 0.7, 0.88, 0.74, 0.52, 0.34, 0.21, 0.3, 0.48, 0.64, 0.56,
  0.41, 0.29, 0.53, 0.69, 0.78, 0.6, 0.43, 0.26, 0.17, 0.36, 0.58, 0.75, 0.63, 0.47, 0.3, 0.2, 0.15, 0.27, 0.4, 0.22,
];
// The level of a voice, a few readings a second.
const LEVELS = [0.2, 0.42, 0.66, 0.5, 0.34, 0.58, 0.8, 0.62, 0.4, 0.28, 0.46, 0.7, 0.54, 0.36, 0.24, 0.3];

// ---------------------------------------------------------------------------------------------------------------------
// AgentHandoff: three agents passing a task along; one item lost on the way.

const AGENTS: readonly HandoffAgent[] = [
  { id: 'plan', name: 'Planner', model: 'Opus', description: 'Splits the request into steps' },
  { id: 'code', name: 'Coder', model: 'Sonnet', description: 'Writes the change' },
  { id: 'review', name: 'Reviewer', model: 'Opus', description: 'Reads the change before it ships' },
];
const TASKS: readonly HandoffTask[] = [
  { id: 't1', title: 'Export invoices as CSV', status: 'working', agent: 'code', note: 'Two of five files written' },
  { id: 't2', title: 'Fix the date filter', status: 'done', agent: 'review' },
  { id: 't3', title: 'Translate the settings', status: 'todo', agent: 'plan' },
];
const HANDOFFS: readonly Handoff[] = [
  {
    id: 'h1',
    from: 'plan',
    to: 'code',
    task: 'Export invoices as CSV',
    note: 'Plan agreed with the owner',
    command: 'claude --resume invoices-csv',
    items: [
      { id: 'i1', label: 'src/invoices/export.ts', kind: 'file' },
      { id: 'i2', label: 'Amounts keep two decimals', kind: 'decision' },
      { id: 'i3', label: 'RFC 4180 quoting rules', kind: 'source' },
      { id: 'i4', label: 'Customer asked for semicolons', kind: 'note', lost: true, why: 'Left out of the summary the planner wrote' },
    ],
  },
  {
    id: 'h2',
    from: 'code',
    to: 'review',
    task: 'Fix the date filter',
    items: [
      { id: 'i5', label: 'src/filters/date.ts', kind: 'file' },
      { id: 'i6', label: 'Weeks start on Monday', kind: 'fact' },
    ],
  },
];

function Relay() {
  const [tasks, setTasks] = useState(TASKS);
  return (
    <AgentHandoff
      agents={AGENTS}
      tasks={tasks}
      handoffs={HANDOFFS}
      onAssign={(task, agent) => setTasks((all) => all.map((one) => (one.id === task.id ? { ...one, agent: agent.id } : one)))}
      onRestore={nothing}
    />
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// AgentSteering: an agent at work, a note waiting for its next step.

const STEPS: readonly SteeringStep[] = [
  { id: 's1', label: 'Read the invoice model', status: 'done', meta: '12 s' },
  { id: 's2', label: 'Write the CSV export', status: 'done', meta: '1 min', notes: [{ id: 'n0', text: 'Use semicolons, the customer is in Italy' }] },
  { id: 's3', label: 'Add the download button', status: 'running', progress: 60, meta: '3 of 5' },
  { id: 's4', label: 'Run the tests', status: 'todo' },
];

function Steering() {
  const [queue, setQueue] = useState<readonly SteeringNote[]>([{ id: 'n1', text: 'Name the file with the month' }]);
  const [paused, setPaused] = useState(false);
  const count = useRef(1);
  return (
    <AgentSteering
      title="Export invoices as CSV"
      agent="Coder · Sonnet"
      elapsed="2 min 10 s"
      steps={STEPS}
      queue={queue}
      status={paused ? 'paused' : 'running'}
      onQueue={(text) => {
        count.current += 1;
        setQueue((all) => [...all, { id: `n${count.current}`, text }]);
      }}
      onInterrupt={(_, queuedId) => setQueue((all) => all.filter((note) => note.id !== queuedId))}
      onRemove={(id) => setQueue((all) => all.filter((note) => note.id !== id))}
      onPause={() => setPaused(true)}
      onResume={() => setPaused(false)}
    />
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// AttachmentsSection, AttachmentMarks and AttachmentViewer: the attachments of an entry, the marks on its row, and the
// preview of one (closed: «Preview» opens it).

type AttachmentAction = { kind: 'open' | 'remove' | 'retry'; id: string };

const FIRST_ATTACHMENTS: AttachmentView<AttachmentAction>[] = [
  { id: 'a1', kind: 'file', title: 'Quote from the builder.pdf', detail: '240 KB', href: null, state: 'ready', open: { kind: 'open', id: 'a1' }, remove: { kind: 'remove', id: 'a1' } },
  { id: 'a2', kind: 'link', title: 'Tiles catalogue', detail: null, href: 'https://example.com/tiles', state: 'ready', open: { kind: 'open', id: 'a2' }, remove: { kind: 'remove', id: 'a2' } },
  { id: 'a3', kind: 'file', title: 'Floor plan.png', detail: '1.8 MB', href: null, state: 'uploading', progress: 40, open: null, remove: { kind: 'remove', id: 'a3' } },
  { id: 'a4', kind: 'email', title: 'Re: delivery date', detail: 'Maya Rossi', href: null, state: 'failed', retry: { kind: 'retry', id: 'a4' }, open: null, remove: { kind: 'remove', id: 'a4' } },
];
const PAGES: ViewerPage[] = [
  { width: 210, height: 297, src: PAGE },
  { width: 210, height: 297, src: PAGE },
];

function Attachments() {
  const [attachments, setAttachments] = useState(FIRST_ATTACHMENTS);
  const [preview, setPreview] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const added = useRef(0);
  const next = () => {
    added.current += 1;
    return `new-${added.current}`;
  };
  return (
    <Column gap="md">
      <Card title="Kitchen renovation" description="Due 20 January" end={<AttachmentMarks attachments={attachments} />}>
        <Cluster gap="sm">
          <Text variant="soft">One kind only:</Text>
          <AttachmentMarks kinds={['file', 'file']} count={2} />
          <Text variant="soft">None:</Text>
          <AttachmentMarks kinds={[]} count={0} />
          <Button variant="outline" size="sm" onAction={() => setPreview(true)}>
            <Icon name="show" /> Preview the quote
          </Button>
        </Cluster>
      </Card>
      <AttachmentsSection<AttachmentAction>
        attachments={attachments}
        maxFileBytes={50 * 1024 * 1024}
        thumbnails={{}}
        onNeedThumbnail={nothing}
        onAction={(action) => {
          if (action.kind === 'remove') setAttachments((all) => all.filter((one) => one.id !== action.id));
          if (action.kind === 'open') setPreview(true);
          if (action.kind === 'retry') setAttachments((all) => all.map((one) => (one.id === action.id ? { ...one, state: 'ready', open: { kind: 'open', id: one.id } } : one)));
        }}
        onAttach={(payload, confirm) => {
          if (payload.kind === 'link') {
            const id = next();
            setAttachments((all) => [...all, { id, kind: 'link', title: payload.title ?? payload.url, detail: null, href: payload.url, state: 'ready', open: { kind: 'open', id }, remove: { kind: 'remove', id } }]);
            return;
          }
          const files = payload.files.map((file) => ({ id: next(), file }));
          confirm(files.map(({ id }) => id));
          setAttachments((all) => [
            ...all,
            ...files.map(({ id, file }): AttachmentView<AttachmentAction> => ({ id, kind: 'file', title: file.name, detail: `${Math.max(1, Math.round(file.size / 1024))} KB`, href: null, state: 'ready', open: { kind: 'open', id }, remove: { kind: 'remove', id } })),
          ]);
        }}
      />
      <AttachmentViewer
        open={preview}
        onOpenChange={setPreview}
        title="Quote from the builder.pdf"
        status={{ kind: 'ready' }}
        pages={PAGES}
        zoom={zoom}
        onZoomChange={setZoom}
        rotation={rotation}
        onRotationChange={setRotation}
        onOpenOriginal={nothing}
      />
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// AudioPlayer: a voice note as a waveform, and a record as a disc.

function Players() {
  return (
    <Grid min="md" gap="md">
      <AudioPlayer src={VOICE_NOTE} label="Voice note from Maya, 12 May" title="About the delivery" subtitle="Maya · 12 May" peaks={PEAKS} />
      <AudioPlayer src={VOICE_NOTE} label="Evening, side A" title="Evening" subtitle="Side A · 0:08" variant="record" artwork={COVER} />
    </Grid>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// AuthForm: signing in, with an account kept elsewhere and the link of a forgotten password.

function Account() {
  const [mode, setMode] = useState<AuthMode>('signIn');
  return (
    <Column width="form">
      <AuthForm
        mode={mode}
        onModeChange={setMode}
        askName
        headingLevel={3}
        title={mode === 'signIn' ? 'Welcome back' : undefined}
        description={mode === 'signUp' ? 'Your projects and notes, on every device.' : undefined}
        providers={[{ id: 'git', name: 'GitHub', icon: 'branch' }]}
        onProvider={nothing}
        onForgot={() => setMode('link')}
        onSubmit={nothing}
      />
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Board and BoardCard: a small board (nothing to scroll), and a full one in a bounded area that scrolls.

type Job = { id: string; title: string; room: string; due?: string; done?: boolean };

const SMALL_BOARD: readonly BoardColumn<Job>[] = [
  { id: 'todo', title: 'To do', color: COLORS[0], count: 2, items: [{ id: 'j1', title: 'Choose the tiles', room: 'Kitchen', due: 'Fri' }, { id: 'j2', title: 'Book the plumber', room: 'Bathroom' }] },
  { id: 'doing', title: 'Doing', color: COLORS[3], count: 1, items: [{ id: 'j3', title: 'Paint the hall', room: 'Hall', due: 'Today' }] },
  { id: 'done', title: 'Done', color: COLORS[6], count: 0, items: [] },
];
const ROOMS = ['Kitchen', 'Bathroom', 'Hall', 'Bedroom', 'Garden'] as const;
const WORKS = ['Measure the walls', 'Order the sink', 'Fix the skirting', 'Sand the floor', 'Change the bulbs', 'Seal the window', 'Hang the shelves', 'Clean the gutters'] as const;
const FULL_BOARD: readonly BoardColumn<Job>[] = ['todo', 'doing', 'done'].map((id, column) => {
  const items = WORKS.map((title, at) => ({ id: `${id}-${at}`, title, room: ROOMS[(at + column) % ROOMS.length]!, done: id === 'done' }));
  return { id, title: ['To do', 'Doing', 'Done'][column]!, color: COLORS[column * 3], count: items.length, items };
});

function JobBoard({ label, start }: { label: string; start: readonly BoardColumn<Job>[] }) {
  const [columns, setColumns] = useState(start);
  const move = (key: string, columnId: string) =>
    setColumns((all) => {
      const job = all.flatMap((column) => column.items).find((item) => item.id === key);
      if (!job) return all;
      return all.map((column) => {
        const items = column.items.filter((item) => item.id !== key);
        const kept = column.id === columnId ? [...items, { ...job, done: columnId === 'done' }] : items;
        return { ...column, items: kept, count: kept.length };
      });
    });
  return (
    <Board
      aria-label={label}
      columns={columns}
      getKey={(job) => job.id}
      onItemMove={move}
      renderItem={(job) => (
        <BoardCard
          title={job.title}
          done={job.done}
          facts={[{ text: job.room }, ...(job.due ? [{ text: job.due, tone: 'accent' as const }] : [])]}
        />
      )}
    />
  );
}

function Boards() {
  return (
    <Column gap="md">
      <JobBoard label="Renovation, this week" start={SMALL_BOARD} />
      <ScrollArea aria-label="Renovation, every job" bounded>
        <JobBoard label="Renovation, every job" start={FULL_BOARD} />
      </ScrollArea>
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// CardCarousel: invitations browsed one at a time, in its two layouts.

type Invite = { id: string; title: string; when: string; where: string };
const INVITES: readonly Invite[] = [
  { id: 'v1', title: 'Team lunch', when: 'Tue 13:00', where: 'Trattoria Da Vinci' },
  { id: 'v2', title: 'Design review', when: 'Wed 10:30', where: 'Room 4' },
  { id: 'v3', title: 'Release party', when: 'Fri 18:00', where: 'The roof' },
  { id: 'v4', title: 'Climbing', when: 'Sat 9:00', where: 'Arco' },
];

function Invites() {
  const card = (invite: Invite) => (
    <Card title={invite.title} description={invite.when}>
      <Cluster gap="xs">
        <Icon name="location" />
        <Text variant="soft">{invite.where}</Text>
      </Cluster>
    </Card>
  );
  return (
    <Grid min="md" gap="lg">
      <CardCarousel aria-label="Upcoming invites" items={INVITES} getKey={(invite) => invite.id} getLabel={(invite) => invite.title}>
        {card}
      </CardCarousel>
      <CardCarousel aria-label="Invites, stacked" layout="stack" loop={false} items={INVITES} getKey={(invite) => invite.id} getLabel={(invite) => invite.title}>
        {card}
      </CardCarousel>
    </Grid>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Chat: a new chat with its ready-made requests (nothing to scroll), and a long one in a bounded area that scrolls.

const LONG_CHAT: readonly ChatMessage[] = [
  { id: 'c1', from: 'user', text: 'Which invoices are still unpaid this month?', time: '10:40' },
  {
    id: 'c2',
    from: 'assistant',
    time: '10:41',
    reasoning: 'The user wants the unpaid invoices of December. I read the ledger and filter by state.',
    reasoningSeconds: 3,
    tools: [{ id: 'k1', name: 'read_ledger', summary: '42 invoices read', input: '{ "month": "2026-12" }', output: '{ "unpaid": 3 }' }],
    text: 'Three invoices are unpaid:\n\n- **invoice 1042**, Studio Bianchi, 1,200 €, due 5 December\n- **invoice 1047**, Rossi & Co, 640 €, due 10 December\n- **invoice 1051**, Atlas, 2,300 €, due 18 December',
  },
  { id: 'c3', from: 'user', text: 'Send a reminder for the two that are overdue.', time: '10:42' },
  { id: 'c4', from: 'assistant', time: '10:42', text: 'I wrote two reminders. They are in your drafts, ready to send: one to Studio Bianchi and one to Rossi & Co.' },
  { id: 'c5', from: 'user', text: 'And how much did we invoice in November?', time: '10:44' },
  { id: 'c6', from: 'assistant', time: '10:44', text: 'In November you invoiced **18,420 €** over 37 invoices, 12% more than in October. The largest was invoice 1031, 3,900 € to Atlas.' },
  { id: 'c7', from: 'user', text: 'Make a chart of the last six months.', time: '10:45' },
  { id: 'c8', from: 'assistant', time: '10:45', text: '', error: 'The chart service did not answer' },
];

function Chats() {
  const [fresh, setFresh] = useState<readonly ChatMessage[]>([]);
  const [long, setLong] = useState(LONG_CHAT);
  return (
    <Grid min="lg" gap="lg">
      <Chat
        label="New chat"
        messages={fresh}
        onSend={(text) => setFresh((all) => [...all, { id: `f${all.length}`, from: 'user', text }])}
        suggestions={[
          { id: 'g1', label: 'Summarise this week' },
          { id: 'g2', label: 'Find unpaid invoices', icon: 'search' },
          { id: 'g3', label: 'Draft a reminder', icon: 'mail' },
        ]}
        empty={<Text variant="soft">Ask about your invoices, customers and payments.</Text>}
        placeholder="Ask anything"
      />
      <ScrollArea aria-label="Chat about invoices" bounded>
        <Chat
          label="Chat about invoices"
          messages={long}
          onSend={(text) => setLong((all) => [...all, { id: `u${all.length}`, from: 'user', text }])}
          onRetry={nothing}
          onVote={(message, vote) => setLong((all) => all.map((one) => (one.id === message.id ? { ...one, vote } : one)))}
        />
      </ScrollArea>
    </Grid>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// ColorMatch: the colour of a theme, its harmony, its spot and its tone, kept here (the app's own look does not change).

const READY_COLORS = COLORS.slice(0, 6).map((color) => ({ color, label: COLOR_NAMES[color] }));

function Colours() {
  const { scheme } = useLook();
  const [color, setColor] = useState<string>(COLORS[2]);
  const [harmony, setHarmony] = useState<ColorHarmony>('complementary');
  const [spot, setSpot] = useState<string | null | undefined>(undefined);
  const [tone, setTone] = useState<ThemeTone | null>(null);
  return (
    <ColorMatch
      colors={READY_COLORS}
      color={color}
      harmony={harmony}
      spot={spot}
      tone={tone}
      scheme={scheme}
      onColor={setColor}
      onHarmony={setHarmony}
      onSpot={setSpot}
      onTone={setTone}
      text={{
        color: 'Theme colour',
        harmony: 'Combination',
        spot: 'Spot colour',
        auto: 'Automatic',
        own: 'Any colour',
        none: 'None',
        tone: 'Tone',
        sample: { action: 'Save', chosen: 'Inbox', row: 'Archive', due: 'Due today', running: 'Active' },
      }}
    />
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// CommandMenubar, CommandToolbarItems, KeyHints and CommandPalette: the menus and the toolbar of a notes program, each
// row a declared command, the keys that work now, and a palette of its own (closed: «Find a command» opens it).

const MENUS: readonly CommandMenu[] = [
  {
    id: 'file',
    label: 'File',
    items: [
      { kind: 'command', id: 'gallery.note.new' },
      { kind: 'command', id: 'gallery.note.save' },
      { kind: 'command', id: 'gallery.note.print' },
      { kind: 'separator' },
      { kind: 'command', id: 'gallery.note.delete' },
    ],
  },
  {
    id: 'view',
    label: 'View',
    items: [
      { kind: 'checkbox', id: 'gallery.note.wrap' },
      { kind: 'checkbox', id: 'gallery.note.outline' },
      { kind: 'separator' },
      { kind: 'choice', label: 'Text size', ids: ['gallery.note.small', 'gallery.note.medium', 'gallery.note.large'] },
    ],
  },
];
const TOOLS: readonly CommandToolbarNode[] = [
  { kind: 'command', id: 'gallery.note.new', label: 'New' },
  { kind: 'command', id: 'gallery.note.save', label: 'Save' },
  { kind: 'separator' },
  { kind: 'toggle', id: 'gallery.note.wrap', label: 'Wrap' },
  { kind: 'toggle', id: 'gallery.note.outline', label: 'Outline' },
];
type Size = 'small' | 'medium' | 'large';

function NoteCommands() {
  const [saved, setSaved] = useState(true);
  const [wrap, setWrap] = useState(true);
  const [outline, setOutline] = useState(false);
  const [size, setSize] = useState<Size>('medium');
  const [palette, setPalette] = useState(false);
  const group = 'Notes';
  useCommand({ id: 'gallery.note.new', label: 'New note', group, keys: 'Alt+Shift+N', icon: <Icon name="plus" />, run: () => setSaved(false) });
  useCommand({ id: 'gallery.note.save', label: 'Save the note', group, keys: 'Alt+Shift+S', icon: <Icon name="save" />, when: !saved, run: () => setSaved(true) });
  useCommand({ id: 'gallery.note.print', label: 'Print', group, icon: <Icon name="print" />, run: nothing });
  useCommand({ id: 'gallery.note.delete', label: 'Delete the note', group, icon: <Icon name="delete" />, tone: 'delete', run: nothing });
  useCommand({ id: 'gallery.note.wrap', label: 'Wrap long lines', group, icon: <Icon name="column" />, checked: wrap, run: () => setWrap(!wrap) });
  useCommand({ id: 'gallery.note.outline', label: 'Show the outline', group, icon: <Icon name="bulletList" />, checked: outline, run: () => setOutline(!outline) });
  useCommand({ id: 'gallery.note.small', label: 'Small text', group, checked: size === 'small', run: () => setSize('small') });
  useCommand({ id: 'gallery.note.medium', label: 'Medium text', group, checked: size === 'medium', run: () => setSize('medium') });
  useCommand({ id: 'gallery.note.large', label: 'Large text', group, checked: size === 'large', run: () => setSize('large') });
  const commands: readonly Command[] = [
    { id: 'new', label: 'New note', group, icon: <Icon name="plus" />, shortcut: 'Alt Shift N', onSelect: () => setSaved(false) },
    { id: 'save', label: 'Save the note', group, icon: <Icon name="save" />, shortcut: 'Alt Shift S', disabled: saved, onSelect: () => setSaved(true) },
    {
      id: 'size',
      label: 'Text size',
      group: 'View',
      icon: <Icon name="font" />,
      children: (['small', 'medium', 'large'] as const).map((one) => ({ id: `size-${one}`, label: `${one[0]!.toUpperCase()}${one.slice(1)} text`, checked: size === one, onSelect: () => setSize(one) })),
    },
    { id: 'wrap', label: 'Wrap long lines', group: 'View', checked: wrap, onSelect: () => setWrap(!wrap) },
  ];
  return (
    <Card gap="md">
      <CommandMenubar aria-label="Notes menu" menus={MENUS} />
      <Toolbar aria-label="Note tools">
        <CommandToolbarItems items={TOOLS} />
        <ToolbarSpacer />
        <Button variant="outline" size="sm" onAction={() => setPalette(true)}>
          <Icon name="search" /> Find a command
        </Button>
      </Toolbar>
      <Text as="p">
        Shopping list for Saturday: bread, tomatoes, basil, two lemons. {saved ? 'Saved.' : 'Not saved yet.'}
      </Text>
      <Cluster gap="md">
        <KeyHints ids={['gallery.note.save', 'gallery.note.new', PALETTE_COMMAND, { keys: 'F6', label: 'Next region' }]} />
      </Cluster>
      <CommandPalette open={palette} onOpenChange={setPalette} commands={commands} label="Find a command in Notes" defaultRecent={['save']} />
    </Card>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// ContactForm: write to the support team.

function Contact() {
  return (
    <Column width="form">
      <ContactForm title="Write to us" description="We answer within a working day." headingLevel={3} onSubmit={() => true} />
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Conversation: an empty thread with its greeting (nothing to scroll), and a long one in a bounded area that scrolls.

const TURNS = [
  ['Is the kitchen order confirmed?', 'Yes: the supplier confirmed it this morning. Delivery is on **14 January**, between 8 and 12.'],
  ['Can they bring it in the afternoon?', 'Their afternoon slots are full that week. The first free afternoon is **21 January**.'],
  ['Keep the morning, then.', 'Done. I added the delivery to your calendar with a reminder the day before.'],
  ['Who will install it?', 'Their own fitters, the day after the delivery. It takes about two days.'],
  ['Do we need to empty the room first?', 'Yes: the old units have to be out, and the water must be off on the morning they start.'],
] as const;

function Threads() {
  const [vote, setVote] = useState<MessageVote | null>(null);
  return (
    <Grid min="lg" gap="lg">
      <Conversation label="New conversation" empty={<Text variant="soft">No messages yet. Ask about your order.</Text>} />
      <ScrollArea aria-label="Conversation about the kitchen order" bounded>
        <Conversation label="Conversation about the kitchen order">
          {TURNS.flatMap(([question, answer], at) => [
            <Message key={`q${at}`} from="user" name="Jonny" time={`9:${10 + at * 2}`}>{question}</Message>,
            <Message key={`a${at}`} from="assistant" name="Assistant" time={`9:${11 + at * 2}`} copyText={answer} vote={at === TURNS.length - 1 ? vote : undefined} onVote={at === TURNS.length - 1 ? setVote : undefined}>
              {at === 0 ? (
                <Column gap="sm">
                  <Reasoning seconds={2}>The user asks about the kitchen order. I read the supplier&apos;s last email.</Reasoning>
                  <ToolCall name="read_mail" summary="1 email from the supplier" input='{ "from": "supplier" }' output='{ "confirmed": true }' />
                  {answer}
                </Column>
              ) : (
                answer
              )}
            </Message>,
          ])}
        </Conversation>
      </ScrollArea>
    </Grid>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Dictation: a short note at rest, a long one (its text scrolls in its box), one that listens, one refused.

const LONG_DICTATION =
  'Notes for the meeting with the builder. First, the kitchen: the tiles arrive on Friday, and the plumber comes on Monday to move the sink by about forty centimetres. ' +
  'Second, the bathroom: we keep the old bath, but the taps change, and the window needs a new seal before the winter. ' +
  'Third, the hall: two coats of paint, the light grey we chose, and the skirting fixed where the dog chewed it. ' +
  'Fourth, the garden: the gutters need cleaning, and the shed door does not close any more. ' +
  'Last, the budget: we are about four hundred euros over, so the shelves in the bedroom wait until spring. Ask for a written quote for each room, and a date for the end of the works.';

function Dictations() {
  const [listening, setListening] = useState(false);
  return (
    <Grid min="md" gap="md">
      <Dictation listening={false} onStart={nothing} onStop={nothing} text="Buy bread and two lemons." elapsed={4} actions={<Button variant="ghost" size="sm">Copy</Button>} />
      <Dictation listening={false} onStart={nothing} onStop={nothing} text={LONG_DICTATION} elapsed={96} label="Meeting notes" />
      <Dictation
        listening={listening}
        onStart={() => setListening(true)}
        onStop={() => setListening(false)}
        text="Call the plumber"
        interim="about Monday"
        levels={LEVELS}
        elapsed={12}
        placeholder="Press the microphone and speak"
      />
      <Dictation listening={false} onStart={nothing} onStop={nothing} text="" error="The microphone is not allowed" placeholder="Press the microphone and speak" />
    </Grid>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Lightbox: the photos of a site as cards; pressing one opens the lightbox (closed here).

const PHOTOS: readonly LightboxImage[] = [
  { id: 'p1', src: KITCHEN, alt: 'The kitchen with its new window', caption: 'Kitchen, 3 December' },
  { id: 'p2', src: TILES, alt: 'The grey tiles laid on the bathroom wall', caption: 'Bathroom tiles' },
  { id: 'p3', src: GARDEN, alt: 'The garden after the rain', caption: 'Garden, from the kitchen' },
];

function Photos() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  return (
    <Column gap="sm">
      <Grid min="sm" gap="md">
        {PHOTOS.map((photo, at) => (
          <Card
            key={photo.id}
            title={photo.caption}
            media={<Picture src={photo.src} alt="" ratio="photo" />}
            onClick={() => {
              setIndex(at);
              setOpen(true);
            }}
          />
        ))}
      </Grid>
      <Lightbox open={open} onOpenChange={setOpen} title="Photos of the site" images={PHOTOS} index={index} onIndexChange={setIndex} />
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// LinesComposer: a few lines (nothing to scroll), and a long list in a field that stops growing at four lines and scrolls.

const MANY_LINES = ['Bread', 'Tomatoes', 'Basil', 'Two lemons', 'Olive oil', 'Parmesan', 'Eggs', 'Rice', 'Coffee', 'Washing-up liquid', 'Bin bags', 'Batteries'].join('\n');

function Lines() {
  const [short, setShort] = useState('Call the plumber\nOrder the tiles');
  const [long, setLong] = useState(MANY_LINES);
  return (
    <Grid min="md" gap="md">
      <LinesComposer
        label="Tasks"
        value={short}
        onValueChange={setShort}
        primary={{ label: 'Add the tasks', icon: 'plus', run: () => setShort('') }}
        secondary={{ label: 'Sort', icon: 'sort', run: (text) => setShort(text.split('\n').sort().join('\n')) }}
        placeholder="One task a line"
      />
      <LinesComposer
        label="Shopping list"
        value={long}
        onValueChange={setLong}
        primary={{ label: 'Add to the list', icon: 'cart', run: () => setLong('') }}
        minRows={2}
        maxRows={4}
      />
    </Grid>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// ChoiceCards, ChoiceCard and BaseColorChoice: the plan of an account, and the base colour of the look.

const PLANS = [
  { id: 'free', name: 'Free', note: 'One project, 1 GB of files' },
  { id: 'team', name: 'Team', note: '9 € a month · ten people, 100 GB' },
  { id: 'company', name: 'Company', note: 'On request · single sign-on, audit log' },
] as const;

function Plans() {
  const id = useId();
  const [plan, setPlan] = useState<string>('team');
  return (
    <ChoiceGroup id={id} label="Your plan" hint="You can change it at any time.">
      <ChoiceCards labelledBy={id} columns={3}>
        {PLANS.map((item) => (
          <ChoiceCard key={item.id} choice={plan === item.id} name={item.name} note={item.note} onChoose={() => setPlan(item.id)} />
        ))}
      </ChoiceCards>
    </ChoiceGroup>
  );
}

function BaseColour() {
  const [color, setColor] = useState<string | null>(null);
  return <BaseColorChoice color={color} seed={COLORS[2]} onColor={setColor} text={LOOK_TEXT_BY_LANGUAGE.en.baseColor} />;
}

function Choices() {
  return (
    <Column gap="lg">
      <Plans />
      <Heading level={3} size="small">Look</Heading>
      <BaseColour />
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------

export const BLOCKS: readonly GalleryBlock[] = [
  { title: 'Agent handoff', components: ['AgentHandoff'], node: <Relay /> },
  { title: 'Agent steering', components: ['AgentSteering'], node: <Steering /> },
  { title: 'Attachments', components: ['AttachmentsSection', 'AttachmentMarks', 'AttachmentViewer'], node: <Attachments /> },
  { title: 'Audio player', components: ['AudioPlayer'], node: <Players /> },
  { title: 'Auth form', components: ['AuthForm'], node: <Account /> },
  { title: 'Board', components: ['Board', 'BoardCard'], node: <Boards /> },
  { title: 'Card carousel', components: ['CardCarousel'], node: <Invites /> },
  { title: 'Chat', components: ['Chat'], node: <Chats /> },
  { title: 'Colour match', components: ['ColorMatch'], node: <Colours /> },
  { title: 'Command menus', components: ['CommandMenubar', 'CommandToolbarItems', 'KeyHints', 'CommandPalette'], node: <NoteCommands /> },
  { title: 'Contact form', components: ['ContactForm'], node: <Contact /> },
  { title: 'Conversation', components: ['Conversation'], node: <Threads /> },
  { title: 'Dictation', components: ['Dictation'], node: <Dictations /> },
  { title: 'Lightbox', components: ['Lightbox'], node: <Photos /> },
  { title: 'Lines composer', components: ['LinesComposer'], node: <Lines /> },
  { title: 'Choice cards', components: ['ChoiceCards', 'ChoiceCard', 'BaseColorChoice'], node: <Choices /> },
];

/** Components of this part of the catalogue the gallery does not draw, each with the reason. */
export const NOT_DRAWN: Readonly<Record<string, string>> = {
  CommandsProvider: 'a provider: draws nothing; the shell (startApp) already wraps the whole demo in one, which the command menus of this gallery use',
};
