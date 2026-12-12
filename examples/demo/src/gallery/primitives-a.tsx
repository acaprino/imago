// Gallery blocks: primitives-a. Icons, people, badges, buttons, cards, checkboxes, the colour picker, counts, the dialog
// and the dropdown menu (both closed, their trigger in the page), headings, the hover that follows the pointer, fields,
// keys, and the layout primitives (`Column`, `Cluster`, `Grid`, `Cell`, `Split`, `Spacer`, `Section`, `Page`,
// `ScrollArea`, `Text`), as an app on the shell draws them. Zero classes, zero inline styles, zero stylesheets.
import { useEffect, useId, useState } from 'react';
import {
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  Card,
  Cell,
  Checkbox,
  Cluster,
  ColorPicker,
  Column,
  Count,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
  Dot,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuHeader,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  Grid,
  Heading,
  HoverFollow,
  Icon,
  Input,
  Kbd,
  Page,
  ScrollArea,
  Section,
  Shortcut,
  Spacer,
  Split,
  Text,
} from '@acaprino/sigrid/primitives';
import type { CheckboxProps } from '@acaprino/sigrid/primitives';
import type { GalleryBlock } from './types';

type CheckedState = NonNullable<CheckboxProps['checked']>;

const PEOPLE = [
  { name: 'Ada Lovelace' },
  { name: 'Grace Hopper' },
  { name: 'Alan Turing' },
  { name: 'Katherine Johnson' },
  { name: 'Edsger Dijkstra' },
  { name: 'Barbara Liskov' },
] as const;

// A fixed log, so that the screenshots of the test are the same at every run.
const LOG = Array.from({ length: 30 }, (_, at) => {
  const minute = String(at * 2).padStart(2, '0');
  const kinds = ['Synced 12 items', 'Saved the draft', 'Checked the links', 'Uploaded 3 pictures', 'Renamed a folder'] as const;
  return { id: `log-${at}`, time: `09:${minute}`, text: kinds[at % kinds.length]! };
});

function Icons() {
  const names = ['home', 'inbox', 'search', 'settings', 'folder', 'file', 'date', 'mail', 'share', 'download'] as const;
  return (
    <Card>
      <Cluster gap="md">
        {names.map((name) => (
          <Cluster key={name} gap="xs" wrap={false}>
            <Icon name={name} />
            <Text variant="note">{name}</Text>
          </Cluster>
        ))}
        <Cluster gap="xs" wrap={false}>
          <Icon name="favorite" filled />
          <Text variant="note">favorite, filled</Text>
        </Cluster>
      </Cluster>
    </Card>
  );
}

function People() {
  return (
    <Card>
      <Column gap="md">
        <Cluster gap="md">
          <Avatar name="Ada Lovelace" />
          <Avatar name="Grace Hopper" size="sm" />
          <Avatar name="Alan Turing" size="xs" />
          {/* design-check-ignore-next-line color-value: an account's own colour, chosen by the person */}
          <Avatar name="Work account" color="#2f6f4e" />
          <Avatar name="All accounts"><Icon name="all" /></Avatar>
        </Cluster>
        <Split>
          <Cluster gap="sm" wrap={false}>
            <Avatar name="Ada Lovelace" size="sm" decorative />
            <Column gap="xs">
              <Text variant="strong">Ada Lovelace</Text>
              <Text variant="note">ada@example.com</Text>
            </Column>
          </Cluster>
          <AvatarGroup label="Assignees" items={PEOPLE} max={4} size="sm" surface="raised" />
        </Split>
      </Column>
    </Card>
  );
}

