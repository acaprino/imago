// UI Studio: executable showcase of the shell's live colour (`useLook`: the app's one colour and its colour of attention, the whole
// theme made again by Sigrid's engine as it is chosen), the person's choice of motion and sound (`useMotionChoice`, `useSoundChoice`),
// controls, layouts and the semantic interaction bridge (`useCommand`, `useInteractionEvents`, `useInteractionCue`, R12 Z undo).
// Zero classes, zero inline styles, zero stylesheets: every piece comes from `@acaprino/sigrid/*` and `@acaprino/imago`.
import { useRef, useState } from 'react';
import {
  COLORS,
  isThemePresetId,
  presetTone,
  THEME_PRESETS,
  themePresetById,
  themeSpec,
  tonePresetOf,
  useIconPack,
  useMedia,
  useInteractionCue,
  useInteractionEvents,
  type InteractionEvent,
} from '@acaprino/sigrid';
import {
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  Card,
  Cell,
  Checkbox,
  Cluster,
  Column,
  Count,
  Dot,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Grid,
  Heading,
  Icon,
  Input,
  Kbd,
  LevelMeter,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  Progress,
  ProgressRing,
  ProgressSegments,
  RadioGroup,
  RadioGroupItem,
  Section,
  Select,
  Separator,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Shortcut,
  Slider,
  Split,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Textarea,
  TextList,
  ToggleGroup,
  ToggleGroupItem,
  Tooltip,
} from '@acaprino/sigrid/primitives';
import {
  ChipStrip,
  ChipsInput,
  Combobox,
  ConfirmDialog,
  CopyButton,
  DateField,
  DescriptionList,
  Dialog,
  Disclosure,
  DurationField,
  FocusCard,
  FormField,
  InputGroup,
  InputGroupText,
  ItemList,
  ItemRow,
  Metric,
  Note,
  SettingRow,
  Sparkline,
  Steps,
  Swatches,
  type DurationParts,
  type StepItem,
} from '@acaprino/sigrid/components';
import { ContentSplit, Panel, SplitPane } from '@acaprino/sigrid/layout';
import {
  ColorMatch,
  MotionChoice,
  SoundSettings,
  ThemeGallery,
  useCommand,
} from '@acaprino/sigrid/assemblies';
import { DataTable, DataTableColumnsMenu, type DataColumn } from '@acaprino/sigrid/table';
import { useGlass, useLook, useMotionChoice, useNotify, useSoundChoice } from '@acaprino/imago';

const SUITE_APPS: readonly { id: string; label: string; color: string }[] = [
  // design-check-ignore-next-line color-value: Daodan suite accent preset
  { id: 'daodan', label: 'Daodan', color: '#006398' },
  // design-check-ignore-next-line color-value: Xiox suite accent preset
  { id: 'xiox', label: 'Xiox', color: '#844c00' },
  // design-check-ignore-next-line color-value: Muro suite accent preset
  { id: 'muro', label: 'Muro', color: '#00714f' },
  // design-check-ignore-next-line color-value: Shinatama suite accent preset
  { id: 'shinatama', label: 'Shinatama', color: '#90355e' },
  // design-check-ignore-next-line color-value: Mukade suite accent preset
  { id: 'mukade', label: 'Mukade', color: '#674698' },
];

const THEMES = THEME_PRESETS.map((preset) => themeSpec(preset));

const COLOR_MATCH_TEXT = {
  color: 'Theme color',
  spot: 'Spot color',
  auto: 'Automatic',
  own: 'Pick any color',
  none: 'None',
  sample: {
    action: 'Save',
    chosen: 'Inbox',
    row: 'Archive',
    due: 'Due today',
    running: 'Active',
  },
};

const TEAM = [
  { name: 'Ada Lovelace' },
  { name: 'Grace Hopper' },
  { name: 'Alan Turing' },
  { name: 'Margaret Hamilton' },
];

const SPARK_VALUES = [14, 18, 16, 22, 27, 25, 31, 36];

