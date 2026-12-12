// Gallery blocks: primitives-b. From `TextList` to `Waveform` in the catalogue's primitives: lists of lines, meters,
// pictures, the popover and the sheet (closed, their buttons in the page), progress, choices, the table, tabs, fields,
// thumbnails, hints and sounds, each drawn as a screen of an app would draw it.
import { useState } from 'react';
import {
  Button,
  Card,
  Cluster,
  Column,
  Icon,
  Input,
  LevelMeter,
  Loading,
  Logo,
  MorphIcon,
  NeedThumbnail,
  Picture,
  Popover,
  PopoverAnchor,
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
  Select,
  Separator,
  Sheet,
  SheetBar,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Skeleton,
  Slider,
  Switch,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  TextList,
  Textarea,
  Thumbnail,
  ToggleGroup,
  ToggleGroupItem,
  Tooltip,
  Waveform,
} from '@acaprino/sigrid/primitives';
import type { SelectGroup } from '@acaprino/sigrid/primitives';
import type { GalleryBlock } from './types';

// Pictures the demo carries itself, as `data:` addresses: nothing is fetched.
const svg = (body: string, width: number, height: number) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${body}</svg>`)}`;

// The colours below are the pixels of pictures (a photo, a brand's logo), content the app shows, not its interface.
// design-check-ignore-next-line color-value: the pixels of a photo the demo shows, content and not the interface
const LANDSCAPE = svg('<rect width="400" height="300" fill="#cfe3ef"/><circle cx="310" cy="70" r="34" fill="#f2c14e"/><path d="M0 230 L110 120 L190 200 L260 140 L400 250 L400 300 L0 300 Z" fill="#4f7d6a"/><path d="M0 260 L140 210 L280 250 L400 230 L400 300 L0 300 Z" fill="#2f5a4a"/>', 400, 300);
// design-check-ignore-next-line color-value: the pixels of a photo the demo shows, content and not the interface
const HARBOUR = svg('<rect width="400" height="300" fill="#f4e6d4"/><rect y="190" width="400" height="110" fill="#3b6c8f"/><path d="M120 190 L160 110 L200 190 Z" fill="#ffffff"/><rect x="150" y="190" width="70" height="16" fill="#7a4b2a"/>', 400, 300);
// design-check-ignore-next-line color-value: a product's own logo, its brand colours
const DATABASE_LOGO = svg('<ellipse cx="24" cy="10" rx="18" ry="6" fill="#336791"/><path d="M6 10 V38 C6 41 14 44 24 44 C34 44 42 41 42 38 V10 C42 13 34 16 24 16 C14 16 6 13 6 10 Z" fill="#4a86b4"/>', 48, 48);
// design-check-ignore-next-line color-value: a product's own logo, its brand colours
const CACHE_LOGO = svg('<rect x="4" y="4" width="40" height="40" rx="10" fill="#d82c20"/><path d="M14 18 H34 M14 24 H34 M14 30 H28" stroke="#fff" stroke-width="4" stroke-linecap="round"/>', 48, 48);
// design-check-ignore-next-line color-value: a product's own logo, its brand colours
const QUEUE_LOGO = svg('<circle cx="24" cy="24" r="20" fill="#ff6600"/><circle cx="24" cy="24" r="8" fill="#fff"/>', 48, 48);

// A 1x1 PNG, the final thumbnail of a row once it has been asked for.
const THUMB_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

// Peaks of a recording and the levels of a microphone: fixed numbers, so every capture is the same.
const PEAKS = [
  0.12, 0.3, 0.52, 0.41, 0.66, 0.82, 0.58, 0.37, 0.24, 0.45, 0.71, 0.9, 0.76, 0.5, 0.33, 0.2, 0.28, 0.47, 0.63, 0.55,
  0.4, 0.3, 0.52, 0.68, 0.79, 0.61, 0.44, 0.27, 0.18, 0.35, 0.57, 0.74, 0.62, 0.48, 0.31, 0.22, 0.14, 0.26, 0.39, 0.2,
];
const LEVELS = [0.2, 0.45, 0.7, 0.55, 0.35, 0.6];

function TextLists() {
  return (
    <Cluster gap="xl" align="start">
      <Column gap="xs">
        <Text variant="strong">Before you publish</Text>
        <Text as="div">
          <TextList items={['The title says what the page is about', 'Every picture has its description', 'The links open']} />
        </Text>
      </Column>
      <Column gap="xs">
        <Text variant="strong">Move a project</Text>
        <Text as="div" variant="muted">
          <TextList ordered items={['Export it from the old workspace', 'Open the new workspace', 'Import the file and check its members']} />
        </Text>
      </Column>
    </Cluster>
  );
}

