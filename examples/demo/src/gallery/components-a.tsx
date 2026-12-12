// Gallery blocks: components-a. A page of reading (its head, a quote, notes, columns, the facts beside it and the pages
// around it), an agent's trail, what changed, chips, the date and duration fields, the day strip, the decisions to
// take, the facts of a thing, the dialogs (closed, their buttons in the page), the context menu, the row that opens,
// empty states, the form fields and their groups, the file drop, the filter bar and the focus card, as an app on the
// shell draws them. Zero classes, zero inline styles, zero stylesheets.
import { useState } from 'react';
import {
  AgentTrail,
  ArticleHeader,
  ChangeSummary,
  ChipStrip,
  ChipsInput,
  Combobox,
  ConfirmButton,
  ConfirmDialog,
  ContextMenu,
  CopyButton,
  DateField,
  DateRangeField,
  DateTimeField,
  DayStrip,
  DecisionInbox,
  DescriptionList,
  Dialog,
  Disclosure,
  DurationField,
  Empty,
  FieldDefaults,
  FieldGroup,
  FieldRow,
  FileDrop,
  FilterBar,
  FilterPopover,
  FocusCard,
  FootnoteRef,
  Footnotes,
  FormField,
  Infobox,
  PageTurn,
  PullQuote,
  TextColumns,
} from '@acaprino/sigrid/components';
import type {
  ChipStripItem,
  ComboboxOption,
  ContextMenuEntry,
  DateRange,
  DecisionItem,
  DurationParts,
  FilterField,
  FilterRule,
  TrailStep,
} from '@acaprino/sigrid/components';
import { Button, Card, Cluster, Column, Grid, Icon, Input, Select, Switch, Text, Textarea } from '@acaprino/sigrid/primitives';
import type { GalleryBlock } from './types';

const noop = () => {};

// ——— A page of reading ———

function Article() {
  return (
    <Grid min="md" gap="xl">
      <Column gap="lg">
        <ArticleHeader
          headingLevel={3}
          kicker="Field guide"
          title="Dry-stone walls"
          lead="How the walls of the upland farms are built without mortar, and why they still stand after two centuries."
          meta="Ada Moss · updated 3 November 2026 · 6 min read"
        />
        <Text as="p">
          A wall is two faces of stone leaning on each other, with small stones packed between them.
          <FootnoteRef id="hearting" number={1} /> Every few metres a long stone runs through both faces and ties them.
          <FootnoteRef id="through" number={2} />
        </Text>
        <PullQuote cite="A waller in Wensleydale">A good wall is built twice: once in the head, once with the hands.</PullQuote>
        <TextColumns>
          <Text as="p">Batter: the slope of each face, narrower at the top than at the foot.</Text>
          <Text as="p">Cope: the row of upright stones that closes the top of the wall.</Text>
          <Text as="p">Footing: the largest stones, laid in a shallow trench.</Text>
          <Text as="p">Hearting: the small stones that fill the space between the faces.</Text>
        </TextColumns>
        <Footnotes
          items={[
            { id: 'hearting', text: 'The hearting is placed by hand, never poured, so it locks the faces.' },
            { id: 'through', text: 'Through-stones are set about a metre apart in each course.' },
          ]}
        />
        <PageTurn previous={{ title: 'Hedgerows', onClick: noop }} next={{ title: 'Field gates', onClick: noop }} />
      </Column>
      <Infobox
        title="Dry-stone wall"
        items={[
          { name: 'Material', value: 'Local limestone' },
          { name: 'Height', value: '1.4 m' },
          { name: 'Width at the foot', value: '0.8 m' },
          { name: 'Built', value: 'About 1790' },
        ]}
      >
        <Text as="p" variant="muted">A wall on the ridge above the village, rebuilt in 2019.</Text>
      </Infobox>
    </Grid>
  );
}

// ——— Agent trail ———

const TRAIL: readonly TrailStep[] = [
  { id: 'read', title: 'Read the failing test', state: 'done', duration: 4200, tool: { name: 'Files', icon: 'file' }, substeps: [
    { title: 'Opened tests/billing.test.ts', detail: 'line 42' },
    { title: 'Ran the test alone', detail: '1 failed' },
  ] },
  { id: 'fix', title: 'Fix the rounding of the total', state: 'done', duration: 12800, tool: { name: 'Editor', icon: 'code' } },
  { id: 'deploy', title: 'Deploy to staging', state: 'waiting', gate: true, ask: 'Deploy build 2.4.1 to staging?', tool: { name: 'Terminal', icon: 'terminal' } },
  { id: 'notify', title: 'Tell the team', state: 'pending' },
];