const STUDIO_STEPS: readonly StepItem[] = [
  { label: 'Define app', description: 'Accent hue and storage keys', status: 'done' },
  { label: 'Compose screens', description: 'Sigrid primitives and layouts only', status: 'running' },
  { label: 'Verify checks', description: 'imago-check and sigrid-audit', status: 'todo' },
];

type StudioTab = 'look' | 'controls' | 'layouts' | 'events';

function LookTab() {
  const look = useLook();
  const [glass] = useGlass();
  const icons = useIconPack();
  const [motion, changeMotion] = useMotionChoice();
  const [sound, changeSound] = useSoundChoice();
  const preset = look.preset && themePresetById(look.preset);
  return (
    <Column gap="xl" width="page">
      <Section title="Window theme" level={3} end={
        <Button size="sm" variant="outline" disabled={look.own} disabledReason="The app's defaults are already in use" onAction={look.reset}>
          <Icon name="undo" />Reset look
        </Button>
      }>
        <Text variant="soft">Try a preset across the whole window. The Imago frame and your motion and sound settings stay in place.</Text>
        <ThemeGallery
          themes={THEMES}
          scheme={look.scheme}
          label="Window theme"
          material={glass ? 'glass' : 'solid'}
          selected={look.preset ?? null}
          onTheme={({ id }) => {
            if (isThemePresetId(id)) look.set({ preset: id, accent: themePresetById(id).color, tone: null, harmony: null, spot: null });
          }}
          custom={{ label: 'Imago', onChoose: look.reset }}
        />
        <Text variant="soft">{preset?.label ?? 'Imago'} · {icons.label} icons · {look.soundPack} sounds</Text>
      </Section>

      <Section title="Colours" level={3}>
        <ColorMatch
          colors={preset?.palettes ?? SUITE_APPS}
          color={look.accent}
          harmony={look.theme.harmony}
          tone={presetTone(look.tone)}
          spot={look.theme.spot === 'none' ? null : look.theme.spot}
          scheme={look.scheme}
          onColor={(accent) => look.set({ accent })}
          onHarmony={(harmony) => look.set({ harmony })}
          onTone={(tone) => look.set({ tone: tonePresetOf(tone) })}
          onSpot={(spot) => look.set({ spot: spot === undefined ? null : spot ?? 'none' })}
          text={COLOR_MATCH_TEXT}
        />
      </Section>

      <Separator />

      <Section title="Motion" level={3} icon={<Icon name="play" />}>
        <MotionChoice value={motion} onChange={changeMotion} />
      </Section>

      <Section title="Sound" level={3} icon={<Icon name="notifications" />}>
        <SoundSettings pack={look.soundPack} value={sound} onChange={changeSound} />
      </Section>
    </Column>
  );
}