function Pictures() {
  return (
    <Column gap="lg">
      <Cluster gap="lg" align="start">
        <Column gap="xs">
          <Picture src={LANDSCAPE} alt="Hills under a summer sun" ratio="wide" />
          <Text variant="caption">Ridge walk, 12 km</Text>
        </Column>
        <Column gap="xs">
          <Picture src={null} alt="" ratio="photo" />
          <Text variant="caption">No cover yet</Text>
        </Column>
      </Cluster>
      <Cluster gap="md">
        <Picture src={HARBOUR} alt="A sailing boat in the harbour" size="sm" />
        <Picture src={LANDSCAPE} alt="Hills under a summer sun" size="md" />
        <Picture src={HARBOUR} alt="A sailing boat in the harbour" size="lg" ratio="square" />
      </Cluster>
    </Column>
  );
}

function Logos() {
  return (
    <Column gap="md">
      <Cluster gap="sm">
        <Logo src={DATABASE_LOGO} decorative icon="data" />
        <Text>PostgreSQL</Text>
      </Cluster>
      <Cluster gap="sm">
        <Logo src={CACHE_LOGO} size="md" decorative icon="data" />
        <Text>Redis</Text>
      </Cluster>
      <Card variant="raised" pad="md" gap="sm" title="Message queue" description="3 consumers connected" media={<Logo src={QUEUE_LOGO} name="RabbitMQ" size="lg" />} />
    </Column>
  );
}

function MorphIcons() {
  const [menu, setMenu] = useState(false);
  const [adding, setAdding] = useState(true);
  return (
    <Cluster gap="md">
      <Button variant="ghost" size="icon" aria-label={menu ? 'Close the menu' : 'Open the menu'} aria-expanded={menu} onAction={() => setMenu((open) => !open)}>
        <MorphIcon name="menu" active={menu} />
      </Button>
      <Button variant="outline" aria-expanded={adding} onAction={() => setAdding((open) => !open)}>
        <MorphIcon name="plus" active={adding} />
        {adding ? 'Close the new task' : 'New task'}
      </Button>
    </Cluster>
  );
}

function Popovers() {
  const [asked, setAsked] = useState('');
  return (
    <Cluster gap="md">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline">
            <Icon name="share" />
            Share
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start">
          <PopoverHeader>
            <PopoverTitle>Share the report</PopoverTitle>
            <PopoverDescription>Anyone with the link can read it.</PopoverDescription>
          </PopoverHeader>
          <Cluster gap="sm">
            <Input aria-label="Link" readOnly value="https://example.org/r/quarterly" />
            <Button variant="secondary">
              <Icon name="copy" />
              Copy
            </Button>
          </Cluster>
        </PopoverContent>
      </Popover>
      <Popover>
        <Cluster gap="xs">
          <PopoverAnchor>
            <Input aria-label="Search the orders" placeholder="Search the orders" value={asked} onChange={(event) => setAsked(event.target.value)} />
          </PopoverAnchor>
          <PopoverTrigger asChild hint="Filters">
            <Button variant="ghost" size="icon" aria-label="Filters">
              <Icon name="filter" />
            </Button>
          </PopoverTrigger>
        </Cluster>
        <PopoverContent align="start" width="sm">
          <PopoverHeader>
            <PopoverTitle>Filters</PopoverTitle>
            <PopoverDescription>Only the orders that match every filter.</PopoverDescription>
          </PopoverHeader>
          <Switch defaultChecked>Paid</Switch>
          <Switch>Shipped</Switch>
        </PopoverContent>
      </Popover>
    </Cluster>
  );
}

const ORDER_LINES = [
  ['Order 1042', 'Paid', 'Ready to ship'],
  ['Order 1043', 'Paid', 'Packed'],
  ['Order 1044', 'Waiting', 'Reminder sent'],
  ['Order 1045', 'Paid', 'Shipped'],
  ['Order 1046', 'Refunded', 'Closed'],
  ['Order 1047', 'Paid', 'Ready to ship'],
  ['Order 1048', 'Waiting', 'New'],
  ['Order 1049', 'Paid', 'Packed'],
  ['Order 1050', 'Paid', 'Shipped'],
  ['Order 1051', 'Paid', 'Delivered'],
  ['Order 1052', 'Waiting', 'New'],
  ['Order 1053', 'Paid', 'Ready to ship'],
  ['Order 1054', 'Paid', 'Packed'],
  ['Order 1055', 'Paid', 'Shipped'],
  ['Order 1056', 'Refunded', 'Closed'],
  ['Order 1057', 'Paid', 'Delivered'],
] as const;