function Badges() {
  return (
    <Card>
      <Column gap="md">
        <Cluster gap="sm">
          <Badge>Default</Badge>
          <Badge variant="secondary">Draft</Badge>
          <Badge variant="outline">Archived</Badge>
          <Badge variant="destructive">Failed</Badge>
          <Badge tone="success">Paid</Badge>
          <Badge tone="warning">Due soon</Badge>
          <Badge tone="danger">Payment refused</Badge>
          <Badge tone="info">New</Badge>
          <Badge tone="spot">Needs you</Badge>
        </Cluster>
        <Cluster gap="lg">
          <Cluster gap="xs" wrap={false}><Icon name="inbox" /><Text>Inbox</Text><Count value={12} label="unread" /></Cluster>
          <Cluster gap="xs" wrap={false}><Icon name="tasks" /><Text>Tasks</Text><Count value="99+" label="open" /></Cluster>
          <Cluster gap="xs" wrap={false}><Icon name="archive" /><Text>Archive</Text><Count value={0} reserve /></Cluster>
          <Cluster gap="xs" wrap={false}><Text>Total</Text><Count value={0} showZero /></Cluster>
        </Cluster>
        <Cluster gap="lg">
          <Cluster gap="xs" wrap={false}><Dot tone="success" /><Text>Online</Text></Cluster>
          <Cluster gap="xs" wrap={false}><Dot tone="warning" /><Text>Away</Text></Cluster>
          <Cluster gap="xs" wrap={false}><Dot tone="danger" /><Text>Offline</Text></Cluster>
          <Cluster gap="xs" wrap={false}><Dot tone="accent" /><Text>Focus</Text></Cluster>
          <Cluster gap="xs" wrap={false}><Dot tone="spot" /><Text>Waiting on you</Text></Cluster>
          <Cluster gap="xs" wrap={false}><Dot color="blue" /><Text>Work</Text></Cluster>
          <Cluster gap="xs" wrap={false}><Dot /><Text>Someday</Text></Cluster>
        </Cluster>
      </Column>
    </Card>
  );
}

function Buttons() {
  return (
    <Card>
      <Column gap="md">
        <Cluster gap="sm">
          <Button>Save</Button>
          <Button variant="secondary">Duplicate</Button>
          <Button variant="outline">Export</Button>
          <Button variant="ghost">Cancel</Button>
          <Button variant="link">Learn more</Button>
          <Button variant="destructive">Delete</Button>
        </Cluster>
        <Cluster gap="sm">
          <Button size="lg"><Icon name="plus" />New project</Button>
          <Button size="sm" variant="outline"><Icon name="download" />Download</Button>
          <Button size="xs" variant="secondary">Small</Button>
          <Button size="icon" variant="outline" aria-label="Search"><Icon name="search" /></Button>
          <Button size="icon-sm" variant="ghost" aria-label="More"><Icon name="more" /></Button>
          <Button shape="pill" variant="secondary">Filters</Button>
          <Button loading loadingText="Saving…">Save</Button>
          <Button disabled disabledReason="Save the project first">Publish</Button>
        </Cluster>
      </Column>
    </Card>
  );
}

function Cards() {
  return (
    <Grid min="sm">
      <Card title="Quarterly report" description="Edited by Grace, 2 hours ago" end={<Badge tone="success">Ready</Badge>}>
        <Text as="p" variant="soft">Revenue grew 12% against the last quarter; the costs stayed where they were.</Text>
      </Card>
      <Card title="Launch checklist" description="4 of 7 steps done" expandable={<Column gap="xs"><Text>Write the notes</Text><Text>Tag the release</Text><Text>Tell the team</Text></Column>}>
        <Text variant="note">Open it to see the steps left.</Text>
      </Card>
      <Card variant="section" title="Reading list" description="Three articles saved this week">
        <Text as="p" variant="soft">A flat section, separated by a hairline, for a reading screen.</Text>
      </Card>
    </Grid>
  );
}

function Checkboxes() {
  const [all, setAll] = useState<CheckedState>('indeterminate');
  const [mail, setMail] = useState<CheckedState>(true);
  const [push, setPush] = useState<CheckedState>(false);
  return (
    <Card>
      <Column gap="sm">
        <Checkbox label="Every notification" checked={all} onCheckedChange={setAll} />
        <Checkbox label="By mail" checked={mail} onCheckedChange={setMail} />
        <Checkbox label="On this device" checked={push} onCheckedChange={setPush} />
        <Checkbox label="By text message (needs a phone number)" disabled />
        <Checkbox label="Mark in red" defaultChecked color="red" />
      </Column>
    </Card>
  );
}

