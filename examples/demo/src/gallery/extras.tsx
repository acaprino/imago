// Gallery blocks: extras. The parts of Sigrid with an entry of their own (`/table`, `/virtual`, `/reorder`,
// `/widget-grid`, `/avatar-picker`, `/rich-text`, `/graph`, `/terminal`, `/dock`, `/code`, `/chart`), each drawn as a
// screen of an app would draw it. No class, no style: where a part needs a height it is given one by the parts beside it
// (a list of sessions beside a terminal, of files beside a dock) or by a `ScrollArea bounded` around it.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Avatar, Badge, Button, Cell, Cluster, Column, Grid, Heading, Icon, ScrollArea, Switch, Text } from '@acaprino/sigrid/primitives';
import { FormField, ItemList, ItemRow, Message } from '@acaprino/sigrid/components';
import { NavItem, NavList } from '@acaprino/sigrid/layout';
import { DataTable, DataTableColumnsMenu, type DataColumn, type DataSelection, type DataSort } from '@acaprino/sigrid/table';
import { VirtualConversation, VirtualList } from '@acaprino/sigrid/virtual';
import { ReorderList } from '@acaprino/sigrid/reorder';
import { WidgetGrid, type WidgetGridItem } from '@acaprino/sigrid/widget-grid';
import { AvatarPicker, GeneratedAvatar, avatarSeed } from '@acaprino/sigrid/avatar-picker';
import { EMPTY_EMAIL, EmailComposer, RichTextEditor, RichTextField, type EmailDraft } from '@acaprino/sigrid/rich-text';
import { GraphCanvas, GraphLegend, type GraphEdge, type GraphLegendEntry, type GraphNode } from '@acaprino/sigrid/graph';
import '@acaprino/sigrid/graph.css';
import { OverviewStrip, Terminal, textExtent, type OverviewMark, type TerminalBufferView, type TerminalHandle } from '@acaprino/sigrid/terminal';
import { Dock, DockGroupActions, DockTab, type DockTabParams, type DockviewApi, type IDockviewPanelHeaderProps, type IDockviewPanelProps } from '@acaprino/sigrid/dock';
import { CodeBox, CodeView } from '@acaprino/sigrid/code';
import {
  BarChart, ChartLegend, ChartTooltip, ComboChart, FileMap, Heatmap, LineChart, PieChart, RadialGauge, Treemap,
  type ChartComboSeries, type ChartSeries, type FileMapFile, type HeatmapDay, type PieSlice, type RadialGaugeItem, type TreemapItem,
} from '@acaprino/sigrid/chart';
import type { GalleryBlock } from './types';

// ---------------------------------------------------------------------------------------------------------------------
// Data: the same at every load (no chance, no clock), so the photographs of the page stay the same.

const DAY = 86_400_000;
const START = Date.UTC(2026, 10, 23);
const dayFormat = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const isoDay = (time: number) => new Date(time).toISOString().slice(0, 10);

type FileRow = { id: string; name: string; kind: string; owner: string; size: number | null; changed: number };

const KINDS = ['PDF', 'Sheet', 'Image', 'Text', 'Folder'] as const;
const NAMES = ['Quarterly report', 'Site survey', 'Invoice', 'Meeting notes', 'Contract renewal', 'Budget', 'Floor plan', 'Price list'];
const OWNERS = ['Marco Rossi', 'Giulia Bianchi', 'Luca Ferrari', 'Sara Romano'];

function files(count: number): FileRow[] {
  return Array.from({ length: count }, (_, i) => {
    const kind = KINDS[(i * 7) % KINDS.length]!;
    return {
      id: `f${i}`,
      name: `${NAMES[(i * 3) % NAMES.length]} ${i + 1}`,
      kind,
      owner: OWNERS[i % OWNERS.length]!,
      size: kind === 'Folder' ? null : ((i * 7919) % 48_000) + 12,
      changed: START - ((i * 37) % 300) * DAY,
    };
  });
}

const FEW_FILES = files(5);
const size = (kb: number | null) => (kb === null ? '—' : kb < 1024 ? `${kb} kB` : `${(kb / 1024).toFixed(1)} MB`);

const FILE_COLUMNS: readonly DataColumn<FileRow>[] = [
  { id: 'name', header: 'Name', cell: (file) => <Text variant="strong" truncate>{file.name}</Text>, sortValue: (file) => file.name, grow: true, minWidth: 160, hideable: false },
  { id: 'kind', header: 'Kind', cell: (file) => file.kind, sortValue: (file) => file.kind },
  { id: 'owner', header: 'Owner', cell: (file) => file.owner, sortValue: (file) => file.owner },
  { id: 'size', header: 'Size', cell: (file) => size(file.size), sortValue: (file) => file.size, align: 'end' },
  { id: 'changed', header: 'Changed', cell: (file) => dayFormat.format(file.changed), sortValue: (file) => file.changed, align: 'end' },
];

type Cleanup = { id: string; name: string; level: number; group: boolean; size: number; parent?: string };