function Sheets() {
  return (
    <Cluster gap="md">
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline">Order details</Button>
        </SheetTrigger>
        <SheetContent side="right" width="md">
          <SheetHeader>
            <SheetBar end={<Button variant="ghost" size="sm">Print</Button>}>
              <SheetTitle>Order 1042</SheetTitle>
            </SheetBar>
            <SheetDescription>Placed on 3 December, paid by card.</SheetDescription>
          </SheetHeader>
          <SheetBody>
            <Column gap="sm">
              {ORDER_LINES.map(([order, paid, state]) => (
                <Cluster key={order} justify="between">
                  <Text>{order}</Text>
                  <Text variant="muted">{paid} · {state}</Text>
                </Cluster>
              ))}
            </Column>
          </SheetBody>
          <SheetFooter>
            <SheetClose asChild>
              <Button variant="outline">Close</Button>
            </SheetClose>
            <Button>Mark as shipped</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost">
            <Icon name="settings" />
            Quick settings
          </Button>
        </SheetTrigger>
        <SheetContent side="bottom">
          <SheetHeader>
            <SheetTitle>Quick settings</SheetTitle>
            <SheetDescription>They apply to this device only.</SheetDescription>
          </SheetHeader>
          <SheetBody>
            <Switch defaultChecked>Sounds</Switch>
          </SheetBody>
        </SheetContent>
      </Sheet>
    </Cluster>
  );
}

function Progresses() {
  return (
    <Column gap="lg">
      <Column gap="md">
        <Progress aria-label="Upload of photos.zip" value={64} showValue />
        <Progress aria-label="Import of the contacts" value={null} size="sm" />
        <Progress aria-label="Backup" value={38} status="error" />
        <Progress aria-label="Time left to confirm" value={16} max={60} countdown valueText="16 seconds left" showValue />
      </Column>
      <Cluster gap="lg">
        <ProgressRing aria-label="Tasks done today" value={7} max={12} size="sm" />
        <ProgressRing aria-label="Storage used" value={72} size="md" showValue />
        <ProgressRing aria-label="Daily goal" value={1460} max={2000} size="lg" caption="kcal of 2000">1460</ProgressRing>
      </Cluster>
      <Column gap="md">
        <ProgressSegments aria-label="Battery" value={6} showValue />
        <ProgressSegments aria-label="Signal" value={3} max={5} size="sm" />
      </Column>
    </Column>
  );
}

function Radios() {
  const [plan, setPlan] = useState('monthly');
  return (
    <Cluster gap="xl" align="start">
      <Column gap="xs">
        <Text variant="strong">Billing</Text>
        <RadioGroup value={plan} onValueChange={setPlan} name="plan" aria-label="Billing">
          <RadioGroupItem value="monthly">Monthly, 9 € a month</RadioGroupItem>
          <RadioGroupItem value="yearly">Yearly, 90 € a year</RadioGroupItem>
          <RadioGroupItem value="team" disabled>Team (ask your admin)</RadioGroupItem>
        </RadioGroup>
      </Column>
      <Column gap="xs">
        <Text variant="strong">Delivery</Text>
        <RadioGroup defaultValue="standard" orientation="horizontal" aria-label="Delivery">
          <RadioGroupItem value="standard">Standard</RadioGroupItem>
          <RadioGroupItem value="express">Express</RadioGroupItem>
        </RadioGroup>
      </Column>
    </Cluster>
  );
}

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'it', label: 'Italiano' },
  { value: 'de', label: 'Deutsch' },
  { value: 'fr', label: 'Français' },
] as const;
const TIME_ZONES: readonly SelectGroup[] = [
  { label: 'Europe', options: [{ value: 'rome', label: 'Rome' }, { value: 'london', label: 'London' }, { value: 'berlin', label: 'Berlin' }] },
  { label: 'America', options: [{ value: 'new-york', label: 'New York' }, { value: 'chicago', label: 'Chicago' }] },
];

