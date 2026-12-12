// Gallery blocks: assemblies-b. The look settings an app puts in its settings page (themes, tone, density, motion,
// sound), the prompt a message is written in, the schedule and its events, the decks and pagers turned one card at a
// time, the trace of an agent's run, the transcript of a call, the tree of a project's files, the turntable, the voice
// recorder and the wizard, drawn with short, real content. A part that scrolls by itself is drawn twice where it can be:
// once with little in it, once with enough to scroll in a bounded area. The choices of the look are the gallery's own
// (local state seeded from the window's): choosing one here does not change the window.
import { useId, useState } from 'react';
import {
  COLORS,
  DENSITIES,
  THEME_PRESETS,
  TONE_PRESETS,
  presetTone,
  themeSpec,
  type MotionEase,
  type ThemeDef,
  type ThemeTone,
} from '@acaprino/sigrid';
import { Button, Card, Cluster, Column, Grid, Heading, Icon, Input, ScrollArea, Text } from '@acaprino/sigrid/primitives';
import { DescriptionList, FormField } from '@acaprino/sigrid/components';
import {
  ChoiceGroup,
  ChoicePreview,
  DensityChoice,
  EaseCurveChoice,
  LOOK_TEXT_BY_LANGUAGE,
  MotionChoice,
  PaletteStrip,
  PromptInput,
  Schedule,
  ScheduleEventItem,
  ScheduleSpanBar,
  ScheduleTimeBlock,
  SoundChoice,
  SoundSettings,
  SwipeDeck,
  SwipePager,
  ThemeCatalogChoice,
  ThemeGallery,
  TonePresetChoice,
  TonePreview,
  TraceWaterfall,
  Transcript,
  Tree,
  TurntablePlayer,
  VoiceRecorder,
  Wizard,
  type KeptMotion,
  type KeptSound,
  type ScheduleEvent,
  type TraceSpan,
  type TranscriptSegment,
  type TranscriptSpeaker,
  type TreeNode,
  type TurntableTrack,
  type WizardStep,
} from '@acaprino/sigrid/assemblies';
import { useLook, useMotionChoice, useSoundChoice } from '@acaprino/imago';
import type { GalleryBlock } from './types';

const LOOK_TEXT = LOOK_TEXT_BY_LANGUAGE.en;

// The suite's ready-made themes as the look settings offer them: one definition each, with its line of what it is for.
const THEMES: readonly ThemeDef[] = THEME_PRESETS.map((preset) => themeSpec(preset));
const THEME_NOTES: Readonly<Record<string, string>> = Object.fromEntries(
  THEMES.map((theme, i) => [theme.id, THEME_PRESETS[i]?.description ?? '']),
);
const TONE_NAMES = LOOK_TEXT.tonePreset.presets;

// ——— The look settings ———

/** A settings page's choices of the look: the themes, the tone of their colours, the density and the sounds. */
function LookChoices() {
  const { theme, scheme } = useLook();
  const [chosen, setChosen] = useState<string | null>(THEMES[0]?.id ?? null);
  const [tone, setTone] = useState<ThemeTone | null>(null);
  const [density, setDensity] = useState<string>('normal');
  const [sound, setSound] = useState(false);
  return (
    <Column gap="xl">
      <ThemeCatalogChoice
        themes={THEMES}
        chosen={chosen}
        scheme={scheme}
        tone={tone}
        onTheme={setChosen}
        text={{ ...LOOK_TEXT.themeCatalog, notes: THEME_NOTES }}
      />
      <TonePresetChoice theme={theme} scheme={scheme} tone={tone} onTone={setTone} text={LOOK_TEXT.tonePreset} />
      <DensityChoice densities={DENSITIES} chosen={density} onDensity={(next) => setDensity(next.id)} text={LOOK_TEXT.density} />
      <SoundChoice enabled={sound} onEnabled={setSound} text={LOOK_TEXT.sound} preview={false} />
    </Column>
  );
}