const CLEANUP: readonly Cleanup[] = [
  { id: 'caches', name: 'Caches', level: 1, group: true, size: 1800 },
  { id: 'caches/browser', name: 'Browser cache', level: 2, group: false, size: 1200, parent: 'caches' },
  { id: 'caches/thumbs', name: 'Thumbnails', level: 2, group: false, size: 600, parent: 'caches' },
  { id: 'logs', name: 'Logs', level: 1, group: true, size: 340 },
  { id: 'logs/app', name: 'App logs', level: 2, group: false, size: 300, parent: 'logs' },
  { id: 'logs/old', name: 'Rotated logs', level: 2, group: false, size: 40, parent: 'logs' },
];

// ---------------------------------------------------------------------------------------------------------------------
// Data table

function FilesTable() {
  const [hidden, setHidden] = useState<string[]>(['owner']);
  const [sort, setSort] = useState<DataSort>({ column: 'changed', descending: true });
  const [current, setCurrent] = useState<string | null>('f2');
  const [ticked, setTicked] = useState<ReadonlySet<string>>(() => new Set(['f1']));
  const selection: DataSelection<FileRow> = {
    isSelected: (file) => ticked.has(file.id),
    onSelectedChange: (file, checked) => setTicked((before) => {
      const next = new Set(before);
      if (checked) next.add(file.id);
      else next.delete(file.id);
      return next;
    }),
    selectAll: ticked.size === FEW_FILES.length ? true : ticked.size > 0 ? 'mixed' : false,
    onSelectAll: (checked) => setTicked(checked ? new Set(FEW_FILES.map(({ id }) => id)) : new Set()),
    label: (file) => `Select ${file.name}`,
  };
  return (
    <Column gap="sm">
      <Cluster justify="between">
        <Text variant="note">{ticked.size} of {FEW_FILES.length} chosen</Text>
        <DataTableColumnsMenu columns={FILE_COLUMNS} hidden={hidden} onHiddenChange={setHidden}>
          <Button variant="outline" size="sm"><Icon name="sliders" />Columns</Button>
        </DataTableColumnsMenu>
      </Cluster>
      <DataTable
        aria-label="Shared files"
        columns={FILE_COLUMNS}
        rows={FEW_FILES}
        rowId={(file) => file.id}
        sort={sort}
        onSortChange={setSort}
        current={current}
        onRowPress={(file) => setCurrent(file.id)}
        hiddenColumns={hidden}
        selection={selection}
        resizable
        pinFirst
      />
    </Column>
  );
}

function CleanupTable() {
  const [shut, setShut] = useState<ReadonlySet<string>>(() => new Set());
  const rows = CLEANUP.filter((entry) => !(entry.parent && shut.has(entry.parent)));
  const columns: readonly DataColumn<Cleanup>[] = [
    { id: 'name', header: 'What', cell: (entry) => entry.name, grow: true },
    { id: 'size', header: 'Size', cell: (entry) => size(entry.size), align: 'end' },
  ];
  return (
    <DataTable
      aria-label="Things to clean up"
      columns={columns}
      rows={rows}
      rowId={(entry) => entry.id}
      rowLevel={(entry) => entry.level}
      rowOpen={(entry) => (entry.group ? !shut.has(entry.id) : undefined)}
      onRowOpenChange={(entry, open) => setShut((before) => {
        const next = new Set(before);
        if (open) next.delete(entry.id);
        else next.add(entry.id);
        return next;
      })}
      isGroupRow={(entry) => entry.group}
      groupCell={(entry) => <Cluster justify="between" wrap={false}><Text>{entry.name}</Text><Text variant="muted">{size(entry.size)}</Text></Cluster>}
      columnLines
    />
  );
}

function EmptyTable() {
  return <DataTable aria-label="Files shared with you" columns={FILE_COLUMNS} rows={[]} rowId={(file) => file.id} empty="Nothing is shared with you yet." />;
}

// ---------------------------------------------------------------------------------------------------------------------
// Virtual list and conversation

const PEOPLE = ['Marco Rossi', 'Giulia Bianchi', 'Luca Ferrari', 'Sara Romano', 'Paolo Greco', 'Anna Conti', 'Elena Marino'];
const SUBJECTS = ['Contract renewal', 'Site survey on Thursday', 'Invoice 2026/118', 'Notes from the call', 'The new price list', 'A question on the offer', 'Minutes of the meeting'];

function MessageList({ count, label, fill = false, current, onChoose }: { count: number; label: string; fill?: boolean; current: number; onChoose: (index: number) => void }) {
  return (
    <VirtualList aria-label={label} count={count} pad="xs" fill={fill}>
      {(index) => (
        <ItemRow
          leading={<Avatar name={PEOPLE[index % PEOPLE.length]!} size="sm" decorative />}
          title={PEOPLE[index % PEOPLE.length]}
          description={`${SUBJECTS[(index * 3) % SUBJECTS.length]} (${index + 1})`}
          meta={dayFormat.format(START - (index % 40) * DAY)}
          unread={index % 5 === 0}
          current={index === current}
          onClick={() => onChoose(index)}
        />
      )}
    </VirtualList>
  );
}

