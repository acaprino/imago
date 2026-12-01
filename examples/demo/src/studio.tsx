// UI Studio: executable showcase of Sigrid's look engine (live color picker, palette combos, tones, density, color match),
// controls, layouts and the semantic interaction bridge (`useCommand`, `useInteractionEvents`, `useInteractionCue`, R12 Z undo).
// Zero classes, zero inline styles, zero stylesheets: every piece comes from `@acaprino/sigrid/*` and `@acaprino/imago`.
import { useEffect, useRef, useState } from 'react';
import {
  COLORS,
  DENSITIES,
  useInteractionCue,
  useInteractionEvents,
  type DensityId,
  type InteractionEvent,
  type PalettePick,
  type SpotKind,
  type ThemeDef,
  type ThemeScheme,
  type ThemeTone,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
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
  InputGroupButton,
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
  BaseColorChoice,
  ColorMatch,
  DensityChoice,
  PaletteComboChoice,
  SoundChoice,
  TonePresetChoice,
  useCommand,
} from '@acaprino/sigrid/assemblies';
import { useNotify } from '@acaprino/imago';

export type StudioLookState = {
  customized: boolean;
  accent: string;
  palette: PalettePick | null;
  tone: ThemeTone | null;
  density: DensityId;
};

export type StudioProps = {
  theme: ThemeDef;
  look: StudioLookState;
  sound: boolean;
  onAccent: (accent: string) => void;
  onPalette: (palette: PalettePick | null) => void;
  onTone: (tone: ThemeTone | null) => void;
  onDensity: (density: DensityId) => void;
  onSound: (sound: boolean) => void;
  onResetLook: () => void;
};

const SUITE_APPS: readonly { id: string; label: string; color: string }[] = [
  // design-check-ignore-next-line color-value: Daodan suite accent preset
  { id: 'daodan', label: 'Daodan', color: '#006398' },
  // design-check-ignore-next-line color-value: Xiox suite accent preset
  { id: 'xiox', label: 'Xiox', color: '#844C00' },
  // design-check-ignore-next-line color-value: Muro suite accent preset
  { id: 'muro', label: 'Muro', color: '#00714F' },
  // design-check-ignore-next-line color-value: Shinatama suite accent preset
  { id: 'shinatama', label: 'Shinatama', color: '#90355E' },
  // design-check-ignore-next-line color-value: Mukade suite accent preset
  { id: 'mukade', label: 'Mukade', color: '#674698' },
];

const COMBO_TEXT = {
  label: 'Palette distribution',
  hint: 'How the chosen color is shared across ground, sidebar and accents.',
  combos: {
    clean: { name: 'Clean', note: 'Neutral surfaces, color only on focus and selection.' },
    bold: { name: 'Bold', note: 'Stronger accent presence across active marks.' },
    soft: { name: 'Soft', note: 'Gentle tinted surfaces with calm contrast.' },
  },
};

const TONE_TEXT = {
  label: 'Tone intensity',
  hint: 'Moves accents and selection without touching neutral surfaces (R11).',
  presets: {
    calm: { name: 'Calm', note: 'Lower saturation for long focus sessions.' },
    balanced: { name: 'Balanced', note: 'Suite default balance of contrast and calm.' },
    vivid: { name: 'Vivid', note: 'Clearer guidance on primary marks and states.' },
  },
};

const DENSITY_TEXT = {
  label: 'Density',
  hint: 'Control heights, padding and list rows; touch targets stay at least 44px.',
  densities: {
    compact: { name: 'Compact', note: '32px controls, 32px rows (suite default).' },
    normal: { name: 'Normal', note: '36px controls, 40px rows.' },
    large: { name: 'Large', note: '40px controls, 48px rows.' },
  },
};

const SOUND_TEXT = {
  label: 'Interaction sounds',
  hint: 'Opt-in procedural Web Audio cues for commits, detents, undo and errors (silent under reduced motion).',
};

const COLOR_MATCH_TEXT = {
  color: 'Theme color',
  spot: 'Spot color',
  own: 'Pick any color',
  none: 'None',
  kinds: {
    quiet: 'Quiet',
    balanced: 'Balanced',
    loud: 'Loud',
  },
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
  { label: 'Verify checks', description: 'imago-check and sigrid-check', status: 'todo' },
];

type StudioTab = 'look' | 'controls' | 'layouts' | 'events';

function useDocumentScheme(): ThemeScheme {
  const [scheme, setScheme] = useState<ThemeScheme>(() => (document.documentElement.dataset.scheme === 'light' ? 'light' : 'dark'));
  useEffect(() => {
    const read = () => setScheme(document.documentElement.dataset.scheme === 'light' ? 'light' : 'dark');
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-scheme'] });
    return () => observer.disconnect();
  }, []);
  return scheme;
}