function ControlsTab() {
  const notify = useNotify();
  const [endpoint, setEndpoint] = useState('api.suite.local/v1');
  const [checked, setChecked] = useState(true);
  const [enabled, setEnabled] = useState(true);
  const [volume, setVolume] = useState(60);
  const [role, setRole] = useState('reviewer');
  const [viewMode, setViewMode] = useState('comfortable');
  const [selected, setSelected] = useState('sigrid');
  const [combo, setCombo] = useState<string | null>('ts');
  const [tags, setTags] = useState<string[]>(['adhd-first', 'zero-css']);
  const [date, setDate] = useState<string | null>('2026-11-30');
  const [duration, setDuration] = useState<DurationParts | null>({ hours: 0, minutes: 30 });
  const [dotColor, setDotColor] = useState<string>(COLORS[0]!);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <Column gap="xl" width="page">
      <Section title="Buttons, menus and overlays" level={3} icon={<Icon name="sliders" />}>
        <Cluster>
          <Button onAction={() => notify('Primary action ran.')}>Primary action</Button>
          <Button variant="secondary" onAction={() => notify('Secondary action ran.')}>Secondary</Button>
          <Button
            variant="outline"
            loadingText="Saving…"
            confirmText="Saved"
            onAction={() => new Promise<void>((resolve) => setTimeout(resolve, 700))}
          >
            Save draft
          </Button>
          <Button variant="ghost" onAction={() => notify('Ghost action ran.')}>Ghost</Button>
          <CopyButton value="npx imago-check && npx sigrid-audit" showLabel />
          <Tooltip label="Quick hint" shortcut="Ctrl K">
            <Button variant="outline" size="icon" aria-label="Show hint">
              <Icon name="info" />
            </Button>
          </Tooltip>
        </Cluster>

        <Cluster>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                Actions menu
                <Icon name="chevronDown" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onSelect={() => notify('Duplicated item.')}>Duplicate</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => notify('Exported JSON.')}>Export JSON</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={() => setConfirmOpen(true)}>Delete permanently…</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline">Open popover</Button>
            </PopoverTrigger>
            <PopoverContent>
              <PopoverHeader>
                <PopoverTitle>Keyboard-first popover</PopoverTitle>
                <PopoverDescription>Dismisses on Escape and restores focus to its trigger.</PopoverDescription>
              </PopoverHeader>
            </PopoverContent>
          </Popover>

          <Button variant="outline" onAction={() => setDialogOpen(true)}>Open dialog</Button>
          <Button variant="outline" onAction={() => setConfirmOpen(true)}>Destructive confirm</Button>

          <Sheet open={sheetOpen} onOpenChange={(open) => setSheetOpen(open)}>
            <SheetTrigger asChild>
              <Button variant="outline">Open sheet</Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Side sheet</SheetTitle>
                <SheetDescription>Overlays the end edge while keeping page state intact.</SheetDescription>
              </SheetHeader>
              <Column pad="md" gap="md">
                <Text>Press Escape or click outside to close.</Text>
              </Column>
              <SheetFooter>
                <Button variant="outline" onAction={() => setSheetOpen(false)}>Close</Button>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </Cluster>
      </Section>

      <Separator />

      <Section title="Inputs, pickers and toggles" level={3} icon={<Icon name="rename" />}>
        <Grid min="md" gap="lg">
          <FormField label="Command endpoint" help="Uses InputGroup with prefix and trailing icon button.">
            <InputGroup
              value={endpoint} onChange={(event) => setEndpoint(event.target.value)}
              start={<InputGroupText>https://</InputGroupText>}
              end={<CopyButton label="Copy endpoint" value={`https://${endpoint}`} />}
            />
          </FormField>

          <FormField label="Toolkit select">
            <Select
              value={selected}
              onValueChange={setSelected}
              options={[
                { value: 'sigrid', label: 'Sigrid UI' },
                { value: 'imago', label: 'Imago Shell' },
                { value: 'tauri', label: 'Tauri Bridge' },
              ]}
            />
          </FormField>

          <FormField label="Searchable combobox">
            <Combobox
              aria-label="Language"
              value={combo}
              onValueChange={setCombo}
              options={[
                { value: 'ts', label: 'TypeScript', detail: 'React 19 UI' },
                { value: 'rs', label: 'Rust', detail: 'imago-shell crate' },
                { value: 'css', label: 'CSS tokens', detail: 'Theme engine' },
              ]}
            />
          </FormField>

          <FormField label="Labels (ChipsInput)">
            <ChipsInput
              id="studio-chips"
              value={tags}
              onChange={setTags}
              suggestions={['adhd-first', 'zero-css', 'sigrid', 'imago', 'undo']}
              placeholder="Add tag…"
              dot
            />
          </FormField>

          <FormField label="Date">
            <DateField value={date} onChange={setDate} />
          </FormField>

          <FormField label="Focus duration">
            <DurationField value={duration} onChange={setDuration} />
          </FormField>
        </Grid>

        <FormField label="Notes">
          <Textarea defaultValue="Calm neutral surfaces, one guiding accent, zero hand-written CSS." />
        </FormField>

        <Grid min="md" gap="lg">
          <Column gap="md">
            <Checkbox checked={checked} onCheckedChange={(next) => setChecked(next === true)} label="Enable gesture-only motion" />
            <SettingRow
              label="Auto-sync notices"
              description="Keep quiet notices in the drawer"
              control={<Switch aria-label="Auto-sync notices" checked={enabled} onCheckedChange={setEnabled} />}
            />
            <FormField label={`Intensity (${volume}%)`}>
              <Slider aria-label="Intensity" min={0} max={100} step={5} value={volume} onValueChange={setVolume} />
            </FormField>
          </Column>

          <Column gap="md">
            <FormField label="Role (RadioGroup)">
              <RadioGroup value={role} onValueChange={setRole}>
                <RadioGroupItem value="author">Author</RadioGroupItem>
                <RadioGroupItem value="reviewer">Reviewer</RadioGroupItem>
                <RadioGroupItem value="agent">Coding agent</RadioGroupItem>
              </RadioGroup>
            </FormField>

            <FormField label="Row density toggle">
              <ToggleGroup aria-label="Row preview" value={viewMode} onValueChange={setViewMode}>
                <ToggleGroupItem value="tight">Compact</ToggleGroupItem>
                <ToggleGroupItem value="comfortable">Normal</ToggleGroupItem>
                <ToggleGroupItem value="spacious">Wide</ToggleGroupItem>
              </ToggleGroup>
            </FormField>

            <FormField label="Data dot color (R10)">
              <Cluster>
                <Dot color={dotColor} />
                <Swatches value={dotColor} onChange={setDotColor} label="Data dot color" />
              </Cluster>
            </FormField>
          </Column>
        </Grid>
      </Section>

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Sigrid dialog"
        description="Modal overlay with trapped focus and Escape dismissal."
        footer={<Button variant="outline" onAction={() => setDialogOpen(false)}>Close</Button>}
      >
        <Text>Use dialogs for focused choices and ConfirmDialog for irreversible deletion.</Text>
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete cached archive?"
        description="This permanently removes the local archive and cannot be undone."
        confirmLabel="Delete archive"
        destructive
        onConfirm={() => {
          setConfirmOpen(false);
          notify('Archive deleted.');
        }}
      />
    </Column>
  );
}