function Selects() {
  const [language, setLanguage] = useState('en');
  const [zone, setZone] = useState('rome');
  const [size, setSize] = useState('');
  return (
    <Cluster gap="md" align="end">
      <Column gap="xs">
        <Text variant="caption">Language</Text>
        <Select aria-label="Language" options={LANGUAGES} value={language} onValueChange={setLanguage} />
      </Column>
      <Column gap="xs">
        <Text variant="caption">Time zone</Text>
        <Select aria-label="Time zone" options={[]} groups={TIME_ZONES} value={zone} onValueChange={setZone} />
      </Column>
      <Select aria-label="Size" size="sm" placeholder="Choose a size" options={[{ value: 's', label: 'Small' }, { value: 'm', label: 'Medium' }]} value={size} onValueChange={setSize} />
    </Cluster>
  );
}

function Separators() {
  return (
    <Column gap="md">
      <Text>Sign in with your email</Text>
      <Separator label="or" />
      <Text>Continue with a passkey</Text>
      <Separator />
      <Separator label="Yesterday" align="start" />
      <Text variant="muted">3 messages</Text>
    </Column>
  );
}

function Loadings() {
  return (
    <Cluster gap="xl" align="start">
      <Loading label="Loading the runs" immediate>
        <Column gap="sm">
          <Cluster gap="sm">
            <Skeleton shape="round" width={40} />
            <Column gap="xs">
              <Skeleton width={160} line />
              <Skeleton width={96} />
            </Column>
          </Cluster>
          <Skeleton width={240} line />
          <Skeleton width={200} line />
        </Column>
      </Loading>
      <Loading label="Loading the cover" immediate>
        <Skeleton width={180} height={120} />
      </Loading>
    </Cluster>
  );
}

function Controls() {
  const [volume, setVolume] = useState(60);
  const [warmth, setWarmth] = useState(3);
  const [wifi, setWifi] = useState(true);
  return (
    <Column gap="lg" width="form">
      <Column gap="sm">
        <Switch checked={wifi} onCheckedChange={setWifi}>Wi-Fi</Switch>
        <Switch defaultChecked={false}>Turn on at sunset</Switch>
        <Switch disabled defaultChecked>Managed by your organization</Switch>
      </Column>
      <Column gap="xs">
        <Cluster justify="between">
          <Text>Volume</Text>
          <Text variant="muted" numeric>{volume}%</Text>
        </Cluster>
        <Slider aria-label="Volume" min={0} max={100} value={volume} onValueChange={setVolume} />
      </Column>
      <Column gap="xs">
        <Cluster justify="between">
          <Text>Screen warmth</Text>
          <Text variant="muted" numeric>{warmth} of 5</Text>
        </Cluster>
        <Slider aria-label="Screen warmth" min={1} max={5} value={warmth} onValueChange={setWarmth} color="amber" />
      </Column>
    </Column>
  );
}

const INVOICES = [
  { id: 'INV-201', client: 'Studio Verde', due: '15 Dec', amount: '1,240.00' },
  { id: 'INV-202', client: 'Bakery Rossi', due: '18 Dec', amount: '380.50' },
  { id: 'INV-203', client: 'North Harbour Ltd', due: '22 Dec', amount: '2,900.00' },
];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SALES = [
  { region: 'North', figures: [12, 14, 13, 17, 19, 22, 24, 23, 20, 18, 16, 21] },
  { region: 'Centre', figures: [9, 10, 12, 11, 13, 15, 17, 18, 16, 14, 12, 15] },
  { region: 'South', figures: [7, 8, 9, 10, 12, 14, 19, 21, 17, 12, 9, 11] },
];