function VirtualLists() {
  const [pinned, setPinned] = useState(1);
  const [current, setCurrent] = useState(2);
  const person = PEOPLE[current % PEOPLE.length]!;
  return (
    <Column gap="lg">
      <Labelled label="Pinned">
        <MessageList count={3} label="Pinned messages" current={pinned} onChoose={setPinned} />
      </Labelled>
      <Labelled label="Inbox">
        {/* A list has no height of its own here; the area around it is at most half the window, and the
            row stretches it to that height, so the list scrolls inside it. */}
        <Cluster align="stretch" wrap={false} gap="md">
          <Cell grow>
            <ScrollArea aria-label="Inbox" bounded fill>
              <Column fill>
                <MessageList count={60} label="Inbox messages" fill current={current} onChoose={setCurrent} />
              </Column>
            </ScrollArea>
          </Cell>
          <Cell grow>
            <Column gap="sm" pad="md">
              <Heading level={4} size="card">{SUBJECTS[(current * 3) % SUBJECTS.length]}</Heading>
              <Cluster gap="sm" wrap={false}>
                <Avatar name={person} size="sm" decorative />
                <Text variant="soft">{person}</Text>
              </Cluster>
              <Text as="p">Hello, the details are below. Let me know before Friday if anything has to change.</Text>
              <Cluster>
                <Button size="sm"><Icon name="reply" />Reply</Button>
                <Button size="sm" variant="outline"><Icon name="archive" />Archive</Button>
              </Cluster>
            </Column>
          </Cell>
        </Cluster>
      </Labelled>
    </Column>
  );
}

const QUESTIONS = ['Can you move the site survey to Thursday?', 'What does the new price list change?', 'Who signs the contract renewal?', 'Is the invoice for March paid?'];
const ANSWERS = [
  'Yes. Thursday at **10:00** is free for the whole team, and the client confirmed it this morning.',
  'Two lines change: the hourly rate goes up by 4% and travel is billed apart.',
  'Giulia signs it, after Marco has read the clauses on renewal.',
  'It was paid on the 12th; the receipt is in the shared folder.',
];

function Turns({ count, label }: { count: number; label: string }) {
  return (
    <VirtualConversation label={label} count={count} rowKey={(index) => `turn-${index}`}>
      {(index) => {
        const pair = Math.floor(index / 2) % QUESTIONS.length;
        return index % 2 === 0
          ? <Message from="user" time={`10:${String(10 + (index % 50)).padStart(2, '0')}`}>{QUESTIONS[pair]}</Message>
          : <Message from="assistant" copyText={ANSWERS[pair]}>{ANSWERS[pair]}</Message>;
      }}
    </VirtualConversation>
  );
}

const CHATS = [
  { id: 'survey', title: 'Planning the survey', note: '24 messages' },
  { id: 'new', title: 'New chat', note: '2 messages' },
  { id: 'prices', title: 'The new price list', note: 'Yesterday' },
  { id: 'contract', title: 'Contract renewal', note: 'Monday' },
  { id: 'invoice', title: 'Invoice 2026/118', note: '2 December' },
];

const SUGGESTIONS = ['Summarise the survey', 'Draft the invoice reminder', 'Compare the price lists', 'Plan next week'];

/** A thread in the place the row gives it: at most half the window, and it scrolls inside. */
function Thread({ children }: { children: ReactNode }) {
  return (
    <Cell grow>
      <ScrollArea aria-label="Thread" bounded fill>
        <Column fill>{children}</Column>
      </ScrollArea>
    </Cell>
  );
}