const LAYERS = [
  { layer: 'Design system', package: '@acaprino/sigrid', role: 'Components, themes and interactions' },
  { layer: 'Base shell', package: '@acaprino/imago', role: 'Window, frame, notices and undo' },
  { layer: 'Application', package: 'App', role: 'Screens, data and commands' },
];
const COLUMNS: DataColumn<typeof LAYERS[number]>[] = [
  { id: 'layer', header: 'Layer', cell: (row) => row.layer, sortValue: (row) => row.layer, hideable: false },
  { id: 'package', header: 'Package', cell: (row) => row.package, sortValue: (row) => row.package },
  { id: 'role', header: 'Responsibility', cell: (row) => row.role },
];

function LayoutsTab() {
  const look = useLook();
  const [hidden, setHidden] = useState<string[]>([]);
  const notify = useNotify();
  const [step, setStep] = useState(1);
  const [pane, setPane] = useState<'start' | 'end'>('start');
  const [chips, setChips] = useState<string[]>(['shell']);

  const toggleChip = (value: string) => {
    setChips((now) => (now.includes(value) ? now.filter((item) => item !== value) : [...now, value]));
  };

  return (
    <Column gap="xl" width="page">
      <Section title="Responsive Grid, Metrics and Sparkline" level={3} icon={<Icon name="layout" />}>
        <Grid min="sm" gap="md">
          <Metric
            label="Checks passed"
            value="100%"
            delta={{ value: '+14 tests', direction: 'up', tone: 'success' }}
            sparkline={SPARK_VALUES}
            caption="Sigrid + Imago CI"
          />
          <Metric
            label="Motion budget"
            value="180 ms"
            delta={{ value: 'Fluent 2', direction: 'flat' }}
            caption="Gesture-only, < 250 ms"
          />
          <Cell span={2}>
            <Card
              title="Build progress" level={4} description="Show weekly activity"
              end={<AvatarGroup items={TEAM} max={3} label="Suite contributors" />}
              expandable={<Sparkline values={SPARK_VALUES} label="Weekly activity" area highlightLast />}
            >
              <Cluster gap="lg">
                <ProgressRing value={78} aria-label="Build progress" showValue />
                <Column fill gap="sm">
                  <Progress value={78} aria-label="Suite coverage" showValue />
                  <ProgressSegments value={4} max={5} aria-label="Active apps" />
                  <LevelMeter levels={[0.3, 0.7, 0.5, 0.9, 0.4, 0.6]} label="Activity meter" />
                </Column>
              </Cluster>
            </Card>
          </Cell>
        </Grid>
      </Section>

      <Separator />

      <Section title="SplitPane and ContentSplit" level={3} icon={<Icon name="split" />}>
        <Column pad="xs" gap="md">
          <SplitPane
            startLabel="Modules"
            endLabel="Module details"
            label="Resize module split"
            defaultSize={200}
            minStart={140}
            minEnd={160}
            show={pane}
            start={
              <Column pad="md" gap="sm">
                <Text variant="strong">Start pane</Text>
                <Text variant="soft">Drag the hairline divider or use arrow keys to resize.</Text>
                <Button variant="outline" size="sm" onAction={() => setPane('end')}>Show end</Button>
              </Column>
            }
          >
            <Column pad="md" gap="sm">
              <Text variant="strong">End pane</Text>
              <Text variant="soft">On narrow viewports SplitPane automatically collapses to one pane at a time.</Text>
              <Button variant="outline" size="sm" onAction={() => setPane('start')}>Show start</Button>
            </Column>
          </SplitPane>
        </Column>

        <ContentSplit
          asideLabel="Architecture summary"
          width="sm"
          aside={
            <Column pad="md" gap="sm">
              <Heading level={4} size="card">3 layers</Heading>
              <TextList items={['Sigrid: parts + engine + bridge', 'Imago: window + frame + undo', 'App: screens + useCommand']} />
            </Column>
          }
        >
          <FocusCard
            eyebrow="Recommended flow"
            title="Start from AppWindow, add only Sigrid parts"
            subtitle="Never write a class or stylesheet; let imago-check and sigrid-audit verify every screen."
            badge="ADHD-first"
            actions={[
              { id: 'copy', label: 'Run check', icon: <Icon name="check" />, primary: true, onClick: () => notify('Run: npx imago-check && npx sigrid-audit') },
            ]}
          />
        </ContentSplit>
      </Section>

      <Separator />

      <Section title="Steps, Notes, Disclosure and Table" level={3} icon={<Icon name="structure" />}>
        <Steps aria-label="Adoption steps" steps={STUDIO_STEPS} current={step} onStepSelect={setStep} />

        <Grid min="sm" gap="md">
          <Note tone="info" title="Info note">Neutral guidance with clear icon anchor.</Note>
          <Note tone="success" title="Success note">Completed check or saved change.</Note>
          <Note tone="warning" title="Warning note">Attention needed without blocking work.</Note>
          <Note tone="error" title="Error note">Persistent failure until resolved.</Note>
        </Grid>

        <Cluster>
          <Avatar name="Sigrid UI" />
          <Badge tone="success">Ready</Badge>
          <Badge tone="info">Synced</Badge>
          <Badge tone="warning">Pending</Badge>
          <Badge tone="danger">Error</Badge>
          <Shortcut keys={['Ctrl', 'K']} />
          <Kbd>Z</Kbd>
        </Cluster>

        <ChipStrip
          aria-label="Layer filters"
          items={[
            { value: 'primitives', label: 'Primitives', pressed: chips.includes('primitives') },
            { value: 'components', label: 'Layouts', pressed: chips.includes('components') },
            { value: 'shell', label: 'Shell', pressed: chips.includes('shell') },
          ]}
          onToggle={toggleChip}
        />

        <Disclosure label="Advanced details (R13)" summary="Hidden until opened">
          <DescriptionList
            items={[
              { name: 'Theme', value: look.preset ? themePresetById(look.preset).label : 'Imago' },
              { name: 'Colour harmony', value: look.theme.harmony },
              { name: 'Shortcuts', value: 'Ctrl+K palette · F6 regions · Z undo' },
            ]}
          />
        </Disclosure>

        <Split>
          <Heading level={4} size="card">Suite layers</Heading>
          <DataTableColumnsMenu columns={COLUMNS} hidden={hidden} onHiddenChange={setHidden}>
            <Button size="sm" variant="outline">Columns</Button>
          </DataTableColumnsMenu>
        </Split>
        <DataTable aria-label="Suite layers" rows={LAYERS} columns={COLUMNS} rowId={(row) => row.layer} hiddenColumns={hidden} />
      </Section>
    </Column>
  );
}

