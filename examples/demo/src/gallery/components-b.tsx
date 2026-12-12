// Gallery blocks: components-b. The second half of the `/components` entry of Sigrid (from `FrameSurface` to
// `InlineMarkdown`), each drawn as a screen of an app would draw it: a remote screen, a contact preview, the places of a
// hub, fields with parts, lists of things, a conversation with an assistant, a reading page, settings and figures.
// Every box that scrolls by itself is drawn twice: once with little in it (nothing to scroll) and once with enough to
// scroll, so the wheel test meets both. Overlays are closed, their trigger in the page.
import { useEffect, useRef, useState } from 'react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Cluster,
  Column,
  Grid,
  Icon,
  ScrollArea,
  Switch,
  Text,
} from '@acaprino/sigrid/primitives';
import {
  DescriptionList,
  FrameSurface,
  HoverCard,
  HubGrid,
  InlineMarkdown,
  InputGroup,
  InputGroupButton,
  InputGroupPills,
  InputGroupText,
  ItemGroup,
  ItemList,
  ItemRow,
  MarkdownBlocks,
  Message,
  Metric,
  Note,
  OnThisPage,
  OverflowList,
  PermissionRequest,
  PreviewCard,
  Prose,
  Reasoning,
  ResponseStream,
  SaveStatus,
  SearchableSelect,
  SearchField,
  SettingRow,
  Sparkline,
  Steps,
  Suggestions,
  SwipeRow,
  Swatches,
  Toasts,
  ToolCall,
  ToolCallCard,
  ToolCallGroup,
  type FrameSurfaceHandle,
  type HubItem,
  type MessageVote,
  type ToastItem,
} from '@acaprino/sigrid/components';
import type { GalleryBlock } from './types';

const nothing = () => {};

// ---------------------------------------------------------------------------------------------------------------------
// FrameSurface: the window of a remote screen. It is given one picture, made here from fixed numbers (no random value),
// and it listens to the pointer and the wheel, as a remote screen does: the wheel turned over it is the remote's.