/** The small previews the choices are made of: the palette of each theme, and what each tone does to the one in use. */
function PalettePreviews() {
  const { theme, scheme } = useLook();
  return (
    <Column gap="lg">
      <ChoiceGroup label="Palettes of the themes" hint="The page, the sidebar, the selection, the accent and the spot colour.">
        <Grid min="sm" gap="md">
          {THEMES.map((each) => (
            <Column key={each.id} gap="xs">
              <ChoicePreview kind={`palette-${each.id}`}>
                <PaletteStrip pick={{ theme: each, scheme }} />
              </ChoicePreview>
              <Text variant="caption">{each.label}</Text>
            </Column>
          ))}
        </Grid>
      </ChoiceGroup>
      <ChoiceGroup level={4} label="Tones of the theme in use" hint="The selected row, four data colours and the filled button.">
        <Grid min="sm" gap="md">
          {TONE_PRESETS.map((preset) => (
            <Column key={preset} gap="xs">
              <ChoicePreview kind={`tone-${preset}`}>
                <TonePreview pick={{ theme, scheme, tone: presetTone(preset) }} />
              </ChoicePreview>
              <Text variant="caption">{TONE_NAMES[preset].name}</Text>
            </Column>
          ))}
        </Grid>
      </ChoiceGroup>
    </Column>
  );
}

/** The themes as tiles, each drawn in its own colours, with a last tile for a palette of the person's own. */
function Themes() {
  const { scheme } = useLook();
  const [selected, setSelected] = useState<string | null>(THEMES[1]?.id ?? null);
  return (
    <ThemeGallery
      themes={THEMES}
      scheme={scheme}
      label="Theme"
      selected={selected}
      onTheme={(theme) => setSelected(theme.id)}
      custom={{ label: 'Your own colours', onChoose: () => setSelected(null) }}
    />
  );
}

/** How the interface moves: seeded from the window's choice, kept here only. */
function Motion() {
  const [kept] = useMotionChoice();
  const [motion, setMotion] = useState<KeptMotion>(kept);
  return <MotionChoice value={motion} onChange={(next) => setMotion((before) => ({ ...before, ...next }))} />;
}

/** The curve of every movement, on its own. */
function EaseCurve() {
  const [ease, setEase] = useState<MotionEase>('fluent');
  return <EaseCurveChoice label="Curve" value={ease} onValueChange={setEase} defaultValue="fluent" defaultSource="Calm" />;
}

/** The sounds: seeded from the window's choice, kept here only. */
function Sounds() {
  const [kept] = useSoundChoice();
  const { soundPack } = useLook();
  const [sound, setSound] = useState<KeptSound>(kept);
  return <SoundSettings value={sound} pack={soundPack} onChange={(next) => setSound((before) => ({ ...before, ...next }))} />;
}

// ——— The prompt ———

const LONG_DRAFT = [
  'Draft the reply to the supplier about the late tiles:',
  '- thank them for the photos of the batch',
  '- the colour of the second pallet does not match the sample',
  '- ask whether a new batch can leave by Friday',
  '- if not, ask for a partial refund on the 14 boxes',
  '- remind them the fitters come on the 21st',
  '- ask for the tracking number once it ships',
  '- copy Marta, who handles the invoices',
  '- keep it short and polite',
  '- sign as the site manager',
  '- attach the delivery note of 3 November',
  '- mention the order number, 2026-0418',
  '- and the sample code, TS-114 Sand',
].join('\n');

function Prompts() {
  const [busy, setBusy] = useState(false);
  return (
    <Column gap="lg">
      <PromptInput placeholder="Ask about this project" onSubmit={() => setBusy(true)} busy={busy} onStop={() => setBusy(false)} />
      <PromptInput
        label="Reply to the supplier"
        defaultValue={LONG_DRAFT}
        maxLength={2000}
        onSubmit={() => undefined}
        tools={
          <Cluster gap="xs">
            <Button variant="ghost" size="icon-sm" aria-label="Attach a file" onAction={() => undefined}>
              <Icon name="attach" />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Dictate" onAction={() => undefined}>
              <Icon name="mic" />
            </Button>
          </Cluster>
        }
      />
    </Column>
  );
}

// ——— The schedule ———

const [BLUE, ORANGE, GREEN, GRAY] = [COLORS[10], COLORS[2], COLORS[7], COLORS[11]];
const TODAY = '2026-11-03';
const NOW = 10 * 60 + 20;