let streamSeq = 0

function EventsTab() {
  const [samples, setSamples] = useState<readonly string[]>(['Release checklist', 'Design tokens audit', 'Window recovery test']);
  const [cueHits, setCueHits] = useState(0);
  const [stream, setStream] = useState<readonly { id: number; event: InteractionEvent }[]>([]);
  const [tagValue, setTagValue] = useState('');
  const [tagError, setTagError] = useState<string | undefined>(undefined);
  // An undo that fails once: the shell says so in the place of its notice, with a button that tries it again. The undo that
  // was offered reads the choice as it is when it runs, so the second try goes through.
  const [undoFails, setUndoFails] = useState(false);
  const failsNow = useRef(false);
  failsNow.current = undoFails;

  useInteractionCue('studio-archive', () => {
    setCueHits((n) => n + 1);
  });

  useInteractionEvents((event) => {
    setStream((now) => [{ id: ++streamSeq, event }, ...now].slice(0, 12));
  });

  const nextSample = samples[0];

  useCommand({
    id: 'studio.archive',
    label: 'Archive next studio sample',
    group: 'Studio',
    keys: 'Shift+A',
    cue: 'studio-archive',
    when: nextSample !== undefined,
    undo: nextSample
      ? {
          label: `Archived «${nextSample}»`,
          run: () => {
            if (failsNow.current) {
              failsNow.current = false;
              setUndoFails(false);
              throw new Error('Simulated undo failure');
            }
            setSamples((now) => (now.includes(nextSample) ? now : [nextSample, ...now]));
          },
        }
      : undefined,
    run: () => {
      if (!nextSample) return;
      setSamples((now) => now.slice(1));
    },
  });

  useCommand({
    id: 'studio.sync',
    label: 'Run async studio sync',
    group: 'Studio',
    cue: 'studio-archive',
    run: () => new Promise<void>((resolve) => setTimeout(resolve, 350)),
  });

  useCommand({
    id: 'studio.fail',
    label: 'Simulate command rejection',
    group: 'Studio',
    run: () => {
      throw new Error('Simulated command rejection');
    },
  });

  const tag = tagValue.trim();
  const error = !tag ? 'Enter a tag before validating.' : samples.includes(tag) ? 'That tag is already in the list.' : undefined;
  const addTag = () => {
    setTagError(undefined);
    setSamples((now) => [tag, ...now]);
    setTagValue('');
  };

  return (
    <Column gap="xl" width="page">
      <Note tone="info" title="Semantic interaction bridge (Ponte & Shell)">
        Buttons bind declaratively via command, onAction and hold: Archive (Shift+A) and Hold to clear emit undoable commits
        that open a shell notice automatically (press Z outside text fields to undo, R12).
      </Note>

      <Split>
        <Cluster>
          <Button command="studio.archive" confirmText="Archived">
            <Icon name="archive" />
            Archive sample
          </Button>
          <Button variant="outline" command="studio.sync" loadingText="Syncing…" confirmText="Synced">
            <Icon name="refresh" />
            Async sync
          </Button>
          <Button variant="outline" command="studio.fail">
            <Icon name="error" />
            Simulate reject
          </Button>
          <Button
            variant="destructive"
            hold={500}
            disabled={samples.length === 0}
            onAction={() => setSamples([])}
            undo={{
              label: `Cleared ${samples.length} samples`,
              run: () => setSamples((now) => [...samples.filter((item) => !now.includes(item)), ...now]),
            }}
            confirmText="Cleared"
          >
            <Icon name="delete" />
            Hold to clear
          </Button>
        </Cluster>
        <Cluster>
          <Text variant="soft">Cue hits:</Text>
          <Count value={cueHits} cue="studio-archive" interpolate showZero label="cue hits" />
        </Cluster>
      </Split>

      <Checkbox checked={undoFails} onCheckedChange={(next) => setUndoFails(next === true)} label="Fail the next undo of an archived sample once" />

      <Section title="Pending samples" level={3} end={<Count value={samples.length} showZero label={(n) => n === 1 ? 'sample' : 'samples'} />}>
        {samples.length === 0 ? (
          <Note tone="success" title="All samples archived">Press Z or click Undo in the notice to restore them in reverse order.</Note>
        ) : (
          <ItemList aria-label="Studio samples">
            {samples.map((title) => (
              <ItemRow key={title} title={title} meta="Shift+A to archive · Z to undo" />
            ))}
          </ItemList>
        )}
      </Section>

      <Section title="Field error recoil (FormField)" level={3}>
        <Column pad="md" gap="md">
          <FormField
            label="Sample tag"
            error={tagError}
            help="Leave empty and press Validate to trigger FormField recoil and a reject bridge event."
          >
            <Input
              value={tagValue}
              onChange={(event) => {
                setTagValue(event.target.value);
                if (tagError) setTagError(undefined);
              }}
              placeholder="e.g. release-check"
            />
          </FormField>
          <Cluster>
            {/* FormField emits a rejection. Only a valid tag runs the action and commits. */}
            <Button variant="outline" size="sm" {...(error ? { onClick: () => setTagError(error) } : { onAction: addTag })}>
              <Icon name="check" />
              Validate tag
            </Button>
          </Cluster>
        </Column>
      </Section>

      <Section
        title="Live interaction stream"
        level={3}
        end={<Button variant="ghost" size="xs" disabled={stream.length === 0} onClick={() => setStream([])}>Clear stream</Button>}
      >
        {stream.length === 0 ? (
          <Text variant="soft">Run a command or press a shortcut to watch semantic events flow through useInteractionEvents.</Text>
        ) : (
          <ItemList aria-label="Interaction events">
            {stream.map(({ id, event }) => (
              <ItemRow
                key={id}
                title={`${event.kind} · ${event.commandId ?? event.cue ?? event.label ?? 'event'}`}
                description={`source: ${event.source} · tone: ${event.tone}${event.cue ? ` · cue: ${event.cue}` : ''}`}
                end={<Badge tone={event.kind === 'reject' ? 'danger' : event.kind === 'undo' ? 'warning' : event.kind === 'commit' ? 'success' : 'info'}>{event.kind}</Badge>}
              />
            ))}
          </ItemList>
        )}
      </Section>
    </Column>
  );
}