function LookTab({ theme, look, sound, onAccent, onPalette, onTone, onDensity, onSound, onResetLook }: StudioProps) {
  const scheme = useDocumentScheme();
  const [matchColor, setMatchColor] = useState(look.accent);
  const [spot, setSpot] = useState<SpotKind | string | null>('balanced');

  return (
    <Column gap="xl" width="page">
      <Split>
        <Column gap="xs">
          <Heading level={3} size="section">Suite accent presets</Heading>
          <Text variant="soft">Pick a suite app hue or choose any color below with the color picker.</Text>
        </Column>
        <Button variant="outline" disabled={!look.customized} onClick={onResetLook}>
          <Icon name="undo" />
          Reset to Imago look
        </Button>
      </Split>

      <Cluster>
        {SUITE_APPS.map((preset) => (
          <Button
            key={preset.id}
            variant="outline"
            aria-pressed={!look.palette && look.accent.toLowerCase() === preset.color.toLowerCase()}
            onClick={() => {
              onAccent(preset.color);
              setMatchColor(preset.color);
            }}
          >
            <Dot color={preset.color} />
            {preset.label}
          </Button>
        ))}
      </Cluster>

      <BaseColorChoice
        palette={look.palette}
        seed={look.accent}
        onPalette={onPalette}
        text={{
          label: 'Live color picker',
          hint: 'Select a Sigrid swatch or open the system color picker to recompute every token live.',
          theme: "App's own accent",
          picker: 'Custom color',
        }}
      />

      <PaletteComboChoice
        theme={theme}
        scheme={scheme}
        tone={look.tone}
        palette={look.palette}
        seed={look.accent}
        onPalette={onPalette}
        text={COMBO_TEXT}
      />

      <TonePresetChoice
        theme={theme}
        scheme={scheme}
        palette={look.palette}
        tone={look.tone}
        onTone={onTone}
        text={TONE_TEXT}
      />

      <DensityChoice
        densities={DENSITIES}
        chosen={look.density}
        onDensity={(picked) => onDensity(picked.id as DensityId)}
        text={DENSITY_TEXT}
      />

      <SoundChoice enabled={sound} onEnabled={onSound} text={SOUND_TEXT} />

      <Separator />

      <Section title="Two-color harmony preview" level={3} icon={<Icon name="colors" />}>
        <ColorMatch
          colors={SUITE_APPS.map((preset) => ({ color: preset.color, label: preset.label }))}
          color={matchColor}
          spot={spot}
          scheme={scheme}
          onColor={(next) => {
            setMatchColor(next);
            onAccent(next);
          }}
          onSpot={setSpot}
          text={COLOR_MATCH_TEXT}
        />
      </Section>
    </Column>
  );
}