function Colors() {
  // design-check-ignore-next-line color-value: the colours a person picked for two labels
  const [label, setLabel] = useState('#2f6f4e');
  // design-check-ignore-next-line color-value: the colours a person picked for two labels
  const [tag, setTag] = useState('#b54a2c');
  return (
    <Grid min="md">
      <Card title="Label colour" description="Opens in a card over the page">
        <ColorPicker aria-label="Label colour" value={label} onValueChange={setLabel} />
      </Card>
      <Card title="Tag colour" description="The picker drawn in place">
        <ColorPicker aria-label="Tag colour" value={tag} onValueChange={setTag} inline eyeDropper={false} />
      </Card>
    </Grid>
  );
}

function Dialog() {
  return (
    <Card>
      <Split>
        <Column gap="xs">
          <Text variant="strong">Rename the project</Text>
          <Text variant="note">Opens a window over the page.</Text>
        </Column>
        <DialogRoot>
          <DialogTrigger asChild>
            <Button variant="outline"><Icon name="rename" />Rename…</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Rename the project</DialogTitle>
              <DialogDescription>The new name shows everywhere the project is listed.</DialogDescription>
            </DialogHeader>
            <Input aria-label="Name" defaultValue="Quarterly report" />
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="ghost">Cancel</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button>Rename</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </DialogRoot>
      </Split>
    </Card>
  );
}

function Menu() {
  const [sort, setSort] = useState('date');
  const [hidden, setHidden] = useState(false);
  const noop = () => {};
  return (
    <Card>
      <Split>
        <Cluster gap="sm" wrap={false}>
          <Avatar name="Ada Lovelace" size="sm" decorative />
          <Column gap="xs">
            <Text variant="strong">Ada Lovelace</Text>
            <Text variant="note">The account's menu, closed</Text>
          </Column>
        </Cluster>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline"><Icon name="account" />Account<Icon name="chevron" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuHeader leading={<Avatar name="Ada Lovelace" size="sm" decorative />} title="Ada Lovelace" lines={['ada@example.com']} />
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onSelect={noop}><Icon name="profile" />Profile<DropdownMenuShortcut>Ctrl+P</DropdownMenuShortcut></DropdownMenuItem>
              <DropdownMenuItem onSelect={noop}><Icon name="settings" />Settings<DropdownMenuShortcut>Ctrl+,</DropdownMenuShortcut></DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Sort by</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
              <DropdownMenuRadioItem value="date">Date</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="size">Size</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem checked={hidden} onCheckedChange={setHidden}>Show hidden files</DropdownMenuCheckboxItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger><Icon name="share" />Share</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem onSelect={noop}><Icon name="link" />Copy the link</DropdownMenuItem>
                <DropdownMenuItem onSelect={noop}><Icon name="mail" />Send by mail</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={noop}><Icon name="door" />Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Split>
    </Card>
  );
}

function Headings() {
  return (
    <Card>
      <Column gap="sm">
        <Heading size="page" level={3}>Page title</Heading>
        <Heading size="section" level={4} icon={<Icon name="folder" />}>Section title</Heading>
        <Heading size="card" level={5}>Card title</Heading>
        <Heading size="small" level={6}>Small title</Heading>
        <Heading size="label" level={6}>Group label</Heading>
        <Column width="form">
          <Heading size="small" level={6} truncate>A very long name of a document that the person typed and that does not fit</Heading>
        </Column>
      </Column>
    </Card>
  );
}

function Following() {
  const id = useId();
  const [holder, setHolder] = useState<HTMLElement | null>(null);
  // The holder of the rows, once it is in the page (`Column` takes no ref: it is found by its id).
  useEffect(() => setHolder(document.getElementById(id)), [id]);
  const files = ['Quarterly report.pdf', 'Launch checklist.md', 'Team photo.jpg', 'Budget 2027.xlsx'] as const;
  return (
    <Card>
      <Column gap="xs" id={id}>
        {files.map((file) => (
          <Button key={file} variant="ghost" data-row="" edge="both"><Icon name="file" />{file}</Button>
        ))}
        <HoverFollow container={holder} rows="[data-row]" />
      </Column>
    </Card>
  );
}