export function Studio() {
  const compact = useMedia('(width < 450px)');
  const [tab, setTab] = useState<StudioTab>('look');
  return (
    <Panel title="UI Studio" subtitle={compact ? tab : 'Themes, controls, layouts and interaction events'}>
      <Column pad="md" gap="md">
        <Tabs value={tab} onValueChange={(next) => setTab(next as StudioTab)}>
          <TabsList aria-label="Studio sections" scroll>
            <TabsTrigger value="look" aria-label="Look" title="Look">{compact ? <Icon name="colors" /> : 'Look'}</TabsTrigger>
            <TabsTrigger value="controls" aria-label="Controls" title="Controls">{compact ? <Icon name="sliders" /> : 'Controls'}</TabsTrigger>
            <TabsTrigger value="layouts" aria-label="Layouts" title="Layouts">{compact ? <Icon name="layout" /> : 'Layouts'}</TabsTrigger>
            <TabsTrigger value="events" aria-label="Events" title="Events">{compact ? <Icon name="activity" /> : 'Events'}</TabsTrigger>
          </TabsList>
          <TabsContent value="look">
            <LookTab />
          </TabsContent>
          <TabsContent value="controls">
            <ControlsTab />
          </TabsContent>
          <TabsContent value="layouts">
            <LayoutsTab />
          </TabsContent>
          <TabsContent value="events">
            <EventsTab />
          </TabsContent>
        </Tabs>
      </Column>
    </Panel>
  );
}