function RemoteScreen() {
  const surface = useRef<FrameSurfaceHandle>(null);
  useEffect(() => {
    if (typeof createImageBitmap !== 'function' || typeof ImageData === 'undefined') return;
    const width = 320;
    const height = 180;
    const pixels = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const at = (y * width + x) * 4;
        const band = y < 24 ? 1 : 0;
        const tile = (Math.floor(x / 40) + Math.floor(y / 40)) % 2;
        pixels[at] = band ? 40 : 200 + tile * 30;
        pixels[at + 1] = band ? 60 : 210 + tile * 20;
        pixels[at + 2] = band ? 90 : 225;
        pixels[at + 3] = 255;
      }
    }
    let live = true;
    void createImageBitmap(new ImageData(pixels, width, height)).then((bitmap) => {
      if (live && surface.current) void surface.current.draw(bitmap);
      else bitmap.close();
    });
    return () => {
      live = false;
    };
  }, []);
  return (
    <Grid min="sm" gap="md">
      <FrameSurface ref={surface} label="Remote screen of the build machine" fit="contain" onPointer={nothing} onWheel={nothing} onKey={nothing} />
      <Card title="Build machine" description="Connected since 14:02">
        <DescriptionList
          items={[
            { name: 'Address', value: '10.0.4.12' },
            { name: 'Resolution', value: '1920 × 1080' },
            { name: 'Latency', value: '18 ms' },
            { name: 'Frames', value: '30 per second' },
          ]}
        />
      </Card>
    </Grid>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// HoverCard: a person named in a line, previewed without leaving the page. Closed: its trigger is in the page.

function ContactPreview() {
  return (
    <Cluster gap="sm">
      <Text>Assigned to</Text>
      <HoverCard label="Contact details" trigger={<Button variant="link" size="inline">Ada Lovelace</Button>}>
        <Column gap="sm">
          <Cluster gap="sm" wrap={false}>
            <Avatar name="Ada Lovelace" decorative />
            <Column gap="xs">
              <Text variant="strong">Ada Lovelace</Text>
              <Text variant="note">Analysis, London</Text>
            </Column>
          </Cluster>
          <Text as="p" variant="soft">Writes the notes on the engine. Answers in the morning.</Text>
          <Cluster gap="sm">
            <Button variant="outline" size="sm">Send a message</Button>
          </Cluster>
        </Column>
      </HoverCard>
      <Text>since Monday.</Text>
    </Cluster>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// HubGrid: the places of an app, as tiles.

const HUB: readonly HubItem[] = [
  { id: 'mail', label: 'Mail', icon: <Icon name="mail" /> },
  { id: 'calendar', label: 'Calendar', icon: <Icon name="calendarDays" /> },
  { id: 'wallet', label: 'Wallet', icon: <Icon name="wallet" /> },
  { id: 'files', label: 'Files', icon: <Icon name="folder" /> },
  { id: 'notes', label: 'Notes', icon: <Icon name="stickyNote" /> },
  { id: 'travel', label: 'Travel', icon: <Icon name="plane" />, disabled: true },
];

function Hub() {
  const [last, setLast] = useState<string | null>(null);
  return (
    <Column gap="sm">
      <HubGrid aria-label="Services" items={HUB} onSelect={setLast} />
      <Text as="p" variant="note">{last ? `Opened: ${HUB.find((item) => item.id === last)?.label ?? last}` : 'Choose a place.'}</Text>
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// InputGroup and its parts: a web address, a search in a choice of fields, a password, a weight.

function Fields() {
  const [address, setAddress] = useState('cedar-workshop');
  const [query, setQuery] = useState('');
  const [where, setWhere] = useState<'name' | 'content'>('name');
  const [secret, setSecret] = useState('correct horse');
  const [shown, setShown] = useState(false);
  const [weight, setWeight] = useState('12.5');
  return (
    <Column gap="md" width="form">
      <InputGroup
        aria-label="Site address"
        value={address}
        onChange={(event) => setAddress(event.target.value)}
        start={<InputGroupText>https://</InputGroupText>}
        end={<InputGroupText>.example.com</InputGroupText>}
      />
      <InputGroup
        aria-label="Search the files"
        placeholder="Search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        start={<InputGroupText><Icon name="search" /></InputGroupText>}
        end={
          <InputGroupPills
            aria-label="Search in"
            options={[
              { value: 'name', label: 'Name' },
              { value: 'content', label: 'Content' },
            ]}
            value={where}
            onValueChange={setWhere}
          />
        }
      />
      <InputGroup
        aria-label="Password"
        type={shown ? 'text' : 'password'}
        value={secret}
        onChange={(event) => setSecret(event.target.value)}
        end={
          <>
            <InputGroupButton label="Show the password" icon={<Icon name={shown ? 'hide' : 'show'} />} pressed={shown} onClick={() => setShown((on) => !on)} />
            <InputGroupButton label="Empty the field" icon={<Icon name="close" />} onClick={() => setSecret('')} />
          </>
        }
      />
      <InputGroup
        aria-label="Weight of the parcel"
        inputMode="decimal"
        value={weight}
        onChange={(event) => setWeight(event.target.value)}
        end={<InputGroupText>kg</InputGroupText>}
      />
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// ItemGroup, ItemList, ItemRow: the tasks of a day, a group that folds, and two boxes that scroll by themselves: one
// with two rows (nothing to scroll), one with the whole inbox (enough to scroll).

const INBOX = [
  'Invoice for November', 'Your parcel has left the depot', 'Minutes of the board meeting', 'Holiday rota',
  'New comment on «Kitchen renovation»', 'Renewal of the domain', 'Photos from the trip', 'Quote from the carpenter',
  'Meeting moved to Thursday', 'Your receipt from the bakery', 'Weekly report', 'Password changed',
  'Reading list for December', 'Lunch on Friday?', 'The draft of the contract', 'Train tickets to Rome',
  'Library: the book is due', 'Water bill', 'Invitation: product review', 'Backup finished',
  'Your order has shipped', 'Notes from the call', 'School trip form', 'Gym schedule',
] as const;

const SENDERS = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Edsger Dijkstra', 'Barbara Liskov', 'Donald Knuth'] as const;

function Lists() {
  const [current, setCurrent] = useState(0);
  const [done, setDone] = useState<readonly number[]>([2]);
  const toggle = (row: number) => setDone((list) => (list.includes(row) ? list.filter((at) => at !== row) : [...list, row]));
  return (
    <Column gap="lg">
      <ItemGroup title="Today" count={3} icon={<Icon name="now" />} variant="raised" level={3}>
        <ItemList aria-label="Tasks for today">
          <ItemRow
            title="Read the terms of the new contract"
            description="Electricity contract"
            meta="09:30"
            unread
            current={current === 0}
            onClick={() => setCurrent(0)}
            swipe={{
              start: { label: 'Done', icon: 'check', tone: 'accent', onAction: () => toggle(0) },
              end: { label: 'Postpone', icon: 'clock', onAction: nothing },
            }}
          />
          <ItemRow
            title="Ask the carpenter for a quote"
            description="Kitchen renovation"
            facts={[{ text: 'Due Friday', tone: 'strong' }, { text: '2 attachments', numeric: true }]}
            meta="11:00"
            current={current === 1}
            onClick={() => setCurrent(1)}
            actions={<Button variant="ghost" size="icon-sm" aria-label="More for «Ask the carpenter for a quote»"><Icon name="more" /></Button>}
          />
          <ItemRow
            title="Pay the waste tax"
            description="Home"
            meta="Done"
            done={done.includes(2)}
            current={current === 2}
            onClick={() => setCurrent(2)}
          />
        </ItemList>
      </ItemGroup>
      <ItemGroup title="Later this week" count={2} icon={<Icon name="calendarDays" />} collapsible level={3}>
        <ItemList aria-label="Tasks later this week">
          <ItemRow title="Renew the transit pass" description="No project" meta="Fri" leading={<Icon name="train" />} onClick={nothing} />
          <ItemRow title="Book the train to Rome" description="Travel" meta="Sat" leading={<Icon name="plane" />} onClick={nothing} />
        </ItemList>
      </ItemGroup>
      <Grid min="md" gap="md">
        <ScrollArea aria-label="Drafts" bounded>
          <ItemList aria-label="Drafts">
            <ItemRow title="Answer to the landlord" description="Saved yesterday" meta="Wed" leading={<Avatar name="Grace Hopper" size="sm" decorative />} onClick={nothing} />
            <ItemRow title="Notes for the call" description="Saved this morning" meta="08:12" leading={<Avatar name="Alan Turing" size="sm" decorative />} onClick={nothing} />
          </ItemList>
        </ScrollArea>
        <ScrollArea aria-label="Inbox" bounded>
          <ItemList aria-label="Inbox" divided>
            {INBOX.map((subject, at) => (
              <ItemRow
                key={subject}
                title={subject}
                description={SENDERS[at % SENDERS.length]}
                meta={`${String(8 + (at % 10)).padStart(2, '0')}:${String((at * 7) % 60).padStart(2, '0')}`}
                unread={at % 4 === 0}
                leading={<Avatar name={SENDERS[at % SENDERS.length] ?? 'Someone'} size="sm" decorative />}
                onClick={nothing}
              />
            ))}
          </ItemList>
        </ScrollArea>
      </Grid>
    </Column>
  );
}

// SwipeRow: the swipe of an ItemRow around rows of the app's own, which keep a control for each action.

function SwipeRows() {
  const [done, setDone] = useState<readonly string[]>([]);
  const rows = [
    { id: 'plants', title: 'Water the plants', note: 'Balcony, every 3 days' },
    { id: 'bins', title: 'Take the bins out', note: 'Tuesday evening' },
  ];
  return (
    <Column gap="xs">
      {rows.map((row) => {
        const isDone = done.includes(row.id);
        const flip = () => setDone((list) => (list.includes(row.id) ? list.filter((id) => id !== row.id) : [...list, row.id]));
        return (
          <SwipeRow
            key={row.id}
            start={{ label: isDone ? 'Not done' : 'Done', icon: 'check', tone: 'accent', onAction: flip }}
            end={{ label: 'Postpone', icon: 'clock', onAction: nothing }}
          >
            <Cluster gap="sm" wrap={false} pad="sm">
              <Icon name={isDone ? 'checkCircle' : 'tasks'} />
              <Column gap="xs">
                <Text variant="strong">{row.title}</Text>
                <Text variant="note">{isDone ? 'Done' : row.note}</Text>
              </Column>
              <Cluster gap="xs" justify="end">
                <Button variant="ghost" size="sm" onClick={flip}>{isDone ? 'Undo' : 'Done'}</Button>
                <Button variant="ghost" size="sm" onClick={nothing}>Postpone</Button>
              </Cluster>
            </Cluster>
          </SwipeRow>
        );
      })}
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// MarkdownBlocks and InlineMarkdown: a short note, and a note with a code block whose lines are wider than the page
// (a box that scrolls sideways: the wheel turned up and down over it is the page's).

const SHORT_NOTE = `Bring to the meeting:

- the **quote** of the carpenter
- the plan of the kitchen
- [x] the measures`;

const CODE_NOTE = `### Deploy

Run the script from the root of the project:

\`\`\`sh
PROJECT_ROOT="$(pwd)" DEPLOY_TARGET=production DEPLOY_REGION=europe-west1 node scripts/deploy.mjs --verbose --confirm --keep-previous-release --notify-channel=releases
\`\`\`

> The previous release stays until the new one answers.`;

function Markdown() {
  return (
    <Column gap="md">
      <Text as="p"><InlineMarkdown text="A title with **bold**, *italic*, ~~struck~~, `code` and a [link](https://example.com)." /></Text>
      <Grid min="md" gap="md">
        <Card>
          <MarkdownBlocks text={SHORT_NOTE} />
        </Card>
        <Card>
          <MarkdownBlocks text={CODE_NOTE} />
        </Card>
      </Grid>
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Message, Reasoning, ToolCall: a conversation with an assistant. One tool call is open with a short output (nothing to
// scroll), one with a long output (its box scrolls).

const LOG = Array.from({ length: 40 }, (_, at) => `[${String(at + 1).padStart(2, '0')}] checked src/module-${at + 1}.ts: ${at % 9 === 4 ? '1 warning' : 'ok'}`).join('\n');

function Conversation() {
  const [vote, setVote] = useState<MessageVote | null>(null);
  return (
    <Column gap="md" width="page">
      <Message from="user" name="Jonny" time="10:41">Check the project for type errors, please.</Message>
      <Message
        from="assistant"
        name="Assistant"
        time="10:42"
        copyText="The project has no type errors. Two files have a warning."
        onRetry={nothing}
        vote={vote}
        onVote={setVote}
      >
        <Column gap="sm">
          <Reasoning seconds={4}>The user wants the type check. I run it on the whole project, then read the warnings.</Reasoning>
          <ToolCall name="read_file" summary="tsconfig.json" input='{ "path": "tsconfig.json" }' output='{ "strict": true, "noEmit": true }' defaultOpen />
          <ToolCall name="run_command" summary="40 files checked" input="npx tsc --noEmit -p tsconfig.json" output={LOG} defaultOpen />
          <ToolCall name="search_web" status="error" summary="No connection" output="The network is not reachable from the sandbox." />
          <MarkdownBlocks text="The project has **no type errors**. Two files have a warning: `src/module-5.ts` and `src/module-14.ts`." />
        </Column>
      </Message>
      <Message from="user" name="Jonny" time="10:44">Thanks, fix the two warnings.</Message>
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Metric and Sparkline: the figures of a dashboard.

function Figures() {
  return (
    <Column gap="md">
      <Grid min="sm" gap="md">
        <Metric label="Active users" value="12,480" delta={{ value: '+12%', direction: 'up' }} caption="vs last 30 days" sparkline={[30, 34, 32, 40, 44, 43, 50, 56]} />
        <Metric label="Latency p95" value="182 ms" delta={{ value: '+3.4%', direction: 'up', tone: 'danger' }} caption="vs last week" />
        <Metric label="Open tickets" value={0} delta={{ value: '0%', direction: 'flat' }} variant="quiet" footer={<Button variant="link" size="inline">Open the queue</Button>} />
      </Grid>
      <Cluster gap="lg">
        <Cluster gap="sm" wrap={false}>
          <Text variant="note">Sales</Text>
          <Sparkline values={[4, 6, 5, 8, 9, 7, 11, 12]} label="Daily sales" width={120} highlightLast />
        </Cluster>
        <Cluster gap="sm" wrap={false}>
          <Text variant="note">Errors</Text>
          <Sparkline values={[9, 8, 8, 6, 5, 6, 3, 2]} label="Errors per day" tone="danger" area width={120} />
        </Cluster>
      </Cluster>
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Note: the four tones.

function Notes() {
  return (
    <Column gap="sm" width="page">
      <Note title="Sync is paused" announce={false}>The project syncs again when the laptop is on power.</Note>
      <Note tone="success" title="Backup finished">2,481 files, 3.2 GB, at 03:00.</Note>
      <Note tone="warning" title="Read only" announce={false}>This folder belongs to another workspace.</Note>
      <Note tone="error" title="Could not reach the server" items={['report-november.pdf', 'photos.zip']} actions={<Button variant="outline" size="sm">Retry</Button>} announce={false}>
        Two files were not uploaded.
      </Note>
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Prose and OnThisPage: a page of reading with its index. The code block of the page is wider than its column (a box
// that scrolls sideways).

const SECTIONS = [
  { id: 'gallery-b-install', title: 'Install' },
  { id: 'gallery-b-first-run', title: 'First run' },
  { id: 'gallery-b-settings', title: 'Settings', level: 3 as const },
  { id: 'gallery-b-help', title: 'Getting help' },
];

function Reading() {
  return (
    <Grid min="md" gap="lg">
      <Prose as="article">
        <h2 id="gallery-b-install">Install</h2>
        <p>Download the installer and open it. It asks where to put the app and needs about 200 MB.</p>
        <pre>
          <code>winget install --id Example.CedarWorkshop --source winget --accept-package-agreements --accept-source-agreements</code>
        </pre>
        <h2 id="gallery-b-first-run">First run</h2>
        <p>The first time it opens, the app asks for a folder for your projects. You can change it later.</p>
        <h3 id="gallery-b-settings">Settings</h3>
        <ul>
          <li>Theme: light, dark or as the system.</li>
          <li>Language: as the system, or one of nine.</li>
        </ul>
        <h2 id="gallery-b-help">Getting help</h2>
        <blockquote>Write to the team from the Help menu: the log of the session goes with your message.</blockquote>
      </Prose>
      <OnThisPage items={SECTIONS} currentId="gallery-b-install" />
    </Grid>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// OverflowList: the labels of a project on one line. Without a class of the app the box has no height of its own, so
// every label shows; the cue counts what a narrower box would cut.

function Labels() {
  return (
    <Card title="Kitchen renovation" description="12 tasks, 3 people">
      <OverflowList>
        <Badge variant="secondary">Home</Badge>
        <Badge variant="secondary">Quotes</Badge>
        <Badge variant="secondary">Carpenter</Badge>
        <Badge variant="secondary">Plumber</Badge>
        <Badge variant="secondary">Budget</Badge>
        <Badge variant="secondary">Spring</Badge>
      </OverflowList>
    </Card>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// PermissionRequest: a request waiting for its answer, and one decided.

function Permissions() {
  const [scope, setScope] = useState('analysis');
  const [decision, setDecision] = useState<{ allowed: boolean; text: string } | null>({ allowed: true, text: 'Allowed for this analysis' });
  return (
    <Column gap="md" width="page">
      <PermissionRequest
        title="npm wants to reach 2 hosts"
        target="Project Cedar"
        icon="globe"
        reason="To download the packages listed in package.json."
        items={[
          { id: 'registry', label: 'registry.npmjs.org:443', code: true, facts: [{ name: 'Declared in', value: 'package.json' }] },
          { id: 'github', label: 'github.com:443', code: true, facts: [{ name: 'Declared in', value: 'package-lock.json' }] },
        ]}
        note="The install waits for your answer."
        scopes={[
          { id: 'once', label: 'Once' },
          { id: 'analysis', label: 'This analysis' },
          { id: 'always', label: 'Always' },
        ]}
        scope={scope}
        onScopeChange={setScope}
        onAllow={nothing}
        onDeny={nothing}
      />
      <PermissionRequest
        title="The assistant wants to write src/main.ts"
        icon="file"
        onAllow={() => setDecision({ allowed: true, text: 'Allowed for this analysis' })}
        onDeny={() => setDecision({ allowed: false, text: 'Denied' })}
        decision={decision}
        onChange={() => setDecision(null)}
      />
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// PreviewCard: templates to start from.

function Templates() {
  return (
    <Grid min="sm" gap="md">
      <PreviewCard title="Invoice" description="A page with your logo and totals" preview={<Icon name="receipt" />} onClick={nothing} />
      <PreviewCard title="Travel plan" description="Days, places and tickets" preview={<Icon name="map" />} href="#gallery" />
      <PreviewCard title="Reading notes" preview={<Icon name="notebook" />} onClick={nothing} />
    </Grid>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// ResponseStream: one answer done, one stopped, one failed (no streaming one: its caret moves for as long as it is
// drawn).

const ANSWER = `The two warnings came from unused imports. I removed them:

\`\`\`ts
import { readConfiguration, writeConfiguration, validateConfiguration, migrateConfiguration } from './configuration-of-the-project'
\`\`\`

The type check now passes with no warning.`;

function Answers() {
  return (
    <Column gap="lg" width="page">
      <ResponseStream
        text={ANSWER}
        status="done"
        agent={{ id: 'assistant', name: 'Assistant', color: 'teal' }}
        meta={{ ms: 4200, tokens: 182 }}
        onCopy={nothing}
        onRegenerate={nothing}
      />
      <ResponseStream
        text="I started with the first file, then"
        status="stopped"
        agent={{ id: 'reviewer', name: 'Reviewer', color: 'amber' }}
        steer={[{ id: 'q1', text: 'Then look at the tests', kind: 'queued' }]}
        onContinue={nothing}
        onDismiss={nothing}
        onRemoveSteer={nothing}
      />
      <ResponseStream text="Reading the logs of" status="failed" error="The connection to the model was lost." onRetry={nothing} />
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// SaveStatus: the four states of a draft.

function Saving() {
  return (
    <Cluster gap="lg">
      <SaveStatus state="saved" label="Saved at 10:42" />
      <SaveStatus state="saving" />
      <SaveStatus state="unsaved" />
      <SaveStatus state="failed" onRetry={nothing} />
    </Cluster>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// SearchField and SearchableSelect: a search over a list, and a choice among many (its list closed).

const COUNTRIES = [
  { value: 'it', label: 'Italy' },
  { value: 'fr', label: 'France' },
  { value: 'de', label: 'Germany' },
  { value: 'es', label: 'Spain' },
  { value: 'pt', label: 'Portugal' },
  { value: 'nl', label: 'Netherlands' },
  { value: 'at', label: 'Austria' },
  { value: 'ch', label: 'Switzerland' },
] as const;

function Search() {
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState<string | null>('it');
  const [timezone, setTimezone] = useState<string | null>(null);
  return (
    <Column gap="md" width="form">
      <SearchField aria-label="Search the contacts" placeholder="Search the contacts" value={query} onValueChange={setQuery} />
      <SearchField aria-label="Search in the bar" placeholder="Search" variant="quiet" value="carpenter" onValueChange={nothing} />
      <SearchableSelect aria-label="Country" options={COUNTRIES} value={country} onValueChange={setCountry} />
      <SearchableSelect
        aria-label="Time zone"
        placeholder="Choose a time zone"
        options={[
          { value: 'rome', label: 'Rome', detail: 'UTC+01:00' },
          { value: 'london', label: 'London', detail: 'UTC+00:00' },
          { value: 'new-york', label: 'New York', detail: 'UTC−05:00' },
        ]}
        value={timezone}
        onValueChange={setTimezone}
      />
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// SettingRow: a page of settings.

function Settings() {
  const [reminders, setReminders] = useState(true);
  const [sounds, setSounds] = useState(false);
  return (
    <Column gap="xs" width="prose">
      <SettingRow label="Reminders" description="A notice at 9:00 for what is due" control={<Switch aria-label="Reminders" checked={reminders} onCheckedChange={setReminders} />} />
      <SettingRow label="Sound effects" description="A quiet click when a task is done" control={<Switch aria-label="Sound effects" checked={sounds} onCheckedChange={setSounds} />} />
      <SettingRow label="Advanced" description="Sync, storage and the log" onClick={nothing} />
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Steps: the path of a signup, and the steps of an import with one that failed.

function Paths() {
  const [current, setCurrent] = useState(1);
  return (
    <Grid min="md" gap="lg">
      <Steps
        aria-label="Signup"
        current={current}
        onStepSelect={setCurrent}
        steps={[
          { label: 'Account', description: 'Your name and e-mail' },
          { label: 'Choose a plan', description: 'Free or Team' },
          { label: 'Invite people', description: 'Or do it later' },
        ]}
      />
      <Steps
        aria-label="Import of the photos"
        current={2}
        onStepRetry={nothing}
        steps={[
          { label: 'Read the folder', status: 'done', meta: '1 s' },
          { label: 'Copy the files', status: 'done', meta: '2 min' },
          { label: 'Make the previews', status: 'error', description: 'The disk is full.' },
          { label: 'Sort by date', status: 'todo' },
        ]}
      />
    </Grid>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Suggestions and Swatches: ready-made requests under a field, and the colour of a folder.

function Choices() {
  const [asked, setAsked] = useState<string | null>(null);
  const [color, setColor] = useState('blue');
  return (
    <Column gap="md">
      <Suggestions
        items={[
          { id: 'summary', label: 'Summarize this page', icon: 'ai' },
          { id: 'tasks', label: 'Make a task list', icon: 'tasks' },
          { id: 'translate', label: 'Translate to Italian' },
        ]}
        onSelect={(item) => setAsked(item.label)}
      />
      <Text as="p" variant="note">{asked ? `Asked: ${asked}` : 'Nothing asked yet.'}</Text>
      <Swatches label="Colour of the folder" value={color} onChange={setColor} />
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Toasts, in the page (`inline`) and not fixed at the bottom of the window: the notices stay until they are closed, with
// no count down, and a button adds one.

function Notices() {
  const [items, setItems] = useState<ToastItem[]>([
    { id: 'archived', text: 'Archived «Kitchen renovation»', undo: { onClick: nothing } },
    { id: 'upload', text: 'Could not upload photos.zip', kind: 'error' },
  ]);
  const [next, setNext] = useState(1);
  return (
    <Column gap="md">
      <Cluster gap="sm">
        <Button
          variant="outline"
          onClick={() => {
            setItems((list) => [...list, { id: `saved-${next}`, text: `Saved draft ${next}` }]);
            setNext((n) => n + 1);
          }}
        >
          Add a notice
        </Button>
      </Cluster>
      <Toasts inline items={items} onDismiss={(id) => setItems((list) => list.filter((item) => item.id !== id))} />
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// ToolCallCard and ToolCallGroup: the tools an agent used, one card open with a long result (capped, «Show all»).

const RESULTS = {
  results: Array.from({ length: 14 }, (_, at) => ({ title: `Result ${at + 1}`, url: `https://example.com/page-${at + 1}`, score: Math.round((0.98 - at * 0.05) * 100) / 100 })),
};

function Tools() {
  return (
    <Column gap="md" width="page">
      <ToolCallCard name="read_file" icon="file" summary="src/main.ts" status="success" duration={120} args={{ path: 'src/main.ts' }} result="export function main() { return 0 }" />
      <ToolCallCard name="search_web" icon="search" summary="14 results" status="success" duration={1840} args={{ query: 'sigrid scroll area wheel' }} result={RESULTS} defaultOpen />
      <ToolCallCard name="deploy" icon="rocket" status="error" error="The target answered 503." duration={5100} onRetry={nothing} openOnError={false} />
      <ToolCallGroup>
        <ToolCallCard name="list_files" summary="src/" status="success" duration={40} result={['main.ts', 'app.tsx', 'look.ts']} />
        <ToolCallCard name="run_tests" summary="48 passed" status="success" duration={6200} />
        <ToolCallCard name="lint" summary="queued" status="pending" />
      </ToolCallGroup>
    </Column>
  );
}

// ---------------------------------------------------------------------------------------------------------------------

export const BLOCKS: readonly GalleryBlock[] = [
  {
    title: 'Frame surface',
    components: ['FrameSurface'],
    ownsWheel: 'a remote screen: the wheel turned over it is sent to the remote (onWheel), not to the page',
    node: <RemoteScreen />,
  },
  { title: 'Hover card', components: ['HoverCard'], node: <ContactPreview /> },
  { title: 'Hub grid', components: ['HubGrid'], node: <Hub /> },
  { title: 'Input group', components: ['InputGroup', 'InputGroupText', 'InputGroupButton', 'InputGroupPills'], node: <Fields /> },
  { title: 'Item list', components: ['ItemGroup', 'ItemList', 'ItemRow'], node: <Lists /> },
  { title: 'Swipe row', components: ['SwipeRow'], node: <SwipeRows /> },
  { title: 'Markdown', components: ['MarkdownBlocks', 'InlineMarkdown'], node: <Markdown /> },
  { title: 'Message', components: ['Message', 'Reasoning', 'ToolCall'], node: <Conversation /> },
  { title: 'Metric', components: ['Metric', 'Sparkline'], node: <Figures /> },
  { title: 'Note', components: ['Note'], node: <Notes /> },
  { title: 'Prose', components: ['Prose', 'OnThisPage'], node: <Reading /> },
  { title: 'Overflow list', components: ['OverflowList'], node: <Labels /> },
  { title: 'Permission request', components: ['PermissionRequest'], node: <Permissions /> },
  { title: 'Preview card', components: ['PreviewCard'], node: <Templates /> },
  { title: 'Response stream', components: ['ResponseStream'], node: <Answers /> },
  { title: 'Save status', components: ['SaveStatus'], node: <Saving /> },
  { title: 'Search field', components: ['SearchField', 'SearchableSelect'], node: <Search /> },
  { title: 'Setting row', components: ['SettingRow'], node: <Settings /> },
  { title: 'Steps', components: ['Steps'], node: <Paths /> },
  { title: 'Suggestions', components: ['Suggestions', 'Swatches'], node: <Choices /> },
  { title: 'Toasts', components: ['Toasts'], node: <Notices /> },
  { title: 'Tool call card', components: ['ToolCallCard', 'ToolCallGroup'], node: <Tools /> },
];

/** Components of this part of the catalogue the gallery does not draw, each with the reason. */
export const NOT_DRAWN: Readonly<Record<string, string>> = {};