const TRAIL_SHORT: readonly TrailStep[] = [
  { id: 'scan', title: 'Scan the dependencies', state: 'done', duration: 2100 },
  { id: 'report', title: 'Write the report', state: 'failed', duration: 900 },
];

// ——— Chips ———

const TAGS = ['Design', 'Research', 'Writing', 'Travel', 'Finance', 'Health', 'Family', 'Garden', 'Reading', 'Music', 'Cooking', 'Errands'];

function Chips() {
  const [few, setFew] = useState<readonly string[]>(['Design']);
  const [many, setMany] = useState<readonly string[]>(['Writing', 'Garden']);
  const [labels, setLabels] = useState<string[]>(['urgent', 'client']);
  const [people, setPeople] = useState<string[]>([]);
  const toggle = (set: (update: (now: readonly string[]) => readonly string[]) => void) => (value: string) =>
    set((now) => (now.includes(value) ? now.filter((item) => item !== value) : [...now, value]));
  const items = (names: readonly string[], chosen: readonly string[]): ChipStripItem[] =>
    names.map((name) => ({ value: name, label: name, pressed: chosen.includes(name) }));
  return (
    <Column gap="lg">
      <ChipStrip aria-label="Areas, few" items={items(TAGS.slice(0, 3), few)} onToggle={toggle(setFew)} />
      <ChipStrip aria-label="Areas, many" items={items(TAGS, many)} onToggle={toggle(setMany)} />
      <ChipStrip aria-label="Areas, wrapping" wrap surface="sheet" items={items(TAGS.slice(0, 8), many)} onToggle={toggle(setMany)} />
      <Grid min="md" gap="lg">
        <FormField label="Labels" help="Enter or a comma adds one.">
          <ChipsInput value={labels} onChange={setLabels} placeholder="Add a label" suggestions={['internal', 'invoice', 'later']} />
        </FormField>
        <FormField label="Invite">
          <ChipsInput value={people} onChange={setPeople} dot={false} separators={[',', ';', ' ']} placeholder="name@example.com" />
        </FormField>
      </Grid>
    </Column>
  );
}

// ——— Dates and durations ———

const CITIES: readonly ComboboxOption[] = [
  { value: 'lis', label: 'Lisbon', detail: 'Portugal' },
  { value: 'por', label: 'Porto', detail: 'Portugal' },
  { value: 'sev', label: 'Seville', detail: 'Spain' },
  { value: 'val', label: 'Valencia', detail: 'Spain' },
];

function Dates() {
  const [due, setDue] = useState<string | null>('2026-12-18');
  const [stay, setStay] = useState<DateRange | null>({ start: '2026-12-21', end: '2026-12-27' });
  const [reminder, setReminder] = useState<string | null>(null);
  const [length, setLength] = useState<DurationParts | null>({ hours: 1, minutes: 30 });
  const [city, setCity] = useState<string | null>('lis');
  return (
    <Grid min="sm" gap="lg">
      <FormField label="Due date"><DateField value={due} onChange={setDue} /></FormField>
      <FormField label="Stay"><DateRangeField value={stay} onChange={setStay} months={2} /></FormField>
      <FormField label="Reminder"><DateTimeField value={reminder} onChange={setReminder} /></FormField>
      <FormField label="How long"><DurationField value={length} onChange={setLength} /></FormField>
      <FormField label="City"><Combobox options={CITIES} value={city} onValueChange={setCity} placeholder="Find a city" /></FormField>
    </Grid>
  );
}

// ——— Day strip ———

const WEEK = [
  { value: '2026-12-07', label: 'Mon', day: '7', note: '3' },
  { value: '2026-12-08', label: 'Tue', day: '8', note: '1' },
  { value: '2026-12-09', label: 'Wed', day: '9', note: '–' },
  { value: '2026-12-10', label: 'Thu', day: '10', note: '2' },
  { value: '2026-12-11', label: 'Fri', day: '11', note: '4' },
  { value: '2026-12-12', label: 'Sat', day: '12', note: '1', today: true },
  { value: '2026-12-13', label: 'Sun', day: '13', note: '–' },
];