function Fields() {
  return (
    <Card>
      <Column gap="md" width="form">
        <Input aria-label="Full name" placeholder="Full name" defaultValue="Ada Lovelace" />
        <Input aria-label="Amount" short="sm" inputMode="decimal" defaultValue="120.00" />
        <Input aria-label="Path" mono defaultValue="~/projects/imago/src" />
        <Input aria-label="Search the notes" variant="soft" placeholder="Search the notes" />
        <Input aria-label="Code" variant="quiet" short="xs" defaultValue="4821" />
        <Input aria-label="Locked field" disabled defaultValue="Read only" />
      </Column>
    </Card>
  );
}

function Keys() {
  return (
    <Card>
      <Column gap="sm">
        <Split><Text>Open the palette</Text><Shortcut keys={['Ctrl', 'K']} /></Split>
        <Split><Text>Save</Text><Shortcut keys={['Ctrl', 'S']} /></Split>
        <Split><Text>Go to the inbox</Text><Shortcut keys={['G', 'I']} separator="then" /></Split>
        <Split><Text>Close</Text><Kbd>Esc</Kbd></Split>
        <Text as="p">Press <Kbd inText>N</Kbd> to add an item.</Text>
      </Column>
    </Card>
  );
}

function Layout() {
  return (
    <Column gap="lg">
      <Card>
        <Split>
          <Heading size="card" level={3}>Invoices</Heading>
          <Button size="sm"><Icon name="plus" />New invoice</Button>
        </Split>
      </Card>
      <Card>
        <Cluster gap="sm">
          <Button variant="outline" size="sm">Back</Button>
          <Text variant="muted">Step 2 of 3</Text>
          <Spacer />
          <Button size="sm">Next</Button>
        </Cluster>
      </Card>
      <Card>
        <Cluster gap="sm" wrap={false}>
          <Avatar name="Grace Hopper" size="sm" decorative />
          <Cell grow>
            <Text truncate>Grace Hopper wrote: the compiler is ready, and the tests pass on every machine we have.</Text>
          </Cell>
          <Text variant="note">09:42</Text>
        </Cluster>
      </Card>
      <Grid min="sm">
        <Card title="Revenue" description="This month"><Text numeric variant="strong">€ 48,200</Text></Card>
        <Card title="Orders" description="This month"><Text numeric variant="strong">1,284</Text></Card>
        <Card title="Returns" description="This month"><Text numeric variant="strong">37</Text></Card>
        <Cell span="full"><Text variant="caption">Figures until yesterday, 23:59.</Text></Cell>
        <Cell span={2}><Card title="Trend" description="Two columns wide where the grid has two"><Text variant="soft">Up 12% on the last quarter.</Text></Card></Cell>
      </Grid>
    </Column>
  );
}

function Sections() {
  return (
    <Card>
      <Column gap="lg">
        <Section title="Billing" level={3} icon={<Icon name="payment" />} end={<Button size="sm" variant="ghost">Edit</Button>}>
          <Text as="p" variant="soft">Paid by card ending in 4242, every month on the 3rd.</Text>
        </Section>
        <Section title="Security" level={3} icon={<Icon name="security" />} hairline>
          <Text as="p" variant="soft">Two-step sign-in is on.</Text>
        </Section>
      </Column>
    </Card>
  );
}

function APage() {
  return (
    <Card>
      <Page
        header={<Heading size="card" level={3}>Welcome back</Heading>}
        footer={<Cluster justify="end"><Button variant="ghost">Later</Button><Button>Continue</Button></Cluster>}
      >
        <Text as="p" variant="soft">Three things changed since you last came: two invoices were paid, and one is due on Friday.</Text>
      </Page>
    </Card>
  );
}

function Scrolling() {
  return (
    <Grid min="md">
      <Card title="Today" description="Little to show: nothing to scroll">
        <ScrollArea aria-label="Today's activity" bounded>
          <Column gap="xs">
            {LOG.slice(0, 2).map(({ id, time, text }) => (
              <Cluster key={id} gap="sm" wrap={false}><Text mono variant="muted">{time}</Text><Text>{text}</Text></Cluster>
            ))}
          </Column>
        </ScrollArea>
      </Card>
      <Card title="This morning" description="More than its height: it scrolls">
        <ScrollArea aria-label="This morning's activity" bounded>
          <Column gap="xs">
            {LOG.map(({ id, time, text }) => (
              <Cluster key={id} gap="sm" wrap={false}><Text mono variant="muted">{time}</Text><Text>{text}</Text></Cluster>
            ))}
          </Column>
        </ScrollArea>
      </Card>
    </Grid>
  );
}