const FEW_EVENTS: readonly ScheduleEvent[] = [
  { id: 'standup', title: 'Team stand-up', start: '2026-11-03T09:30', end: '2026-11-03T09:45', color: BLUE, meta: 'Video call' },
  { id: 'dentist', title: 'Dentist', start: '2026-11-04T08:30', end: '2026-11-04T09:15', color: ORANGE, meta: 'Via Roma 12' },
];

const WEEK_EVENTS: readonly ScheduleEvent[] = [
  { id: 'offsite', title: 'Team offsite', start: '2026-11-05', end: '2026-11-06', allDay: true, color: GREEN, meta: 'Lake house' },
  { id: 'standup', title: 'Team stand-up', start: '2026-11-02T09:30', end: '2026-11-02T09:45', color: BLUE, meta: 'Video call' },
  { id: 'critique', title: 'Design critique', start: '2026-11-03T09:00', end: '2026-11-03T10:00', color: BLUE, meta: 'Onboarding flow, v3' },
  { id: 'interview', title: 'User interview · Priya', start: '2026-11-03T10:30', end: '2026-11-03T11:15', color: ORANGE, meta: 'Video call' },
  { id: 'lunch', title: 'Lunch with Sam', start: '2026-11-03T12:30', end: '2026-11-03T13:15', color: GREEN, meta: 'Corner café' },
  { id: 'focus', title: 'Focus · Prototype the checkout', start: '2026-11-03T13:30', end: '2026-11-03T15:00', color: GRAY, meta: 'Notifications off' },
  { id: 'usability', title: 'Usability test', start: '2026-11-03T15:30', end: '2026-11-03T16:30', color: ORANGE, meta: 'Lab B' },
  { id: 'dentist', title: 'Dentist', start: '2026-11-04T08:30', end: '2026-11-04T09:15', color: ORANGE, meta: 'Via Roma 12' },
  { id: 'plan', title: 'Plan the quarter', start: '2026-11-04T10:00', end: '2026-11-04T12:00', color: BLUE, meta: 'Main room' },
  { id: 'demo', title: 'Demo day', start: '2026-11-06T15:00', end: '2026-11-06T16:00', color: BLUE, meta: 'All hands' },
];

function Schedules() {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <Column gap="lg">
      <Schedule
        aria-label="Agenda for the next days"
        events={FEW_EVENTS}
        defaultView="agenda"
        defaultDate={TODAY}
        today={TODAY}
        nowMinutes={NOW}
        agendaDays={3}
        locale="en-GB"
        headingLevel={3}
        selectedEventId={selected}
        onEventSelect={(event) => setSelected(event.id)}
      />
      <ScrollArea aria-label="The week, hour by hour" bounded>
        <Schedule
          aria-label="Team schedule"
          events={WEEK_EVENTS}
          defaultView="week"
          defaultDate={TODAY}
          today={TODAY}
          nowMinutes={NOW}
          startHour={8}
          endHour={19}
          scrollToHour={8}
          locale="en-GB"
          headingLevel={3}
          selectedEventId={selected}
          onEventSelect={(event) => setSelected(event.id)}
          actions={
            <Button onAction={() => undefined}>
              <Icon name="plus" /> New event
            </Button>
          }
        />
      </ScrollArea>
    </Column>
  );
}

/** The three shapes of an event, as an app's own day panel would put them. */
function ScheduleParts() {
  const [done, setDone] = useState(false);
  return (
    <Grid min="md" gap="lg">
      <Column gap="xs">
        <Heading level={3} size="small">Tuesday 3 November</Heading>
        <ScheduleEventItem title="Team stand-up" time="09:30 – 09:45" color={BLUE} meta="Video call" size="comfortable" />
        <ScheduleEventItem
          title="Send the invoices"
          time="11:00"
          color={GREEN}
          size="comfortable"
          done={done}
          onDoneChange={setDone}
        />
        <ScheduleEventItem title="Usability test" time="15:30 – 16:30" color={ORANGE} meta="Lab B" size="comfortable" selected />
      </Column>
      <Column gap="xs">
        <Heading level={3} size="small">All day</Heading>
        <ScheduleSpanBar title="Team offsite" detail="Day 1 of 2" meta="Lake house" color={GREEN} continuesAfter />
        <ScheduleSpanBar title="Public holiday" tone="neutral" />
      </Column>
      <Column gap="xs">
        <Heading level={3} size="small">Timed</Heading>
        <ScheduleTimeBlock title="Design critique" timeRange="09:00 – 10:00" meta="Onboarding flow, v3" color={BLUE} lines={2} />
        <ScheduleTimeBlock title="Coffee with Ana" timeRange="10:00 – 10:30" startTime="10:00" color={ORANGE} compact />
      </Column>
    </Grid>
  );
}