function Days() {
  const [day, setDay] = useState('2026-12-12');
  return (
    <Column gap="lg">
      <DayStrip aria-label="Day of the week" value={day} onValueChange={setDay} items={WEEK} />
      <DayStrip aria-label="Day of the plan" days="disc" value={day} onValueChange={setDay} items={WEEK.map((item) => ({ ...item, dot: item.today ? 'accent' : 'success' }))} />
      <DayStrip aria-label="Weekend" value={day} onValueChange={setDay} items={WEEK.slice(5)} />
    </Column>
  );
}

// ——— Decisions ———

const DECISIONS: readonly DecisionItem[] = [
  { id: 'hook', title: 'Replace the legacy hook?', detail: 'The new hook runs the same checks in half the time.', tags: ['billing', 'CI'], primary: 'Replace', secondary: 'Keep' },
  { id: 'manifest', title: 'Remove the unused manifest?', detail: 'Nothing has read it since March.', tone: 'danger', primary: 'Remove', secondary: 'Keep' },
  { id: 'cache', title: 'Clear the build cache?', tone: 'warning', primary: 'Clear', secondary: 'Later', collapsed: true },
];

// ——— Dialogs ———

function Dialogs() {
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [name, setName] = useState('Budget 2026');
  return (
    <Cluster gap="sm">
      <Button variant="outline" onAction={() => setRenaming(true)}><Icon name="rename" /> Rename</Button>
      <Button variant="destructive" onAction={() => setDeleting(true)}><Icon name="delete" /> Delete the project</Button>
      <ConfirmButton variant="outline" onConfirm={noop} confirmLabel="Restart?">Restart the sync</ConfirmButton>
      <CopyButton value="https://example.com/p/budget-2026" label="Copy the link" showLabel variant="ghost" />
      <Dialog
        open={renaming}
        onOpenChange={setRenaming}
        title="Rename the project"
        description="The new name shows everywhere the project is listed."
        footer={
          <>
            <Button variant="ghost" onAction={() => setRenaming(false)}>Cancel</Button>
            <Button onAction={() => setRenaming(false)}>Rename</Button>
          </>
        }
      >
        <FormField label="Name"><Input value={name} onChange={(event) => setName(event.target.value)} /></FormField>
      </Dialog>
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={'Delete "Budget 2026"?'}
        description="Its 14 tasks are deleted too. This cannot be undone."
        confirmLabel="Delete the project"
        onConfirm={() => setDeleting(false)}
      />
    </Cluster>
  );
}

// ——— Context menu ———

const MENU: readonly ContextMenuEntry[] = [
  { label: 'Open', icon: 'external', onSelect: noop },
  { label: 'Rename', icon: 'rename', shortcut: 'F2', onSelect: noop },
  { label: 'Copy the link', icon: 'link', onSelect: noop },
  { label: 'Move to', icon: 'move', items: [{ heading: 'Folders' }, { label: 'Work', onSelect: noop }, { label: 'Home', onSelect: noop }, { label: 'Archive', icon: 'archive', onSelect: noop }] },
  'separator',
  { label: 'Delete', icon: 'delete', shortcut: 'Del', destructive: true, onSelect: noop },
];

// ——— Forms ———

const FOLDERS = [
  { value: 'travel', label: 'Travel' },
  { value: 'home', label: 'Home' },
  { value: 'archive', label: 'Archive' },
];

function Forms() {
  const [title, setTitle] = useState('');
  const [email, setEmail] = useState('ada@example');
  const [folder, setFolder] = useState('travel');
  const [sync, setSync] = useState(true);
  const [due, setDue] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  return (
    <Grid min="md" gap="xl">
      <Column gap="md">
        <FormField label="Title" required help="Shown at the top of the note.">
          <Input value={title} placeholder="Trip to Lisbon" onChange={(event) => setTitle(event.target.value)} />
        </FormField>
        <FormField label="Email" error="Add the domain after the @.">
          <Input value={email} onChange={(event) => setEmail(event.target.value)} />
        </FormField>
        <FieldDefaults variant="soft">
          <FormField label="Folder">
            <Select options={FOLDERS} value={folder} onValueChange={setFolder} />
          </FormField>
        </FieldDefaults>
      </Column>
      <Column gap="lg">
        <FieldGroup label="Note" icon={<Icon name="stickyNote" />}>
          <FieldRow label="Folder" icon={<Icon name="folder" />}>
            <Select options={FOLDERS} value={folder} onValueChange={setFolder} />
          </FieldRow>
          <FieldRow label="Due" icon={<Icon name="date" />}>
            <DateField value={due} onChange={setDue} />
          </FieldRow>
          <FieldRow label="Sync" help="Keeps the note on every device.">
            <Switch checked={sync} onCheckedChange={setSync} />
          </FieldRow>
          <FieldRow label="Notes" layout="stack">
            <Textarea value={notes} placeholder="What there is to know" onChange={(event) => setNotes(event.target.value)} />
          </FieldRow>
        </FieldGroup>
        <FieldGroup variant="quiet" aria-label="Sharing">
          <FieldRow label="Visible to the team">
            <Switch checked={!sync} onCheckedChange={(on) => setSync(!on)} />
          </FieldRow>
        </FieldGroup>
      </Column>
    </Grid>
  );
}