function Conversations() {
  const [chat, setChat] = useState('survey');
  const title = CHATS.find(({ id }) => id === chat)?.title ?? 'Chat';
  return (
    <Column gap="lg">
      {/* The chats give the row its height; the thread takes it, and its 24 messages scroll. */}
      <Cluster align="stretch" wrap={false} gap="md">
        <NavList aria-label="Chats">
          {CHATS.map(({ id, title: name, note }) => (
            <NavItem key={id} icon={<Icon name="threads" />} description={note} current={id === chat} onClick={() => setChat(id)}>{name}</NavItem>
          ))}
        </NavList>
        <Thread><Turns key={chat} count={chat === 'new' ? 2 : 24} label={title} /></Thread>
      </Cluster>
      {/* A new chat: two messages, nothing to scroll. */}
      <Cluster align="stretch" wrap={false} gap="md">
        <Column gap="xs" align="start">
          <Text variant="strong">Ask about</Text>
          {SUGGESTIONS.map((text) => <Button key={text} size="sm" variant="ghost">{text}</Button>)}
        </Column>
        <Thread><Turns count={2} label="New chat" /></Thread>
      </Cluster>
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Reorder list

type Lane = { id: string; name: string; shown: boolean };
const LANES: Lane[] = [
  { id: 'inbox', name: 'Inbox', shown: true },
  { id: 'today', name: 'Today', shown: true },
  { id: 'week', name: 'This week', shown: true },
  { id: 'waiting', name: 'Waiting for', shown: false },
  { id: 'someday', name: 'Someday', shown: true },
];

function Lanes() {
  const [lanes, setLanes] = useState(LANES);
  return (
    <Column gap="sm" width="form">
      <ReorderList aria-label="Columns of the board" items={lanes} itemId={(lane) => lane.id} itemName={(lane) => lane.name} onReorder={(next) => setLanes(next)}>
        {(lane) => (
          <Cluster justify="between" wrap={false}>
            <Text truncate>{lane.name}</Text>
            <Switch aria-label={`Show ${lane.name}`} checked={lane.shown} onCheckedChange={(shown) => setLanes((now) => now.map((it) => (it.id === lane.id ? { ...it, shown } : it)))} />
          </Cluster>
        )}
      </ReorderList>
      <Text variant="note">{lanes.filter(({ shown }) => shown).map(({ name }) => name).join(', ')}</Text>
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Widget grid

const WIDGETS: WidgetGridItem[] = [
  { id: 'revenue', title: 'Revenue', icon: 'trendUp', span: 2 },
  { id: 'activity', title: 'Activity', icon: 'clock', span: 4 },
  { id: 'storage', title: 'Storage', icon: 'data', span: 3 },
  { id: 'tasks', title: 'Tasks', icon: 'check', span: 3 },
];

const EVENTS = [
  ['09:41', 'Release 4.2 promoted to production'], ['09:12', 'Giulia approved the price list'], ['08:57', 'Nightly backup finished'],
  ['08:30', 'Marco joined the workspace'], ['08:02', 'Invoice 2026/118 sent'], ['07:45', 'Disk cleanup freed 1.8 GB'],
  ['07:20', 'Site survey moved to Thursday'], ['06:58', 'Two tests failed on the build'], ['06:31', 'The build was fixed'],
  ['06:00', 'The day started'],
] as const;

function Widget({ id }: { id: string }) {
  switch (id) {
    case 'revenue':
      return <Column gap="xs"><Heading level={4} size="card">€ 8,520</Heading><Text variant="note">+6% on last month</Text></Column>;
    case 'activity':
      return (
        <Column gap="xs">
          {EVENTS.map(([time, text]) => <Cluster key={time} gap="sm" wrap={false}><Text mono variant="muted">{time}</Text><Text truncate>{text}</Text></Cluster>)}
        </Column>
      );
    case 'storage':
      return <Column gap="xs"><Text>41.2 GB of 64 GB</Text><Text variant="note">Photos take the most room.</Text></Column>;
    default:
      return (
        <Column gap="xs">
          <Text>Send the invoice</Text>
          <Text variant="muted">Call the surveyor</Text>
        </Column>
      );
  }
}

function Widgets() {
  const [items, setItems] = useState(WIDGETS);
  return <WidgetGrid aria-label="Workspace overview" items={items} onLayoutChange={setItems} rowHeight={176} headingLevel={4} renderItem={(item) => <Widget id={item.id} />} />;
}

// ---------------------------------------------------------------------------------------------------------------------
// Avatars

const TEAM = [{ name: 'Robin Vale', variant: 0 }, { name: 'Ada Lovelace', variant: 2 }, { name: 'Alan Turing', variant: 5 }];

function Avatars() {
  const [chosen, setChosen] = useState('Robin Vale');
  return (
    <Grid min="md">
      <AvatarPicker defaultValue={{ displayName: 'Robin Vale' }} onComplete={(value) => setChosen(value.displayName)} title="Choose your face" description="Spin the coin or shuffle until one feels like you." />
      <Column gap="sm">
        <Text variant="strong">Team</Text>
        <ItemList aria-label="Team">
          {TEAM.map(({ name, variant }) => (
            <ItemRow
              key={name}
              title={name}
              description={name === chosen ? 'You' : 'Member'}
              leading={<Avatar name={name} decorative><GeneratedAvatar seed={avatarSeed(name, variant)} label={name} /></Avatar>}
            />
          ))}
        </ItemList>
      </Column>
    </Grid>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Rich text

function RichTexts() {
  const [notes, setNotes] = useState('<p>Ask <strong>the supplier</strong> about the invoice.</p><ul><li><p>The amount</p></li><li><p>The date it is due</p></li></ul>');
  const [reply, setReply] = useState('');
  const [mail, setMail] = useState<EmailDraft>({ ...EMPTY_EMAIL, to: ['ada@example.com'], subject: 'The invoice', html: '<p>Hello Ada,</p><p>here is <strong>the invoice</strong> for March.</p>' });
  const [sent, setSent] = useState('');
  return (
    <Column gap="lg">
      <Grid min="md">
        <FormField label="Notes" help="Bold, lists and quotes: nothing else.">
          <RichTextField value={notes} onChange={setNotes} />
        </FormField>
        <FormField label="Reply" required error={reply === '' || reply === '<p></p>' ? 'Write a reply before sending.' : undefined}>
          <RichTextField value={reply} onChange={setReply} required />
        </FormField>
      </Grid>
      <Column gap="xs">
        <EmailComposer
          value={mail}
          onChange={setMail}
          contacts={['ada@example.com', 'grace@example.com', 'alan@example.com']}
          display={(address) => ({ 'ada@example.com': 'Ada Lovelace', 'grace@example.com': 'Grace Hopper', 'alan@example.com': 'Alan Turing' } as Record<string, string>)[address] ?? address}
          onSend={(draft) => { setSent(`Sent to ${draft.to.join(', ')}`); setMail(EMPTY_EMAIL); }}
          onDiscard={() => setMail(EMPTY_EMAIL)}
          tools={<Button type="button" variant="ghost" size="icon-sm" aria-label="Attach a file"><Icon name="attach" /></Button>}
        />
        <Text variant="note">{sent || 'The app holds the draft and sends it.'}</Text>
      </Column>
    </Column>
  );
}

const DOCUMENT = [
  '<h2>Site survey</h2>',
  '<p>The survey of the <strong>north wing</strong> is on <em>Thursday at 10:00</em>. Bring the floor plan and the meter.</p>',
  '<ul><li><p>Check the windows of the second floor</p></li><li><p>Measure the stairwell</p></li><li><p>Photograph the roof access</p></li></ul>',
  '<blockquote><p>Marco: the client asks for a short report by Friday.</p></blockquote>',
].join('');

function Document() {
  const [html, setHtml] = useState(DOCUMENT);
  return <RichTextEditor aria-label="Survey notes" value={html} onChange={setHtml} showCharCount defaultToolbarExpanded={false} />;
}

// ---------------------------------------------------------------------------------------------------------------------
// Graph

const PLAN: GraphNode[] = [
  { id: 'launch', label: 'Launch the new site', detail: 'Due 12 December', icon: 'flag' },
  { id: 'content', label: 'Content', detail: '3 of 5 done', icon: 'file' },
  { id: 'design', label: 'Design', detail: '2 of 4 done', icon: 'appearance' },
  { id: 'build', label: 'Build', detail: 'Waits for design', icon: 'code', state: 'waiting' },
  { id: 'copy', label: 'Write the home page', state: 'done' },
  { id: 'photos', label: 'Choose the photos' },
  { id: 'tokens', label: 'Colours and type', state: 'done' },
  { id: 'screens', label: 'Draw the five screens', state: 'running' },
  { id: 'pages', label: 'Build the pages' },
  { id: 'test', label: 'Test on phones' },
];
const JOINS: GraphEdge[] = [
  { from: 'launch', to: 'content' }, { from: 'launch', to: 'design' }, { from: 'launch', to: 'build' },
  { from: 'content', to: 'copy' }, { from: 'content', to: 'photos' },
  { from: 'design', to: 'tokens' }, { from: 'design', to: 'screens' },
  { from: 'build', to: 'pages' }, { from: 'build', to: 'test' },
  { from: 'tokens', to: 'screens', kind: 'link', label: 'comes first' },
  { from: 'copy', to: 'pages', kind: 'link', style: 'dashed', tone: 'warning', label: 'needs the final text' },
];
const KEY: GraphLegendEntry[] = [
  { label: 'Hangs from, or comes first', count: JOINS.filter((edge) => (edge.style ?? 'solid') === 'solid').length },
  { label: 'Needs the final text', style: 'dashed', tone: 'warning', count: 1 },
];

function Plan() {
  const [selected, setSelected] = useState<string | null>('screens');
  return (
    <Column gap="sm">
      <GraphCanvas aria-label="Plan of the launch" nodes={PLAN} edges={JOINS} selected={selected} onSelect={setSelected} layoutKey="plan" search />
      <GraphLegend aria-label="Kinds of line" entries={KEY} />
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Terminal

const ESC = '\u001b[';
const OUTPUT = [
  `${ESC}1mimago-demo${ESC}0m build 418`,
  ...Array.from({ length: 60 }, (_, i) => (i % 17 === 5
    ? `${ESC}31merror${ESC}0m: step ${i + 1} failed, retrying`
    : `${ESC}2m${String(i + 1).padStart(3, '0')}${ESC}0m  compiled module ${i + 1}`)),
  `${ESC}32mdone${ESC}0m in 41.2 s`,
  '$ ',
].join('\r\n');

const SESSIONS = [
  { id: 'build', title: 'Build', note: 'Finished · 41 s' },
  { id: 'tests', title: 'Tests', note: '212 passed' },
  { id: 'server', title: 'Server', note: 'Listening on 1420' },
  { id: 'shell', title: 'Shell', note: 'Idle' },
  { id: 'deploy', title: 'Deploy', note: 'Waiting for approval' },
];

function Shell() {
  const terminal = useRef<TerminalHandle>(null);
  const [buffer, setBuffer] = useState<TerminalBufferView | null>(null);
  const [tick, setTick] = useState(0);
  const [session, setSession] = useState('build');
  useEffect(() => {
    // The program's output, once, as soon as the terminal is in the page.
    const first = setTimeout(() => terminal.current?.write(OUTPUT), 50);
    return () => clearTimeout(first);
  }, []);
  const marks = useMemo<OverviewMark[]>(() => {
    if (!buffer) return [];
    return Array.from({ length: buffer.length }, (_, i) => i).filter((i) => buffer.line(i).startsWith('error')).map((line) => ({ line, tone: 'destructive' as const }));
    // The lines are read again when they change (`tick`).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buffer, tick]);
  return (
    // The sessions give the row its height; the terminal and its strip take it.
    <Cluster align="stretch" wrap={false} gap="md">
      <NavList aria-label="Sessions">
        {SESSIONS.map(({ id, title, note }) => (
          <NavItem key={id} icon={<Icon name="terminal" />} description={note} current={id === session} onClick={() => setSession(id)}>{title}</NavItem>
        ))}
      </NavList>
      <Cell grow>
        <Cluster fill align="stretch" wrap={false} gap="xs">
          <Cell grow>
            <Terminal
              ref={terminal}
              aria-label="Output of the build"
              readOnly
              onBufferChange={(view) => { setBuffer(view); setTick((n) => n + 1); }}
            />
          </Cell>
          {buffer ? (
            <OverviewStrip
              count={buffer.length}
              extent={(index) => textExtent(buffer.line(index))}
              viewport={{ start: buffer.viewportY, size: buffer.rows }}
              columns={Math.min(buffer.cols, 80)}
              marks={marks}
              revision={tick}
              onSeek={(line) => terminal.current?.scrollToLine(line)}
            />
          ) : null}
        </Cluster>
      </Cell>
    </Cluster>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Code

const SERVER_TS = `// A small server for the demo: it answers the health check and serves the built page.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const PORT = Number(process.env.PORT ?? 1420);

const server = createServer(async (request, response) => {
  if (request.url === '/health') {
    response.writeHead(200, { 'content-type': 'application/json' });
    response.end(JSON.stringify({ ok: true }));
    return;
  }
  try {
    const page = await readFile(new URL('./dist/index.html', import.meta.url));
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    response.end(page);
  } catch {
    response.writeHead(404).end();
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(\`listening on \${PORT}\`);
});
`;

const LONG_FILE = Array.from({ length: 12 }, (_, i) => `
/** Step ${i + 1} of the build: reads its input, checks it and hands it on. */
export async function step${i + 1}(input: string): Promise<string> {
  const trimmed = input.trim();
  if (trimmed.length === 0) throw new Error('step ${i + 1}: nothing to read');
  return \`\${trimmed} → step ${i + 1}\`;
}
`).join('');

const INSTALL_SH = 'npm install\nnpm run demo:serve';
const CONFIG_JSON = '{\n  "productName": "Imago demo",\n  "identifier": "dev.imago.demo",\n  "build": { "devUrl": "http://127.0.0.1:1420" }\n}\n';

function CodeBoxes() {
  return (
    <Column gap="md">
      <CodeBox code={INSTALL_SH} language="sh" title="Install and run" />
      <CodeBox
        items={[
          { id: 'server', label: 'server.ts', code: SERVER_TS, fileName: 'server.ts' },
          { id: 'config', label: 'tauri.conf.json', code: CONFIG_JSON, fileName: 'tauri.conf.json' },
        ]}
        lineNumbers
        highlightLines={[7, 8]}
        wrapToggle
        maxHeight={200}
      />
    </Column>
  );
}

function SmallEditor() {
  const [value, setValue] = useState(CONFIG_JSON);
  return <CodeView aria-label="tauri.conf.json" value={value} onChange={setValue} fileName="tauri.conf.json" />;
}

// ---------------------------------------------------------------------------------------------------------------------
// Dock

/** A file open in the dock: its text, which scrolls inside the panel. */
function FilePanel({ params }: IDockviewPanelProps<DockTabParams & { text?: string; name?: string }>) {
  return <CodeView aria-label={params.name ?? 'File'} value={params.text ?? ''} fileName={params.name} readOnly fill />;
}

/** A short panel: notes with nothing to scroll. */
function NotesPanel() {
  return (
    <Column gap="sm" pad="md">
      <Text variant="strong">Before the release</Text>
      <Text as="p" variant="soft">Run the demo in both schemes and check the shots of the gallery.</Text>
    </Column>
  );
}

/** The tab of the problems panel counts them: the count is the app's, `DockTab` draws it. */
function ProblemsTab(props: IDockviewPanelHeaderProps) {
  return <DockTab {...props} count={2} countLabel={(n) => (n === 1 ? 'problem' : 'problems')} />;
}

const PANELS = { file: FilePanel, notes: NotesPanel };
const TABS = { problems: ProblemsTab };
const OPEN_FILES = ['steps.ts', 'server.ts', 'notes.md', 'tauri.conf.json', 'main.tsx', 'items.ts'];

function lay(api: DockviewApi) {
  api.addPanel({ id: 'steps', title: 'steps.ts', component: 'file', params: { icon: 'code', text: LONG_FILE, name: 'steps.ts' } });
  api.addPanel({ id: 'server', title: 'server.ts', component: 'file', params: { icon: 'code', text: SERVER_TS, name: 'server.ts' } });
  api.addPanel({ id: 'notes', title: 'Notes', component: 'notes', tabComponent: 'problems', params: { icon: 'file', closable: false }, position: { referencePanel: 'steps', direction: 'right' }, initialWidth: 260 });
  api.getPanel('steps')?.api.setActive();
}

function Workspace() {
  return (
    // The list of files gives the row its height; the dock takes it.
    <Cluster align="stretch" wrap={false} gap="md">
      <NavList aria-label="Open files">
        {OPEN_FILES.map((name, index) => (
          <NavItem key={name} icon={<Icon name="file" />} description={index < 2 ? 'Open in the dock' : 'Closed'} current={index === 0}>{name}</NavItem>
        ))}
      </NavList>
      <Cell grow>
        <Dock label="Editor" components={PANELS} tabComponents={TABS} defaultLayout={lay} rightHeaderActionsComponent={DockGroupActions} groupActions={['maximize', 'close']} />
      </Cell>
    </Cluster>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Charts

type Month = { month: string; revenue: number; costs: number; target: number; occupancy: number };
const MONTHS: Month[] = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((month, i) => ({
  month,
  revenue: 12_400 + i * 1_150 + (i % 2) * 700,
  costs: 8_100 + i * 420,
  target: 14_000 + i * 600,
  occupancy: 58 + i * 5 - (i % 3) * 3,
}));
const euro = (value: number) => `€ ${(value / 1000).toFixed(1)}k`;
const MONEY: ChartSeries[] = [{ key: 'revenue', label: 'Revenue' }, { key: 'costs', label: 'Costs' }];
const COMBO: ChartComboSeries[] = [{ key: 'revenue', label: 'Revenue' }, { key: 'occupancy', label: 'Occupancy', as: 'line', axis: 'end' }];
const SPENDING: PieSlice[] = [{ name: 'Rent', value: 1200 }, { name: 'Food', value: 540 }, { name: 'Travel', value: 310 }, { name: 'Other', value: 180 }];
const RINGS: RadialGaugeItem[] = [{ name: 'Move', value: 82 }, { name: 'Exercise', value: 64 }, { name: 'Stand', value: 91 }];

function Charts() {
  return (
    <Grid min="md">
      <BarChart aria-label="Revenue and costs by month" data={MONTHS} xKey="month" series={MONEY} formatValue={euro} />
      <LineChart aria-label="Revenue against target" data={MONTHS} xKey="month" series={[{ key: 'revenue', label: 'Revenue' }, { key: 'target', label: 'Target', dashed: true }]} formatValue={euro} area referenceLines={[{ value: 15_000, label: 'Break-even' }]} />
      <ComboChart aria-label="Revenue and occupancy" data={MONTHS} xKey="month" series={COMBO} formatValue={(value, key) => (key === 'occupancy' ? `${value}%` : euro(value))} formatEndAxis={(value) => `${value}%`} />
      <PieChart aria-label="Spending this month" data={SPENDING} centerValue="€ 2,230" centerLabel="spent" formatValue={(value) => `€ ${value}`} />
      <RadialGauge aria-label="Today's rings" data={RINGS} centerValue="79%" centerLabel="of the goals" formatValue={(value) => `${value}%`} />
    </Grid>
  );
}

function LegendAndTooltip() {
  return (
    <Grid min="sm">
      <Column gap="xs">
        <Text variant="strong">Legend</Text>
        <ChartLegend payload={[{ value: 'Revenue', color: 'var(--color-accent-mark)' }, { value: 'Costs', color: 'var(--color-harmony-1)' }, { value: 'Target', color: 'var(--color-harmony-2)', dashed: true }]} />
        <ChartLegend layout="vertical" payload={[{ value: 'Rent', color: 'var(--color-accent-mark)', shape: 'square' }, { value: 'Food', color: 'var(--color-harmony-1)', shape: 'diamond' }]} />
      </Column>
      <Column gap="xs" align="start">
        <Text variant="strong">Tooltip</Text>
        <ChartTooltip
          active
          label="March"
          payload={[{ name: 'Revenue', value: 14_700, dataKey: 'revenue', color: 'var(--color-accent-mark)' }, { name: 'Costs', value: 8_940, dataKey: 'costs', color: 'var(--color-harmony-1)' }]}
          formatValue={euro}
        />
      </Column>
    </Grid>
  );
}

const ACTIVITY: HeatmapDay[] = Array.from({ length: 183 }, (_, i) => ({ date: isoDay(Date.UTC(2026, 5, 1) + i * DAY), value: (i * 7) % 11 < 4 ? 0 : (i * 13) % 9 }));

function Activity() {
  const [day, setDay] = useState<string | null>('2026-09-14');
  return <Heatmap aria-label="Commits from June to November 2026" from="2026-06-01" to="2026-11-30" data={ACTIVITY} selected={day} onSelect={setDay} weekStart={1} locale="en" formatValue={(value) => (value === 1 ? '1 commit' : `${value} commits`)} />;
}

const LANGUAGES: TreemapItem[] = [
  { id: 'ts', label: 'TypeScript', value: 412 }, { id: 'rs', label: 'Rust', value: 188 }, { id: 'css', label: 'CSS', value: 64 },
  { id: 'md', label: 'Markdown', value: 51 }, { id: 'json', label: 'JSON', value: 22 }, { id: 'sh', label: 'Shell', value: 9 },
];
const REPO: FileMapFile[] = [
  { path: 'ts/window.ts', size: 820 }, { path: 'ts/frame.tsx', size: 640 }, { path: 'ts/notices.tsx', size: 410 }, { path: 'ts/theme.ts', size: 260 },
  { path: 'crates/shell/src/lib.rs', size: 900 }, { path: 'crates/shell/src/snap.rs', size: 380 }, { path: 'crates/shell/build.rs', size: 60 },
  { path: 'examples/demo/src/main.tsx', size: 520 }, { path: 'examples/demo/src/studio.tsx', size: 700 }, { path: 'docs/design-file.md', size: 300 },
];

function Maps() {
  const [part, setPart] = useState<string | null>(null);
  return (
    <Grid min="md">
      <Treemap aria-label="Lines by language" items={LANGUAGES} selected={part} onSelect={setPart} formatValue={(value) => `${value} files`} />
      <FileMap aria-label="Files of the repository by lines" files={REPO} formatValue={(value) => `${value} lines`} />
    </Grid>
  );
}

// ---------------------------------------------------------------------------------------------------------------------

function Labelled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Column gap="xs">
      <Text variant="strong">{label}</Text>
      {children}
    </Column>
  );
}

export const BLOCKS: readonly GalleryBlock[] = [
  {
    title: 'Data table',
    components: ['DataTable', 'DataTableColumnsMenu'],
    node: (
      <Column gap="lg">
        <Labelled label="Choose, sort and hide columns"><FilesTable /></Labelled>
        <Labelled label="A tree with groups"><CleanupTable /></Labelled>
        <Labelled label="No rows"><EmptyTable /></Labelled>
      </Column>
    ),
  },
  { title: 'Virtual list', components: ['VirtualList'], node: <VirtualLists /> },
  { title: 'Virtual conversation', components: ['VirtualConversation'], node: <Conversations /> },
  { title: 'Reorder list', components: ['ReorderList'], node: <Lanes /> },
  { title: 'Widget grid', components: ['WidgetGrid'], node: <Widgets /> },
  { title: 'Avatar picker', components: ['AvatarPicker', 'GeneratedAvatar'], node: <Avatars /> },
  { title: 'Rich text field and email', components: ['RichTextField', 'EmailComposer'], node: <RichTexts /> },
  { title: 'Rich text editor', components: ['RichTextEditor'], node: <Document /> },
  {
    title: 'Graph canvas',
    components: ['GraphCanvas', 'GraphLegend'],
    ownsWheel: 'the canvas zooms with the wheel (React Flow), as a map does',
    node: <Plan />,
  },
  {
    title: 'Terminal',
    components: ['Terminal', 'OverviewStrip'],
    ownsWheel: 'the terminal scrolls its own lines with the wheel, and the strip beside it moves them three at a time',
    node: <Shell />,
  },
  { title: 'Dock', components: ['Dock', 'DockTab', 'DockGroupActions', 'CodeView'], node: <Workspace /> },
  {
    title: 'Code box and code view',
    components: ['CodeBox', 'CodeView'],
    node: (
      <Column gap="lg">
        <CodeBoxes />
        <Labelled label="Editing a short file"><SmallEditor /></Labelled>
      </Column>
    ),
  },
  { title: 'Charts', components: ['BarChart', 'LineChart', 'ComboChart', 'PieChart', 'RadialGauge'], node: <Charts /> },
  { title: 'Chart legend and tooltip', components: ['ChartLegend', 'ChartTooltip'], node: <LegendAndTooltip /> },
  { title: 'Heatmap', components: ['Heatmap'], node: <Activity /> },
  { title: 'Treemap and file map', components: ['Treemap', 'FileMap'], node: <Maps /> },
];

/** Components of this part of the catalogue the gallery does not draw, each with the reason. */
export const NOT_DRAWN: Readonly<Record<string, string>> = {};