// ——— Decks and pagers ———

type Request = { id: string; title: string; from: string; detail: string };

const REQUESTS: readonly Request[] = [
  { id: 'r1', title: 'Leave on 24 November', from: 'Priya Shah', detail: 'One day, the team is covered.' },
  { id: 'r2', title: 'New monitor', from: 'Sam Okafor', detail: '27 inch, 249 euros, the old one flickers.' },
  { id: 'r3', title: 'Conference ticket', from: 'Ana Ruiz', detail: 'Design week in Milan, 2 days.' },
];

function Deck() {
  const [items, setItems] = useState<readonly Request[]>(REQUESTS);
  return (
    <Column gap="md">
      <SwipeDeck
        items={items}
        getKey={(item) => item.id}
        getLabel={(item) => item.title}
        onSwipe={(item) => setItems((before) => before.filter((each) => each.id !== item.id))}
        label="Requests to review"
        leftLabel="Decline"
        rightLabel="Approve"
        leftIcon="close"
        rightIcon="check"
      >
        {(item) => (
          <Column gap="xs">
            <Heading level={3} size="card">{item.title}</Heading>
            <Text variant="muted">{item.from}</Text>
            <Text as="p">{item.detail}</Text>
          </Column>
        )}
      </SwipeDeck>
      <Cluster>
        <Button variant="outline" onAction={() => setItems(REQUESTS)}>Deal again</Button>
      </Cluster>
    </Column>
  );
}

type Tip = { id: string; title: string; text: string };

const TIPS: readonly Tip[] = [
  { id: 'water', title: 'Water in the morning', text: 'The soil holds it through the heat of the day.' },
  { id: 'mulch', title: 'Mulch the beds', text: 'Five centimetres of straw keep the roots cool and the weeds down.' },
  { id: 'prune', title: 'Prune after flowering', text: 'Cut back a third of the stems, the oldest first.' },
];

function Pager() {
  return (
    <SwipePager
      aria-label="Garden tips"
      items={TIPS}
      getKey={(tip) => tip.id}
      renderPage={(tip, { index }) => (
        <Card pad="lg" gap="sm">
          <Text variant="kicker">Tip {index + 1} of {TIPS.length}</Text>
          <Heading level={3} size="card">{tip.title}</Heading>
          <Text as="p">{tip.text}</Text>
        </Card>
      )}
    />
  );
}

// ——— The trace of a run ———

const TRACE: TraceSpan = {
  id: 'run',
  name: 'Answer the refund request',
  kind: 'agent',
  status: 'done',
  start: 0,
  end: 8400,
  children: [
    {
      id: 'plan',
      name: 'Plan',
      kind: 'llm',
      status: 'done',
      start: 0,
      end: 1600,
      model: 'small-model',
      tokensIn: 1820,
      tokensOut: 240,
      cost: 0.004,
      input: 'Customer asks for a refund on order 2026-0418.',
      output: 'Look up the order, check the policy, draft the reply.',
    },
    {
      id: 'lookup',
      name: 'Find the order',
      kind: 'tool',
      status: 'done',
      start: 1700,
      end: 2900,
      detail: 'orders.get 2026-0418',
      output: '14 boxes of tiles, delivered 3 November.',
    },
    {
      id: 'policy',
      name: 'Check the policy',
      kind: 'subagent',
      status: 'done',
      start: 3000,
      end: 6100,
      children: [
        { id: 'search', name: 'Search the handbook', kind: 'tool', status: 'done', start: 3100, end: 4200, detail: 'refunds damaged goods' },
        { id: 'read', name: 'Read the rule', kind: 'llm', status: 'done', start: 4300, end: 6000, model: 'small-model', tokensIn: 3400, tokensOut: 180, cost: 0.006 },
      ],
    },
    { id: 'notify', name: 'Notify the warehouse', kind: 'tool', status: 'failed', start: 6200, end: 6500, error: 'The warehouse service did not answer.' },
    { id: 'draft', name: 'Draft the reply', kind: 'llm', status: 'done', start: 6600, end: 8400, model: 'large-model', tokensIn: 5200, tokensOut: 610, cost: 0.031 },
  ],
};