// ——— File drop ———

function Files() {
  const [taken, setTaken] = useState<string | null>(null);
  return (
    <Grid min="md" gap="lg">
      <FileDrop
        label="Drop a file here, or choose one"
        hint="CSV, up to 5 MB"
        accept={{ 'text/csv': ['.csv'] }}
        maxFileBytes={5 * 1024 * 1024}
        onFiles={(files) => setTaken(files[0]?.name ?? null)}
      />
      <FileDrop label="Drop the photos here, or choose them" hint="JPEG or PNG" multiple onFiles={noop} error={taken ? null : 'The last file was over 5 MB.'} />
    </Grid>
  );
}

// ——— Filters ———

const FILTER_FIELDS: readonly FilterField[] = [
  { id: 'status', label: 'Status', kind: 'select', options: [{ value: 'open', label: 'Open' }, { value: 'closed', label: 'Closed' }] },
  { id: 'title', label: 'Title', kind: 'text' },
  { id: 'amount', label: 'Amount', kind: 'number' },
  { id: 'due', label: 'Due', kind: 'date' },
];

function Filters() {
  const [search, setSearch] = useState('');
  const [rules, setRules] = useState<FilterRule[]>([{ id: 'r1', field: 'status', operator: 'is', value: 'open' }]);
  const [none, setNone] = useState<FilterRule[]>([]);
  return (
    <Column gap="lg">
      <FilterBar
        search={{ value: search, onChange: setSearch, label: 'Filter invoices', placeholder: 'Find an invoice' }}
        filters={<FilterPopover fields={FILTER_FIELDS} rules={rules} onApply={setRules} />}
        appliedCount={rules.length}
        onClearAll={() => setRules([])}
        actions={<Button variant="outline"><Icon name="download" /> Export</Button>}
      />
      <FilterBar filters={<FilterPopover fields={FILTER_FIELDS} rules={none} onApply={setNone} />} />
    </Column>
  );
}

// ——— Blocks ———