function Tables() {
  return (
    <Column gap="xl">
      <Table>
        <TableCaption>Invoices due this month</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice</TableHead>
            <TableHead>Client</TableHead>
            <TableHead>Due</TableHead>
            <TableHead align="end">Amount (€)</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {INVOICES.map(({ id, client, due, amount }, index) => (
            <TableRow key={id} current={index === 1}>
              <TableCell>{id}</TableCell>
              <TableCell grow><Text truncate>{client}</Text></TableCell>
              <TableCell>{due}</TableCell>
              <TableCell align="end">{amount}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Table columnLines shade="end" aria-label="Sales by region and month, in thousands of euros">
        <TableHeader>
          <TableRow>
            <TableHead>Region</TableHead>
            {MONTHS.map((month) => <TableHead key={month} align="end">{month}</TableHead>)}
          </TableRow>
        </TableHeader>
        <TableBody>
          {SALES.map(({ region, figures }) => (
            <TableRow key={region}>
              <TableCell>{region}</TableCell>
              {figures.map((figure, index) => <TableCell key={MONTHS[index]} align="end">{figure}</TableCell>)}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Column>
  );
}

const FILTERS = ['All', 'Unread', 'Starred', 'Mentions', 'Invoices', 'Travel', 'Newsletters', 'Receipts', 'Archived', 'Spam'];

function TabsBlock() {
  const [view, setView] = useState<'overview' | 'activity' | 'members'>('overview');
  const [filter, setFilter] = useState('All');
  return (
    <Column gap="xl">
      <Tabs value={view} onValueChange={setView}>
        <TabsList aria-label="Project">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <Text as="p">The launch site is ready for review. Two tasks are left before Friday.</Text>
        </TabsContent>
        <TabsContent value="activity">
          <Text as="p">Marta moved «Copy for the home page» to Done.</Text>
        </TabsContent>
        <TabsContent value="members">
          <Text as="p">4 members, 1 invitation waiting.</Text>
        </TabsContent>
      </Tabs>
      <Tabs value={filter} onValueChange={setFilter}>
        <TabsList aria-label="Mail filters" scroll overflow="buttons">
          {FILTERS.map((name) => <TabsTrigger key={name} value={name}>{name}</TabsTrigger>)}
        </TabsList>
        {FILTERS.map((name) => (
          <TabsContent key={name} value={name}>
            <Text as="p" variant="muted">{name === 'All' ? '24 conversations' : `Conversations in ${name}`}</Text>
          </TabsContent>
        ))}
      </Tabs>
    </Column>
  );
}

const LONG_NOTE = [
  'Call the supplier about the late delivery of the chairs.',
  'Ask for the new invoice with the right VAT number.',
  'Check that the meeting room is free on Thursday morning.',
  'Send the floor plan to the electrician.',
  'Order two more desk lamps for the corner by the window.',
  'Remind Luca about the keys for the storage room.',
  'Book the van for the move on the 20th.',
  'Update the inventory sheet after the move.',
].join('\n');

function Textareas() {
  return (
    <Column gap="lg" width="form">
      <Column gap="xs">
        <Text variant="caption">Message</Text>
        <Textarea aria-label="Message" placeholder="Write a message" defaultValue="See you at nine." />
      </Column>
      <Column gap="xs">
        <Text variant="caption">Notes for the move (four lines, then it scrolls)</Text>
        <Textarea aria-label="Notes for the move" maxRows={4} defaultValue={LONG_NOTE} />
      </Column>
      <Column gap="xs">
        <Text variant="caption">Ignored paths</Text>
        <Textarea aria-label="Ignored paths" mono variant="soft" defaultValue={'node_modules/\ndist/\n*.log'} />
      </Column>
    </Column>
  );
}

const FILES = [
  { id: 'scan-01', name: 'Receipt, hardware shop', kind: 'file' as const },
  { id: 'scan-02', name: 'Boarding pass', kind: 'file' as const },
  { id: 'note-03', name: 'Packing list', kind: 'text' as const },
];

function Thumbnails() {
  const [ready, setReady] = useState<Readonly<Record<string, string>>>({});
  const need = (id: string) => setReady((known) => ({ ...known, [id]: THUMB_PNG }));
  return (
    <Column gap="md">
      {FILES.map(({ id, name, kind }) => (
        <Cluster key={id} gap="md">
          <NeedThumbnail id={id} when={kind === 'file'} onNeed={need} />
          <Thumbnail src={ready[id] ?? null} kind={kind} size="row" label={null} />
          <Column gap="xs">
            <Text>{name}</Text>
            <Text variant="caption">{kind === 'file' ? 'Scanned' : 'Note'}</Text>
          </Column>
        </Cluster>
      ))}
      <Separator decorative />
      <Cluster gap="md">
        <Thumbnail src={null} previewSrc={null} kind="link" size="sheet" label="link" />
        <Text variant="muted">A link with no preview yet</Text>
      </Cluster>
    </Column>
  );
}

function Toggles() {
  const [range, setRange] = useState<'day' | 'week' | 'month'>('week');
  const [align, setAlign] = useState('start');
  return (
    <Column gap="lg">
      <ToggleGroup aria-label="Range" value={range} onValueChange={setRange}>
        <ToggleGroupItem value="day">Day</ToggleGroupItem>
        <ToggleGroupItem value="week">Week</ToggleGroupItem>
        <ToggleGroupItem value="month">Month</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup aria-label="Alignment" value={align} onValueChange={setAlign} fill>
        <ToggleGroupItem value="start">Start</ToggleGroupItem>
        <ToggleGroupItem value="center">Centre</ToggleGroupItem>
        <ToggleGroupItem value="end">End</ToggleGroupItem>
        <ToggleGroupItem value="justify" disabled>Justify</ToggleGroupItem>
      </ToggleGroup>
    </Column>
  );
}

function Tooltips() {
  return (
    <Cluster gap="xs">
      <Tooltip label="Download">
        <Button variant="ghost" size="icon" aria-label="Download"><Icon name="download" /></Button>
      </Tooltip>
      <Tooltip label="Copy the link" shortcut="Ctrl C">
        <Button variant="ghost" size="icon" aria-label="Copy the link"><Icon name="copy" /></Button>
      </Tooltip>
      <Tooltip label="Notifications" side="top">
        <Button variant="ghost" size="icon" aria-label="Notifications"><Icon name="notifications" /></Button>
      </Tooltip>
      <Tooltip label="Settings" side="right">
        <Button variant="ghost" size="icon" aria-label="Settings"><Icon name="settings" /></Button>
      </Tooltip>
    </Cluster>
  );
}

function Sounds() {
  return (
    <Column gap="lg">
      <Cluster gap="md">
        <Button variant="ghost" size="icon" aria-label="Play the voice message"><Icon name="play" /></Button>
        <Column gap="xs" fill>
          <Waveform peaks={PEAKS} label="Voice message from Anna" progress={0.35} />
          <Text variant="caption" numeric>0:14 / 0:41</Text>
        </Column>
      </Cluster>
      <Waveform peaks={PEAKS} label="Recording of the call" tone="neutral" size="sm" />
      <Cluster gap="md">
        <Icon name="mic" />
        <Waveform peaks={PEAKS.slice(0, 18)} label="Microphone" live size="lg" />
        <LevelMeter levels={LEVELS} label="Microphone level" />
        <LevelMeter levels={[0.1, 0.25, 0.4, 0.3, 0.15]} label="Speaker level" color="green" />
      </Cluster>
    </Column>
  );
}

export const BLOCKS: readonly GalleryBlock[] = [
  { title: 'Text list', components: ['TextList'], node: <TextLists /> },
  { title: 'Picture', components: ['Picture'], node: <Pictures /> },
  { title: 'Logo', components: ['Logo'], node: <Logos /> },
  { title: 'Morph icon', components: ['MorphIcon'], node: <MorphIcons /> },
  {
    title: 'Popover',
    components: ['Popover', 'PopoverTrigger', 'PopoverAnchor', 'PopoverContent', 'PopoverHeader', 'PopoverTitle', 'PopoverDescription'],
    node: <Popovers />,
  },
  {
    title: 'Sheet',
    components: ['Sheet', 'SheetTrigger', 'SheetContent', 'SheetHeader', 'SheetBar', 'SheetTitle', 'SheetDescription', 'SheetBody', 'SheetFooter', 'SheetClose'],
    node: <Sheets />,
  },
  { title: 'Progress', components: ['Progress', 'ProgressRing', 'ProgressSegments'], node: <Progresses /> },
  { title: 'Radio group', components: ['RadioGroup', 'RadioGroupItem'], node: <Radios /> },
  { title: 'Select', components: ['Select'], node: <Selects /> },
  { title: 'Separator', components: ['Separator'], node: <Separators /> },
  { title: 'Loading and skeletons', components: ['Loading', 'Skeleton'], node: <Loadings /> },
  { title: 'Switch and slider', components: ['Switch', 'Slider'], node: <Controls /> },
  {
    title: 'Table',
    components: ['Table', 'TableCaption', 'TableHeader', 'TableBody', 'TableRow', 'TableHead', 'TableCell'],
    node: <Tables />,
  },
  { title: 'Tabs and their parts', components: ['Tabs', 'TabsList', 'TabsTrigger', 'TabsContent'], node: <TabsBlock /> },
  { title: 'Textarea', components: ['Textarea'], node: <Textareas /> },
  { title: 'Thumbnail', components: ['Thumbnail', 'NeedThumbnail'], node: <Thumbnails /> },
  { title: 'Toggle group', components: ['ToggleGroup', 'ToggleGroupItem'], node: <Toggles /> },
  { title: 'Tooltip', components: ['Tooltip'], node: <Tooltips /> },
  { title: 'Waveform and level meter', components: ['Waveform', 'LevelMeter'], node: <Sounds /> },
];

/** Components of this part of the catalogue the gallery does not draw, each with the reason. */
export const NOT_DRAWN: Readonly<Record<string, string>> = {};