// ——— The transcript of a call ———

const SPEAKERS: readonly TranscriptSpeaker[] = [
  { id: 'marta', name: 'Marta Rossi', color: COLORS[10] },
  { id: 'luca', name: 'Luca Bianchi', color: COLORS[2] },
];

const SHORT_CALL: readonly TranscriptSegment[] = [
  { id: 's1', start: 0, speaker: 'marta', text: 'Hi Luca, have the tiles arrived?' },
  { id: 's2', start: 4, speaker: 'luca', text: 'This morning, but the second pallet is the wrong colour.' },
  { id: 's3', start: 9, speaker: 'marta', text: 'I will call the supplier now.' },
];

const LONG_CALL: readonly TranscriptSegment[] = [
  { id: 'l1', start: 0, speaker: 'marta', text: 'Good morning, thanks for joining. Shall we start with the kitchen?' },
  { id: 'l2', start: 6, speaker: 'luca', text: 'Yes. The cabinets are in, the worktop comes on Thursday.' },
  { id: 'l3', start: 14, speaker: 'marta', text: 'And the electrician?' },
  { id: 'l4', start: 17, speaker: 'luca', text: 'He finished the sockets yesterday. Two are missing over the worktop, he comes back on Friday.' },
  { id: 'l5', start: 27, speaker: 'marta', text: 'Good. Then the bathroom: the tiles arrived this morning, right?' },
  { id: 'l6', start: 33, speaker: 'luca', text: 'Fourteen boxes. The second pallet is a different shade from the sample, I sent you the photos.' },
  { id: 'l7', start: 44, speaker: 'marta', text: 'I saw them. I asked the supplier for a new batch by Friday.' },
  { id: 'l8', start: 51, speaker: 'luca', text: 'If it comes by Friday the fitters can still start on the 21st.' },
  { id: 'l9', start: 58, speaker: 'marta', text: 'Otherwise we move them to the week after. I will tell the client today.' },
  { id: 'l10', start: 66, speaker: 'luca', text: 'One more thing: the shower tray is two centimetres shorter than the drawing.' },
  { id: 'l11', start: 75, speaker: 'marta', text: 'Can the plumber adjust the drain, or do we change the tray?' },
  { id: 'l12', start: 81, speaker: 'luca', text: 'He says he can adjust it. Half a day more.' },
  { id: 'l13', start: 87, speaker: 'marta', text: 'Fine, go ahead. Send me his quote for the half day.' },
  { id: 'l14', start: 93, speaker: 'luca', text: 'I will. That is all from the site.', interim: true },
];

function Transcripts() {
  const [time, setTime] = useState(30);
  return (
    <Column gap="lg">
      <Card pad="md">
        <Transcript label="Transcript of the short call" segments={SHORT_CALL} speakers={SPEAKERS} />
      </Card>
      <ScrollArea aria-label="The site meeting, passage by passage" bounded>
        <Transcript
          label="Transcript of the site meeting"
          segments={LONG_CALL}
          speakers={SPEAKERS}
          time={time}
          onSeek={(seconds) => setTime(seconds)}
        />
      </ScrollArea>
    </Column>
  );
}

// ——— The tree of a project ———