export const BLOCKS: readonly GalleryBlock[] = [
  {
    title: 'Article',
    components: ['ArticleHeader', 'FootnoteRef', 'Footnotes', 'Infobox', 'PageTurn', 'PullQuote', 'TextColumns'],
    node: <Article />,
  },
  {
    title: 'Agent trail',
    components: ['AgentTrail'],
    node: (
      <Grid min="md" gap="lg">
        <AgentTrail title="Fix the invoice total" agent={{ name: 'Builder' }} steps={TRAIL} onApprove={noop} onDecline={noop} />
        <AgentTrail steps={TRAIL_SHORT} />
      </Grid>
    ),
  },
  {
    title: 'Change summary',
    components: ['ChangeSummary'],
    node: (
      <Grid min="md" gap="lg">
        <ChangeSummary
          period="This week"
          changes={[
            { label: 'Installed copies', change: 'Up 6.1% to 18.2K', tone: 'good' },
            { label: 'Open issues', change: 'Down to 12', tone: 'good', direction: 'down' },
            { label: 'Crash reports', change: 'Up 3 to 9', tone: 'bad', direction: 'up' },
            { label: 'Active version', change: '2 shadowed by PATH', detail: '/usr/local/bin', tone: 'warning' },
          ]}
        />
        <ChangeSummary title="After scan" changes={[{ label: 'Dependencies', change: 'No change', tone: 'neutral' }]} />
      </Grid>
    ),
  },
  {
    title: 'Chips',
    components: ['ChipStrip', 'ChipsInput'],
    node: <Chips />,
  },
  {
    title: 'Date fields',
    components: ['DateField', 'DateRangeField', 'DateTimeField', 'DurationField', 'Combobox'],
    node: <Dates />,
  },
  {
    title: 'Day strip',
    components: ['DayStrip'],
    node: <Days />,
  },
  {
    title: 'Decision inbox',
    components: ['DecisionInbox'],
    node: (
      <Grid min="md" gap="lg">
        <DecisionInbox decisions={DECISIONS} onDecide={noop} />
        <DecisionInbox decisions={[]} emptyText="Nothing to decide." />
      </Grid>
    ),
  },
  {
    title: 'Description list',
    components: ['DescriptionList'],
    node: (
      <Grid min="md" gap="lg">
        <DescriptionList
          aria-label="Plugin"
          items={[
            { name: 'Version', value: '2.4.1' },
            { name: 'Level', value: 'Recommended' },
            { name: 'Path', value: '~/.config/plugins/billing', code: true },
          ]}
        />
        <DescriptionList
          aria-label="Receipt"
          values="end"
          items={[
            { name: 'Coffee', value: '€3.20', note: '2×' },
            { name: 'Croissant', value: '€2.10', note: '1×' },
            { name: 'Total', value: '€8.50' },
          ]}
        />
      </Grid>
    ),
  },
  {
    title: 'Dialogs and confirmations',
    components: ['Dialog', 'ConfirmDialog', 'ConfirmButton', 'CopyButton'],
    node: <Dialogs />,
  },
  {
    title: 'Context menu',
    components: ['ContextMenu'],
    node: (
      <ContextMenu items={MENU} label="Actions for the file">
        <Card title="Q4 report.pdf" description="Right-click, or press the menu key, for its actions." end={<Icon name="fileText" />}>
          <Text as="p" variant="muted">Shared with the finance team · 2.4 MB</Text>
        </Card>
      </ContextMenu>
    ),
  },
  {
    title: 'Disclosure',
    components: ['Disclosure'],
    node: (
      <Column gap="sm">
        <Disclosure label="Add a coupon"><Input placeholder="Coupon code" aria-label="Coupon code" /></Disclosure>
        <Disclosure label="Advanced" summary="3 set" defaultOpen>
          <Text as="p" variant="muted">Retries: 3 · Timeout: 30 s · Proxy: system</Text>
        </Disclosure>
      </Column>
    ),
  },
  {
    title: 'Empty states',
    components: ['Empty'],
    node: (
      <Grid min="md" gap="lg">
        <Empty icon={<Icon name="inbox" />} title="No messages" description="New mail shows up here." action={<Button variant="outline"><Icon name="refresh" /> Check now</Button>} />
        <Empty icon={<Icon name="checkCircle" />} title="€240 sent to Sam Lee" description="It reaches the account by Monday." action={<Button>Done</Button>} />
      </Grid>
    ),
  },
  {
    title: 'Form fields',
    components: ['FormField', 'FieldDefaults', 'FieldGroup', 'FieldRow'],
    node: <Forms />,
  },
  {
    title: 'File drop',
    components: ['FileDrop'],
    node: <Files />,
  },
  {
    title: 'Filter bar',
    components: ['FilterBar', 'FilterPopover'],
    node: <Filters />,
  },
  {
    title: 'Focus card',
    components: ['FocusCard'],
    node: (
      <Grid min="md" gap="lg">
        <FocusCard
          aria-label="Up next"
          eyebrow="Up next"
          title="Call the printer"
          subtitle="Today at 15:30 · 20 min"
          badge={<Text variant="caption">in 25 min</Text>}
          actions={[
            { id: 'start', label: 'Start', icon: <Icon name="play" />, primary: true, onClick: noop },
            { id: 'snooze', label: 'Later', icon: <Icon name="snooze" />, onClick: noop },
            { id: 'skip', label: 'Skip', icon: <Icon name="skip" />, variant: 'ghost', onClick: noop },
          ]}
        />
        <FocusCard tone="quiet" eyebrow="Focus" title="Write the quarterly letter" subtitle="Draft · 2 of 5 sections" />
      </Grid>
    ),
  },
];

/** Components of this part of the catalogue the gallery does not draw, each with the reason. */
export const NOT_DRAWN: Readonly<Record<string, string>> = {
  Calendar:
    'the card inside the pop-up of DateField, DateRangeField and DateTimeField: it needs the date picker root those fields hold (Ark UI, not a Sigrid entry), and drawn open it would be an overlay; the fields are drawn, closed, in "Date fields"',
};