function Texts() {
  return (
    <Card>
      <Column gap="sm">
        <Text variant="kicker">Kicker</Text>
        <Text>Body: the text around it.</Text>
        <Text as="p" variant="soft">Soft: running text, the body of a message or a paragraph under a title.</Text>
        <Text variant="strong">Strong: the words that carry a line</Text>
        <Text variant="muted">Muted: words of less weight</Text>
        <Text variant="note">Note: a date, an address</Text>
        <Text variant="caption">Caption: a small line under a thing</Text>
        <Text mono>npm exec --no -- sigrid-catalog Text</Text>
        <Text numeric>1,234.50</Text>
        <Text tone="success"><Icon name="check" />Saved</Text>
        <Text tone="danger"><Icon name="error" />Could not reach the server</Text>
        <Text pre>{'line one\n  line two, indented'}</Text>
      </Column>
    </Card>
  );
}

export const BLOCKS: readonly GalleryBlock[] = [
  { title: 'Icon', components: ['Icon'], node: <Icons /> },
  { title: 'Avatars', components: ['Avatar', 'AvatarGroup'], node: <People /> },
  { title: 'Badges, counts and dots', components: ['Badge', 'Count', 'Dot'], node: <Badges /> },
  { title: 'Button', components: ['Button'], node: <Buttons /> },
  { title: 'Card', components: ['Card'], node: <Cards /> },
  { title: 'Checkbox', components: ['Checkbox'], node: <Checkboxes /> },
  { title: 'Color picker', components: ['ColorPicker'], node: <Colors /> },
  {
    title: 'Dialog and its parts',
    components: ['DialogRoot', 'DialogTrigger', 'DialogContent', 'DialogHeader', 'DialogTitle', 'DialogDescription', 'DialogFooter', 'DialogClose'],
    node: <Dialog />,
  },
  {
    title: 'Dropdown menu and its parts',
    components: [
      'DropdownMenu', 'DropdownMenuTrigger', 'DropdownMenuContent', 'DropdownMenuHeader', 'DropdownMenuGroup', 'DropdownMenuItem',
      'DropdownMenuShortcut', 'DropdownMenuSeparator', 'DropdownMenuLabel', 'DropdownMenuRadioGroup', 'DropdownMenuRadioItem',
      'DropdownMenuCheckboxItem', 'DropdownMenuSub', 'DropdownMenuSubTrigger', 'DropdownMenuSubContent',
    ],
    node: <Menu />,
  },
  { title: 'Heading', components: ['Heading'], node: <Headings /> },
  { title: 'Hover follow', components: ['HoverFollow'], node: <Following /> },
  { title: 'Input', components: ['Input'], node: <Fields /> },
  { title: 'Keys and shortcuts', components: ['Kbd', 'Shortcut'], node: <Keys /> },
  { title: 'Layout: column, cluster, grid, split', components: ['Column', 'Cluster', 'Grid', 'Cell', 'Split', 'Spacer'], node: <Layout /> },
  { title: 'Section', components: ['Section'], node: <Sections /> },
  { title: 'Page', components: ['Page'], node: <APage /> },
  { title: 'Scroll area', components: ['ScrollArea'], node: <Scrolling /> },
  { title: 'Text', components: ['Text'], node: <Texts /> },
];

/** Components of this part of the catalogue the gallery does not draw, each with the reason. */
export const NOT_DRAWN: Readonly<Record<string, string>> = {
  DialogPortal:
    'DialogContent mounts its own portal (and only while the dialog is open); a DialogPortal of its own is mounted whatever the state, so it would put its children over the page',
  DialogOverlay:
    'DialogContent draws its own backdrop; a second DialogOverlay in the same dialog would dim the page twice when it opens, and nothing while it is closed',
  DropdownMenuPortal:
    'DropdownMenuContent mounts its own portal while the menu is open; a DropdownMenuPortal of its own is mounted whatever the state, so it would put its children over the page',
};