const SMALL_TREE: readonly TreeNode[] = [
  {
    id: 'docs',
    name: 'docs',
    icon: 'folder',
    openIcon: 'folderOpen',
    children: [
      { id: 'docs/brief.md', name: 'brief.md', icon: 'file', meta: '4 KB' },
      { id: 'docs/plan.md', name: 'plan.md', icon: 'file', meta: '2 KB' },
    ],
  },
  { id: 'README.md', name: 'README.md', icon: 'file', meta: '1 KB' },
];

const folder = (id: string, children: readonly TreeNode[]): TreeNode => ({
  id,
  name: id.slice(id.lastIndexOf('/') + 1),
  icon: 'folder',
  openIcon: 'folderOpen',
  children,
});
const file = (id: string, meta: string, icon: TreeNode['icon'] = 'file', count?: number): TreeNode => ({
  id,
  name: id.slice(id.lastIndexOf('/') + 1),
  icon,
  meta,
  ...(count === undefined ? {} : { count }),
});

const LARGE_TREE: readonly TreeNode[] = [
  folder('src', [
    folder('src/screens', [
      file('src/screens/Home.tsx', '6 KB', 'code', 2),
      file('src/screens/Orders.tsx', '9 KB', 'code'),
      file('src/screens/Order.tsx', '7 KB', 'code', 1),
      file('src/screens/Customers.tsx', '5 KB', 'code'),
      file('src/screens/Settings.tsx', '4 KB', 'code'),
    ]),
    folder('src/data', [
      file('src/data/orders.ts', '3 KB', 'code'),
      file('src/data/customers.ts', '2 KB', 'code'),
      file('src/data/invoices.ts', '3 KB', 'code'),
    ]),
    file('src/App.tsx', '3 KB', 'code'),
    file('src/main.tsx', '1 KB', 'code'),
  ]),
  folder('public', [
    file('public/logo.svg', '2 KB', 'image'),
    file('public/hero.png', '184 KB', 'image'),
    file('public/favicon.png', '6 KB', 'image'),
  ]),
  folder('docs', [file('docs/brief.md', '4 KB'), file('docs/plan.md', '2 KB'), file('docs/changelog.md', '11 KB')]),
  file('package.json', '1 KB', 'data'),
  file('tsconfig.json', '1 KB', 'data'),
  file('README.md', '1 KB'),
];

const LARGE_OPEN = ['src', 'src/screens', 'src/data', 'public', 'docs'];

function Trees() {
  const [selected, setSelected] = useState<string | null>('src/screens/Order.tsx');
  return (
    <Grid min="md" gap="lg">
      <Tree aria-label="Notes" nodes={SMALL_TREE} defaultExpanded={['docs']} defaultSelected="docs/brief.md" />
      <ScrollArea aria-label="The files of the shop" bounded>
        <Tree
          aria-label="Files"
          nodes={LARGE_TREE}
          defaultExpanded={LARGE_OPEN}
          selected={selected}
          onSelect={(id) => setSelected(id)}
          search
        />
      </ScrollArea>
    </Grid>
  );
}

// ——— Sound and voice ———

const TRACKS: readonly TurntableTrack[] = [
  { id: 'harbour', title: 'Harbour Lights', artist: 'The Quiet Coast', duration: 214, artwork: 0 },
  { id: 'paper', title: 'Paper Boats', artist: 'Mira Vale', duration: 187, artwork: 1 },
  { id: 'night', title: 'Night Ferry', artist: 'The Quiet Coast', duration: 242, artwork: 2 },
];

// The waveform of a take of fourteen seconds: drawn from a fixed formula, so every capture is the same.
const PEAKS: readonly number[] = Array.from({ length: 64 }, (_, i) => 0.25 + 0.6 * Math.abs(Math.sin(i * 0.45) * Math.cos(i * 0.13)));

function Recorders() {
  return (
    <Grid min="md" gap="lg">
      <VoiceRecorder label="Voice note" />
      <VoiceRecorder
        label="Voice note to review"
        defaultMode="review"
        duration={14}
        peaks={PEAKS}
        transcript="The tiles of the second pallet are a different shade: I am sending the photos now."
      />
    </Grid>
  );
}

// ——— A path of steps ———

const ROLES = { owner: 'Owner', editor: 'Editor', viewer: 'Viewer' } as const;