function ControlsTab() {
  const notify = useNotify();
  const [busy, setBusy] = useState(false);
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
  const busyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (busyTimer.current !== null) clearTimeout(busyTimer.current); }, []);

  return (
    <Column gap="xl" width="page">
      <Section title="Buttons, menus and overlays" level={3} icon={<Icon name="sliders" />}>
        <Cluster>
          <Button onClick={() => notify('Primary action ran.')}>Primary action</Button>
          <Button variant="secondary" onClick={() => notify('Secondary action ran.')}>Secondary</Button>
          <Button
            variant="outline"
            loading={busy}
            loadingText="Saving…"
            onClick={() => {
              if (busyTimer.current !== null) clearTimeout(busyTimer.current);
              setBusy(true);
              busyTimer.current = setTimeout(() => {
                busyTimer.current = null;
                setBusy(false);
              }, 700);
            }}
          >
            Async busy
          </Button>
          <Button variant="ghost" onClick={() => notify('Ghost action ran.')}>Ghost</Button>
          <CopyButton value="npx imago-check && npx sigrid-check" showLabel />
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

          <Button variant="outline" onClick={() => setDialogOpen(true)}>Open dialog</Button>
          <Button variant="outline" onClick={() => setConfirmOpen(true)}>Destructive confirm</Button>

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
                <Button variant="outline" onClick={() => setSheetOpen(false)}>Close</Button>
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
              defaultValue="api.suite.local/v1"
              start={<InputGroupText>https://</InputGroupText>}
              end={<InputGroupButton label="Copy endpoint" icon={<Icon name="copy" />} onClick={() => notify('Copied endpoint.')} />}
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
        footer={<Button variant="outline" onClick={() => setDialogOpen(false)}>Close</Button>}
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

function LayoutsTab() {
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
            <Card variant="raised" pad="md" gap="md">
              <Split>
                <Heading level={4} size="card">Live telemetry</Heading>
                <AvatarGroup items={TEAM} max={3} label="Suite contributors" />
              </Split>
              <Cluster gap="lg">
                <ProgressRing value={78} aria-label="Build progress" showValue />
                <Column fill gap="sm">
                  <Progress value={78} aria-label="Suite coverage" showValue />
                  <ProgressSegments value={4} max={5} aria-label="Active apps" />
                  <LevelMeter levels={[0.3, 0.7, 0.5, 0.9, 0.4, 0.6]} label="Activity meter" />
                </Column>
              </Cluster>
              <Sparkline values={SPARK_VALUES} label="Weekly activity" area highlightLast />
            </Card>
          </Cell>
        </Grid>
      </Section>

      <Separator />

      <Section title="SplitPane and ContentSplit" level={3} icon={<Icon name="split" />}>
        <Card variant="quiet" pad="xs">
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
                <Button variant="outline" size="sm" onClick={() => setPane('end')}>Show end</Button>
              </Column>
            }
          >
            <Column pad="md" gap="sm">
              <Text variant="strong">End pane</Text>
              <Text variant="soft">On narrow viewports SplitPane automatically collapses to one pane at a time.</Text>
              <Button variant="outline" size="sm" onClick={() => setPane('start')}>Show start</Button>
            </Column>
          </SplitPane>
        </Card>

        <ContentSplit
          asideLabel="Architecture summary"
          width="sm"
          aside={
            <Card variant="quiet" pad="md" gap="sm">
              <Heading level={4} size="card">3 layers</Heading>
              <TextList items={['Sigrid: parts + engine + bridge', 'Imago: window + frame + undo', 'App: screens + useCommand']} />
            </Card>
          }
        >
          <FocusCard
            eyebrow="Recommended flow"
            title="Start from AppWindow, add only Sigrid parts"
            subtitle="Never write a class or stylesheet; let imago-check and sigrid-check verify every screen."
            badge="ADHD-first"
            actions={[
              { id: 'copy', label: 'Run check', icon: <Icon name="check" />, primary: true, onClick: () => notify('Run: npx imago-check && npx sigrid-check') },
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
              { name: 'Font', value: 'System UI (Segoe UI on Windows)' },
              { name: 'Grid', value: '4px spacing scale, compact 32px controls' },
              { name: 'Shortcuts', value: 'Ctrl+K palette · F6 regions · Z undo' },
            ]}
          />
        </Disclosure>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Layer</TableHead>
              <TableHead>Package</TableHead>
              <TableHead>Responsibility</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>Design system</TableCell>
              <TableCell>@acaprino/sigrid</TableCell>
              <TableCell>Components, theme engine, interaction bridge</TableCell>
            </TableRow>
            <TableRow current>
              <TableCell>Base shell</TableCell>
              <TableCell>@acaprino/imago</TableCell>
              <TableCell>Window, frame, notices, R12 Z undo</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Application</TableCell>
              <TableCell>App</TableCell>
              <TableCell>Screens, domain state, useCommand</TableCell>
            </TableRow>
          </TableBody>
        </Table>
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
          run: () => setSamples((now) => (now.includes(nextSample) ? now : [nextSample, ...now])),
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

  const validateTag = () => {
    const trimmed = tagValue.trim();
    if (!trimmed) {
      setTagError('Enter a tag before validating.');
      return;
    }
    if (samples.includes(trimmed)) {
      setTagError('That tag is already in the list.');
      return;
    }
    setTagError(undefined);
    setSamples((now) => [trimmed, ...now]);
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
          <Count value={cueHits} cue="studio-archive" rolling reserve label="cue hits" />
        </Cluster>
      </Split>

      <Section title="Pending samples" level={3} end={<Count value={samples.length} rolling reserve label="samples" />}>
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
        <Card variant="quiet" pad="md" gap="md">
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
            <Button variant="outline" size="sm" onClick={validateTag}>
              <Icon name="check" />
              Validate tag
            </Button>
          </Cluster>
        </Card>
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

export function Studio(props: StudioProps) {
  const [tab, setTab] = useState<StudioTab>('look');
  return (
    <Panel title="UI Studio" subtitle="Live color engine, controls, layouts and interaction bridge">
      <Column pad="md" gap="md">
        <Tabs value={tab} onValueChange={(next) => setTab(next as StudioTab)}>
          <TabsList aria-label="Studio sections" scroll>
            <TabsTrigger value="look">Look</TabsTrigger>
            <TabsTrigger value="controls">Controls</TabsTrigger>
            <TabsTrigger value="layouts">Layouts</TabsTrigger>
            <TabsTrigger value="events">Events</TabsTrigger>
          </TabsList>
          <TabsContent value="look">
            <LookTab {...props} />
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