function Steps() {
  const [current, setCurrent] = useState(0);
  const [name, setName] = useState('');
  const [finished, setFinished] = useState(false);
  const nameId = useId();
  const steps: readonly WizardStep[] = [
    {
      id: 'name',
      label: 'Workspace',
      title: 'Name your workspace',
      description: 'This name appears at the top of your projects.',
      canContinue: name.trim() !== '',
      blockedReason: 'Write a name to go on',
    },
    { id: 'people', label: 'People', title: 'Who works in it', description: 'You can invite more people later.' },
    { id: 'review', label: 'Review', title: 'Review your workspace', description: 'Check the details before you create it.' },
  ];
  return (
    <Column gap="md">
      <Wizard
        label="Workspace setup"
        steps={steps}
        current={current}
        onCurrentChange={setCurrent}
        finishLabel="Create workspace"
        onFinish={() => setFinished(true)}
      >
        {(step) => {
          if (step.id === 'name') {
            return (
              <FormField id={nameId} label="Workspace name" required help="Needed to go on. You can change it later.">
                <Input value={name} placeholder="e.g. Cedar Workshop" maxLength={48} onChange={(event) => setName(event.target.value)} />
              </FormField>
            );
          }
          if (step.id === 'people') {
            return (
              <DescriptionList
                aria-label="People"
                items={[
                  { name: 'Marta Rossi', value: ROLES.owner },
                  { name: 'Luca Bianchi', value: ROLES.editor },
                  { name: 'Ana Ruiz', value: ROLES.viewer },
                ]}
              />
            );
          }
          return (
            <DescriptionList
              aria-label="Workspace details"
              items={[
                { name: 'Workspace', value: name.trim() || '—' },
                { name: 'People', value: '3' },
              ]}
            />
          );
        }}
      </Wizard>
      {finished ? <Text variant="note" as="p">The workspace is created (in this demo nothing is saved).</Text> : null}
    </Column>
  );
}

export const BLOCKS: readonly GalleryBlock[] = [
  {
    title: 'Look choices',
    components: ['ThemeCatalogChoice', 'TonePresetChoice', 'DensityChoice', 'SoundChoice'],
    node: <LookChoices />,
  },
  {
    title: 'Palette and tone previews',
    components: ['ChoiceGroup', 'ChoicePreview', 'PaletteStrip', 'TonePreview'],
    node: <PalettePreviews />,
  },
  { title: 'Theme gallery', components: ['ThemeGallery'], node: <Themes /> },
  { title: 'Motion choice', components: ['MotionChoice'], node: <Motion /> },
  { title: 'Ease curve choice', components: ['EaseCurveChoice'], node: <EaseCurve /> },
  { title: 'Sound settings', components: ['SoundSettings'], node: <Sounds /> },
  { title: 'Prompt input', components: ['PromptInput'], node: <Prompts /> },
  { title: 'Schedule', components: ['Schedule'], node: <Schedules /> },
  {
    title: 'Schedule events',
    components: ['ScheduleEventItem', 'ScheduleSpanBar', 'ScheduleTimeBlock'],
    node: <ScheduleParts />,
  },
  { title: 'Swipe deck', components: ['SwipeDeck'], node: <Deck /> },
  { title: 'Swipe pager', components: ['SwipePager'], node: <Pager /> },
  {
    title: 'Trace waterfall',
    components: ['TraceWaterfall'],
    node: <TraceWaterfall root={TRACE} now={8400} title="Refund request" formatCost={(amount) => `$${amount.toFixed(3)}`} />,
  },
  { title: 'Transcript', components: ['Transcript'], node: <Transcripts /> },
  { title: 'Tree', components: ['Tree'], node: <Trees /> },
  {
    title: 'Turntable player',
    components: ['TurntablePlayer'],
    node: <TurntablePlayer tracks={TRACKS} label="Evening records" />,
  },
  { title: 'Voice recorder', components: ['VoiceRecorder'], node: <Recorders /> },
  { title: 'Wizard', components: ['Wizard'], node: <Steps /> },
];

/** Components of this part of the catalogue the gallery does not draw, each with the reason. */
export const NOT_DRAWN: Readonly<Record<string, string>> = {};
