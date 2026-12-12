// Gallery blocks: layout. The parts an app lays its screens out with, drawn in the content of the shell as an app
// would draw them inside a page: toolbars and their tools, view tabs and document tabs, the menubar, navigation lists,
// the rail and the drawer (closed, its button in the page), the parts of a sidebar's head and foot, panels, the two
// splits, a stack of pages, a pile of sheets, a reading page, a cover, a status bar, and two providers that turn a
// small block (writing from the right, the toolkit's words in Italian). The parts that are the window's frame itself
// are not drawn: the demo's window is one Imago `AppWindow`, which draws them. Zero classes, zero inline styles, zero
// stylesheets.
import { useState } from 'react';
import { WORDS_BY_LANGUAGE, LOCALE_BY_LANGUAGE, WordsProvider, WritingDirectionProvider } from '@acaprino/sigrid';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Cluster,
  Column,
  Count,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  Grid,
  Heading,
  Icon,
  Text,
} from '@acaprino/sigrid/primitives';
import { ArticleHeader, Infobox, OnThisPage, Prose } from '@acaprino/sigrid/components';
import {
  BottomTab,
  BottomTabs,
  ContentSplit,
  CoverLayout,
  DocumentTab,
  DocumentTabs,
  Drawer,
  DrawerButton,
  Menubar,
  NavItem,
  NavList,
  NavPages,
  Panel,
  Rail,
  ReadingLayout,
  SheetPile,
  SidebarAccount,
  SidebarGroup,
  SidebarRow,
  SplitPane,
  StatusBar,
  StatusCell,
  Toolbar,
  ToolbarBrand,
  ToolbarButton,
  ToolbarGroup,
  ToolbarPager,
  ToolbarSearch,
  ToolbarSeparator,
  ToolbarSpacer,
  ToolbarTab,
  ToolbarTabs,
  ToolbarTitle,
  type MenubarMenu,
  type NavPage,
  type SheetPileItem,
} from '@acaprino/sigrid/layout';
import type { GalleryBlock } from './types';

const nothing = () => {};

// Fixed data, so that the screenshots of the test are the same at every run.
const ACTIVITY = Array.from({ length: 24 }, (_, at) => {
  const kinds = ['Synced the calendar', 'Saved the draft', 'Checked the links', 'Uploaded 3 pictures', 'Renamed a folder', 'Shared the report'] as const;
  return { id: `activity-${at}`, time: `10:${String(at * 2).padStart(2, '0')}`, text: kinds[at % kinds.length]! };
});

const MESSAGES = [
  { id: 'm1', from: 'Grace Hopper', subject: 'The March invoice', preview: 'Here is the invoice for the work of March, with the hours.' },
  { id: 'm2', from: 'Alan Turing', subject: 'Notes from Tuesday', preview: 'The notes of the meeting, and the two questions left open.' },
  { id: 'm3', from: 'Ada Lovelace', subject: 'Draft of the talk', preview: 'A first draft: tell me what you would cut.' },
] as const;

const SESSIONS = Array.from({ length: 16 }, (_, at) => ({
  id: `session-${at}`,
  title: ['Fix the login redirect', 'Write the release notes', 'Refactor the sync queue', 'Review the billing tests'][at % 4]!,
  when: `${at + 1} Dec`,
}));

// The toolbars of a program: an editor's bar, with its brand, its groups and its search; a reader's bar, with the title
// of what is open and the way to the one before and the one after.
function Toolbars() {
  const [bold, setBold] = useState(true);
  const [italic, setItalic] = useState(false);
  const [query, setQuery] = useState('');
  const [mailQuery, setMailQuery] = useState('');
  const [position, setPosition] = useState(2);
  return (
    <Column gap="md">
      <Card pad="sm">
        <Toolbar aria-label="Editor">
          <ToolbarBrand name="Notes" page={['Work', 'Launch plan']} />
          <ToolbarSeparator />
          <ToolbarGroup aria-label="Format">
            <ToolbarButton label="Bold" icon={<Icon name="bold" />} shortcut="Ctrl B" pressed={bold} onClick={() => setBold(!bold)} />
            <ToolbarButton label="Italic" icon={<Icon name="italic" />} shortcut="Ctrl I" pressed={italic} onClick={() => setItalic(!italic)} />
            <ToolbarButton label="Underline" icon={<Icon name="underline" />} shortcut="Ctrl U" pressed={false} onClick={nothing} />
          </ToolbarGroup>
          <ToolbarSeparator />
          <ToolbarGroup aria-label="History">
            <ToolbarButton label="Undo" icon={<Icon name="undo" />} shortcut="Ctrl Z" onClick={nothing} />
            <ToolbarButton label="Redo" icon={<Icon name="redo" />} shortcut="Ctrl Y" disabled />
          </ToolbarGroup>
          <ToolbarSpacer />
          <ToolbarSearch label="Search the notes" value={query} onValueChange={setQuery} shortcut="Ctrl F" />
          <ToolbarButton label="Share" icon={<Icon name="share" />} variant="outline" onClick={nothing}>Share</ToolbarButton>
        </Toolbar>
      </Card>
      <Card pad="sm">
        <Toolbar aria-label="Message">
          <ToolbarButton label="Back to the inbox" icon={<Icon name="back" />} onClick={nothing} />
          <ToolbarTitle>The March invoice</ToolbarTitle>
          <ToolbarSpacer />
          <ToolbarPager
            position={position}
            total={6}
            onPrevious={() => setPosition((now) => Math.max(1, now - 1))}
            onNext={() => setPosition((now) => Math.min(6, now + 1))}
            previousLabel="Previous message"
            nextLabel="Next message"
            previousShortcut="K"
            nextShortcut="J"
          />
          <ToolbarSeparator />
          <ToolbarButton label="Archive" icon={<Icon name="archive" />} shortcut="E" onClick={nothing} />
          <ToolbarButton label="Delete" icon={<Icon name="delete" />} shortcut="Delete" onClick={nothing} />
          <ToolbarSearch label="Search the mail" value={mailQuery} onValueChange={setMailQuery} closed="field" />
        </Toolbar>
      </Card>
    </Column>
  );
}

// The views of an app as words in a bar, then the same places stacked as at the foot of a narrow window.
function ViewTabs() {
  const [view, setView] = useState('board');
  const [place, setPlace] = useState('today');
  return (
    <Column gap="md">
      <Card pad="sm">
        <Toolbar aria-label="Project">
          <ToolbarTabs aria-label="Views" value={view} onValueChange={setView} scrollTopOnReselect={false}>
            <ToolbarTab value="board" icon={<Icon name="layout" />}>Board</ToolbarTab>
            <ToolbarTab value="list" icon={<Icon name="bulletList" />}>List</ToolbarTab>
            <ToolbarTab value="calendar" icon={<Icon name="calendarDays" />}>Calendar</ToolbarTab>
            <ToolbarTab value="files" icon={<Icon name="folder" />} disabled>Files</ToolbarTab>
          </ToolbarTabs>
          <ToolbarSpacer />
          <ToolbarButton label="Filter" icon={<Icon name="filter" />} onClick={nothing} />
        </Toolbar>
      </Card>
      <Card pad="sm">
        <Toolbar aria-label="Places">
          <ToolbarTabs aria-label="Places" value={place} onValueChange={setPlace} edge="top" layout="stacked" scrollTopOnReselect={false}>
            <ToolbarTab value="today" icon={<Icon name="now" />}>Today</ToolbarTab>
            <ToolbarTab value="inbox" icon={<Icon name="inbox" />}>Inbox</ToolbarTab>
            <ToolbarTab value="search" icon={<Icon name="search" />}>Search</ToolbarTab>
          </ToolbarTabs>
        </Toolbar>
      </Card>
    </Column>
  );
}

// The places of a phone app at the foot of its screen: with the line, and with the pill and a quick action.
function PhoneTabs() {
  const [first, setFirst] = useState('home');
  const [second, setSecond] = useState('journal');
  return (
    <Grid min="sm">
      <Card pad="sm">
        <BottomTabs aria-label="Places" value={first} onValueChange={setFirst} scrollTopOnReselect={false}>
          <BottomTab value="home" icon={<Icon name="home" />}>Home</BottomTab>
          <BottomTab value="inbox" icon={<Icon name="inbox" />}>Inbox</BottomTab>
          <BottomTab value="tasks" icon={<Icon name="tasks" />}>Tasks</BottomTab>
          <BottomTab value="account" icon={<Icon name="account" />}>Account</BottomTab>
        </BottomTabs>
      </Card>
      <Card pad="sm">
        <BottomTabs
          aria-label="Journal places"
          value={second}
          onValueChange={setSecond}
          mark="pill"
          action={{ label: 'New entry', onClick: nothing }}
          scrollTopOnReselect={false}
        >
          <BottomTab value="journal" icon={<Icon name="journal" />}>Journal</BottomTab>
          <BottomTab value="stats" icon={<Icon name="stats" />}>Stats</BottomTab>
          <BottomTab value="goals" icon={<Icon name="target" />}>Goals</BottomTab>
          <BottomTab value="settings" icon={<Icon name="settings" />}>Settings</BottomTab>
        </BottomTabs>
      </Card>
    </Grid>
  );
}

type Doc = { id: string; title: string; tone?: 'accent' | 'danger'; color?: 'amber' | 'teal' };

const FEW_DOCS: readonly Doc[] = [
  { id: 'trip', title: 'Trip to Lisbon', color: 'teal' },
  { id: 'budget', title: 'Budget 2027', tone: 'accent' },
  { id: 'notes', title: 'Meeting notes' },
];
const MANY_DOCS: readonly Doc[] = [
  'index.ts', 'app-window.tsx', 'shell.tsx', 'focus.ts', 'words.ts', 'preset.ts', 'start.tsx', 'screen-boundary.tsx',
  'main.tsx', 'screens.tsx', 'studio.tsx', 'items.ts',
].map((title, at) => ({ id: `file-${at}`, title, ...(at === 2 ? { tone: 'danger' as const } : {}) }));

function OpenDocuments({ label, start }: { label: string; start: readonly Doc[] }) {
  const [docs, setDocs] = useState(start);
  const [chosen, setChosen] = useState<string | null>(start[0]?.id ?? null);
  const [added, setAdded] = useState(0);
  const close = (id: string) => {
    const at = docs.findIndex((doc) => doc.id === id);
    const left = docs.filter((doc) => doc.id !== id);
    setDocs(left);
    if (chosen === id) setChosen(left[Math.min(at, left.length - 1)]?.id ?? null);
  };
  const add = () => {
    const doc = { id: `new-${added}`, title: `Untitled ${added + 1}` };
    setAdded(added + 1);
    setDocs([...docs, doc]);
    setChosen(doc.id);
  };
  return (
    <DocumentTabs aria-label={label} value={chosen} onValueChange={setChosen} onAdd={add} addShortcut="Ctrl T">
      {docs.map((doc) => (
        <DocumentTab
          key={doc.id}
          value={doc.id}
          icon={<Icon name="fileText" />}
          {...(doc.color ? { color: doc.color } : {})}
          {...(doc.tone ? { tone: doc.tone } : {})}
          onClose={() => close(doc.id)}
        >
          {doc.title}
        </DocumentTab>
      ))}
    </DocumentTabs>
  );
}

function Documents() {
  return (
    <Column gap="md">
      <Card pad="sm">
        <OpenDocuments label="Open documents" start={FEW_DOCS} />
      </Card>
      <Card pad="sm" title="More tabs than room" description="The arrow forward reaches the ones out of sight">
        <OpenDocuments label="Open files" start={MANY_DOCS} />
      </Card>
    </Column>
  );
}

const MENUS: readonly MenubarMenu[] = [
  {
    id: 'file',
    label: 'File',
    items: (
      <>
        <DropdownMenuItem value="new">New note<DropdownMenuShortcut>Ctrl N</DropdownMenuShortcut></DropdownMenuItem>
        <DropdownMenuItem value="open">Open…<DropdownMenuShortcut>Ctrl O</DropdownMenuShortcut></DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem value="export">Export as PDF</DropdownMenuItem>
      </>
    ),
  },
  {
    id: 'edit',
    label: 'Edit',
    items: (
      <>
        <DropdownMenuItem value="undo">Undo<DropdownMenuShortcut>Ctrl Z</DropdownMenuShortcut></DropdownMenuItem>
        <DropdownMenuItem value="redo" disabled>Redo<DropdownMenuShortcut>Ctrl Y</DropdownMenuShortcut></DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem value="find">Find<DropdownMenuShortcut>Ctrl F</DropdownMenuShortcut></DropdownMenuItem>
      </>
    ),
  },
  {
    id: 'view',
    label: 'View',
    items: (
      <>
        <DropdownMenuItem value="zoom-in">Zoom in</DropdownMenuItem>
        <DropdownMenuItem value="zoom-out">Zoom out</DropdownMenuItem>
      </>
    ),
  },
  { id: 'help', label: 'Help', disabled: true, items: <DropdownMenuItem value="about">About</DropdownMenuItem> },
];

function Menus() {
  return (
    <Column gap="md">
      <Card pad="sm">
        <Menubar aria-label="Application menu" menus={MENUS} />
      </Card>
      <Card pad="sm" title="Flush, as in a classic desktop program">
        <Menubar aria-label="Program menu" menus={MENUS} variant="flush" />
      </Card>
    </Column>
  );
}

function Navigation() {
  const [current, setCurrent] = useState('inbox');
  const [projects, setProjects] = useState(true);
  const row = (id: string) => ({ current: current === id, onClick: () => setCurrent(id) });
  return (
    <Grid min="sm">
      <Card>
        <NavList aria-label="Mail folders">
          <NavItem {...row('inbox')} icon={<Icon name="inbox" />} end={<Count value={12} label="unread" />}>Inbox</NavItem>
          <NavItem {...row('sent')} icon={<Icon name="send" />}>Sent</NavItem>
          <NavItem {...row('drafts')} icon={<Icon name="fileText" />} end={<Count value={2} label="drafts" />}>Drafts</NavItem>
          <NavItem {...row('archive')} icon={<Icon name="archive" />}>Archive</NavItem>
          <NavItem icon={<Icon name="delete" />} disabled>Trash</NavItem>
        </NavList>
      </Card>
      <Card>
        <NavList aria-label="Workspaces">
          <NavItem
            {...row('design')}
            icon={<Icon name="layers" />}
            description="4 projects · 2 due this week"
            actions={<Button size="icon-sm" variant="ghost" aria-label="Add a project to Design"><Icon name="plus" /></Button>}
            expanded={projects}
            onExpandedChange={setProjects}
          >
            Design
          </NavItem>
          {projects ? (
            <>
              <NavItem {...row('brand')} level={1} icon={<Icon name="paintbrush" />}>Brand refresh</NavItem>
              <NavItem {...row('site')} level={1} icon={<Icon name="globe" />}>New website</NavItem>
            </>
          ) : null}
          <NavItem {...row('research')} icon={<Icon name="science" />} description="1 project">Research</NavItem>
        </NavList>
      </Card>
    </Grid>
  );
}

function RailBeside() {
  const [current, setCurrent] = useState('home');
  const row = (id: string) => ({ current: current === id, onClick: () => setCurrent(id) });
  return (
    <Card pad="xs">
      <Cluster gap="xs" wrap={false} align="stretch">
        <Rail aria-label="Main" header={<Avatar name="Notes" size="sm" decorative />} footer={<SidebarAccount name="Ada Lovelace" description="ada@example.com" />}>
          <NavItem {...row('home')} icon={<Icon name="home" />}>Home</NavItem>
          <NavItem {...row('search')} icon={<Icon name="search" />}>Search</NavItem>
          <NavItem {...row('inbox')} icon={<Icon name="inbox" />} end={<Count value={3} label="new" />}>Inbox</NavItem>
          <NavItem {...row('settings')} icon={<Icon name="settings" />}>Settings</NavItem>
        </Rail>
        <Column gap="sm" pad="lg">
          <Heading size="card" level={3}>Home</Heading>
          <Text as="p" variant="soft">The rail stays a rail at every width: each place is its icon, with its name as a hint.</Text>
        </Column>
      </Cluster>
    </Card>
  );
}

// The parts of a sidebar's head and foot and its groups, drawn on the page: what the window's own sidebar holds.
function SidebarParts() {
  const [current, setCurrent] = useState('today');
  const [done, setDone] = useState(false);
  const row = (id: string) => ({ current: current === id, onClick: () => setCurrent(id) });
  return (
    <Card>
      <Column gap="sm">
        <SidebarRow
          leading={<Icon name="tasks" />}
          end={<Button size="icon-sm" variant="ghost" aria-label="New list"><Icon name="listPlus" /></Button>}
        >
          Tasks
        </SidebarRow>
        <SidebarGroup label="Favorites" icon={<Icon name="favorite" />}>
          <NavItem {...row('today')} icon={<Icon name="now" />} end={<Count value={5} label="tasks" />}>Today</NavItem>
          <NavItem {...row('upcoming')} icon={<Icon name="calendarDays" />}>Upcoming</NavItem>
        </SidebarGroup>
        <SidebarGroup
          label="Projects"
          icon={<Icon name="folder" />}
          collapsible
          actions={<Button size="icon-sm" variant="ghost" aria-label="New project"><Icon name="plus" /></Button>}
        >
          <NavItem {...row('garden')} icon={<Icon name="sprout" />}>Garden</NavItem>
          <NavItem {...row('move')} icon={<Icon name="luggage" />}>Moving house</NavItem>
        </SidebarGroup>
        <SidebarRow leading={<Checkbox aria-label="Show the done tasks" checked={done} onCheckedChange={(next) => setDone(next === true)} />}>
          Show the done tasks
        </SidebarRow>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarAccount
              name="Grace Hopper"
              description="grace@example.com"
              end={<Button size="icon-sm" variant="ghost" aria-label="Notifications"><Icon name="notifications" /></Button>}
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem value="profile">Profile</DropdownMenuItem>
            <DropdownMenuItem value="settings">Settings</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem value="sign-out">Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Column>
    </Card>
  );
}

// A navigation drawer, closed: its button in a bar of the page opens it.
function DrawerClosed() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('all');
  const row = (id: string) => ({ current: current === id, onClick: () => setCurrent(id) });
  return (
    <Card pad="sm">
      <Toolbar aria-label="Library">
        <DrawerButton always open={open} onOpen={() => setOpen((now) => !now)} label="Open the library's places" />
        <ToolbarTitle>Library</ToolbarTitle>
      </Toolbar>
      <Drawer
        aria-label="Library"
        open={open}
        onOpenChange={setOpen}
        search
        header={<SidebarRow leading={<Icon name="library" />}>Library</SidebarRow>}
        footer={<SidebarAccount name="Alan Turing" description="alan@example.com" />}
      >
        <SidebarGroup>
          <NavItem {...row('all')} icon={<Icon name="all" />}>All books</NavItem>
          <NavItem {...row('reading')} icon={<Icon name="notebook" />} end={<Count value={2} label="reading" />}>Reading</NavItem>
        </SidebarGroup>
        <SidebarGroup label="Shelves" icon={<Icon name="labels" />} collapsible>
          <NavItem {...row('novels')} icon={<Icon name="tag" />}>Novels</NavItem>
          <NavItem {...row('science')} icon={<Icon name="tag" />}>Science</NavItem>
        </SidebarGroup>
      </Drawer>
    </Card>
  );
}

function ActivityRows({ count }: { count: number }) {
  return (
    <Column gap="xs" pad="md">
      {ACTIVITY.slice(0, count).map(({ id, time, text }) => (
        <Cluster key={id} gap="sm" wrap={false}><Text mono variant="muted">{time}</Text><Text>{text}</Text></Cluster>
      ))}
    </Column>
  );
}

function Panels() {
  return (
    <Grid min="sm">
      <Card pad="xs">
        <Panel
          title="Today"
          subtitle="2 events"
          level={3}
          actions={<Button size="sm" variant="ghost"><Icon name="filter" />Filter</Button>}
          footer={<Button size="sm">Export</Button>}
        >
          <ActivityRows count={2} />
        </Panel>
      </Card>
      <Card pad="xs">
        <Panel
          title="This morning"
          subtitle={`${ACTIVITY.length} events`}
          level={3}
          tools={<Button size="sm" variant="outline">Fold all</Button>}
          footer={<Button size="sm" variant="outline">Clear</Button>}
        >
          <ActivityRows count={ACTIVITY.length} />
        </Panel>
      </Card>
    </Grid>
  );
}

function MailSplit() {
  const [chosen, setChosen] = useState<string>(MESSAGES[0].id);
  const [panes, setPanes] = useState<1 | 2>(2);
  const [show, setShow] = useState<'aside' | 'main'>('aside');
  const message = MESSAGES.find(({ id }) => id === chosen) ?? MESSAGES[0];
  return (
    <Card pad="xs">
      <ContentSplit
        asideLabel="Messages"
        show={show}
        onPanesChange={setPanes}
        aside={
          <NavList aria-label="Messages">
            {MESSAGES.map(({ id, from, subject }) => (
              <NavItem key={id} current={id === chosen} description={from} onClick={() => { setChosen(id); setShow('main'); }}>
                {subject}
              </NavItem>
            ))}
          </NavList>
        }
      >
        <Column gap="sm" pad="lg">
          {panes === 1 ? (
            <Cluster><Button size="sm" variant="ghost" onClick={() => setShow('aside')}><Icon name="back" />Messages</Button></Cluster>
          ) : null}
          <Heading size="card" level={3}>{message.subject}</Heading>
          <Text variant="note">{message.from}</Text>
          <Text as="p">{message.preview}</Text>
        </Column>
      </ContentSplit>
    </Card>
  );
}

function SessionsSplit() {
  const [chosen, setChosen] = useState(SESSIONS[0]!.id);
  const session = SESSIONS.find(({ id }) => id === chosen) ?? SESSIONS[0]!;
  return (
    <Card pad="xs">
      <SplitPane
        startLabel="Sessions"
        endLabel="Transcript"
        label="Resize the sessions list"
        defaultSize={260}
        start={
          <NavList aria-label="Sessions">
            {SESSIONS.map(({ id, title, when }) => (
              <NavItem key={id} current={id === chosen} description={when} onClick={() => setChosen(id)}>{title}</NavItem>
            ))}
          </NavList>
        }
      >
        <Column gap="sm" pad="lg">
          <Heading size="card" level={3}>{session.title}</Heading>
          <Text as="p" variant="soft">Started on {session.when}. The agent read the failing test, changed one file and ran the suite again.</Text>
        </Column>
      </SplitPane>
    </Card>
  );
}

const SETTINGS: Readonly<Record<string, { title: string; rows: readonly { id: string; label: string; icon: 'notifications' | 'mail' | 'phone' | 'security' | 'key' | 'appearance' }[] }>> = {
  root: {
    title: 'Settings',
    rows: [
      { id: 'notifications', label: 'Notifications', icon: 'notifications' },
      { id: 'security', label: 'Security', icon: 'security' },
      { id: 'appearance', label: 'Appearance', icon: 'appearance' },
    ],
  },
  notifications: {
    title: 'Notifications',
    rows: [
      { id: 'email', label: 'Email', icon: 'mail' },
      { id: 'phone', label: 'Phone', icon: 'phone' },
    ],
  },
  security: { title: 'Security', rows: [{ id: 'passkeys', label: 'Passkeys', icon: 'key' }] },
};

function SettingsPages() {
  const [pages, setPages] = useState<readonly NavPage[]>([{ id: 'root', title: 'Settings' }, { id: 'notifications', title: 'Notifications' }]);
  const top = pages[pages.length - 1]!;
  const rows = SETTINGS[top.id]?.rows ?? [];
  return (
    <Card pad="xs">
      <NavPages
        pages={pages}
        headingLevel={3}
        onBack={(to) => setPages((now) => now.slice(0, now.findIndex(({ id }) => id === to.id) + 1))}
      >
        <Column pad="md">
          {rows.length > 0 ? (
            <NavList aria-label={top.title}>
              {rows.map(({ id, label, icon }) => (
                <NavItem key={id} icon={<Icon name={icon} />} onClick={() => setPages((now) => [...now, { id, title: label }])}>{label}</NavItem>
              ))}
            </NavList>
          ) : (
            <Text as="p" variant="soft">Nothing more to set here.</Text>
          )}
        </Column>
      </NavPages>
    </Card>
  );
}

const STEPS: readonly SheetPileItem[] = [
  { value: 'capture', title: 'Capture', description: '3 thoughts wait for a place', icon: <Icon name="stickyNote" />, count: 3 },
  { value: 'sort', title: 'Sort', description: 'Give each thought a project', icon: <Icon name="sort" />, tone: 'soft' },
  { value: 'plan', title: 'Plan', description: 'Choose what is done this week', icon: <Icon name="calendarRange" />, tone: 'accent' },
];

function Pile() {
  const [step, setStep] = useState('capture');
  const shown = STEPS.find(({ value }) => value === step) ?? STEPS[0]!;
  return (
    <Card pad="xs">
      <SheetPile aria-label="Steps" items={STEPS} value={step} onValueChange={setStep}>
        <Column gap="sm" pad="lg">
          <Heading size="card" level={3}>{shown.title}</Heading>
          <Text as="p" variant="soft">{shown.description}</Text>
        </Column>
      </SheetPile>
    </Card>
  );
}

function Reading() {
  return (
    <ReadingLayout
      header={<ArticleHeader kicker="Field notes" title="How a hedge is laid" lead="An old craft that keeps a field closed and the birds fed." meta="6 minutes · 2 Dec 2026" headingLevel={3} />}
      index={
        <OnThisPage
          items={[
            { id: 'gallery-reading-why', title: 'Why lay a hedge' },
            { id: 'gallery-reading-when', title: 'When to lay it' },
            { id: 'gallery-reading-how', title: 'How it is done' },
          ]}
          currentId="gallery-reading-why"
        />
      }
      aside={<Infobox title="The hedge" items={[{ name: 'Season', value: 'Winter' }, { name: 'Tools', value: 'Billhook, gloves' }, { name: 'Every', value: '8 to 15 years' }]} />}
      asideLabel="About this page"
    >
      <Prose size="lg">
        <Heading level={4} size="small" id="gallery-reading-why">Why lay a hedge</Heading>
        <Text as="p">A hedge left alone grows up into a row of trees, thin at the foot: sheep walk through it.</Text>
        <Heading level={4} size="small" id="gallery-reading-when">When to lay it</Heading>
        <Text as="p">In winter, when the sap is down and the nests are empty.</Text>
        <Heading level={4} size="small" id="gallery-reading-how">How it is done</Heading>
        <Text as="p">Each stem is cut most of the way through near the ground and bent over, so it lives and grows again from the foot.</Text>
      </Prose>
    </ReadingLayout>
  );
}

function Cover() {
  return (
    <Card pad="xs">
      <CoverLayout
        picture={null}
        alt=""
        name="Stride"
        end={<Button variant="ghost" size="sm">Skip</Button>}
        title="Walk a little further every day."
        description="A plan for your week, one walk at a time."
        headingLevel={3}
      >
        <Column gap="sm">
          <Button>Start walking</Button>
          <Button variant="outline">I have an account</Button>
          <Text variant="note">Your walks stay on this device.</Text>
        </Column>
      </CoverLayout>
    </Card>
  );
}

function Status() {
  return (
    <Card>
      <StatusBar>
        <StatusCell tone="danger">Production</StatusCell>
        <StatusCell tone="success">Connected</StatusCell>
        <StatusCell>3 jobs queued</StatusCell>
        <StatusCell tone="warning">1 warning</StatusCell>
        <StatusCell end mono>v2.4.1</StatusCell>
        <StatusCell mono>14:02</StatusCell>
      </StatusBar>
    </Card>
  );
}

// A part written from the right inside a page written from the left: its element carries the direction (for its text
// and its sides), and the provider gives it to the Ark parts under it (where the menus open, the arrows).
function RightToLeft() {
  const [current, setCurrent] = useState('inbox');
  const row = (id: string) => ({ current: current === id, onClick: () => setCurrent(id) });
  const menus: readonly MenubarMenu[] = [
    { id: 'file', label: 'ملف', items: <><DropdownMenuItem value="new">جديد</DropdownMenuItem><DropdownMenuItem value="open">فتح</DropdownMenuItem></> },
    { id: 'edit', label: 'تحرير', items: <DropdownMenuItem value="undo">تراجع</DropdownMenuItem> },
    { id: 'view', label: 'عرض', items: <DropdownMenuItem value="zoom">تكبير</DropdownMenuItem> },
  ];
  return (
    <WritingDirectionProvider dir="rtl">
      <Column gap="md" dir="rtl" lang="ar">
        <Card pad="sm">
          <Menubar aria-label="قائمة التطبيق" menus={menus} />
        </Card>
        <Card>
          <NavList aria-label="مجلدات البريد">
            <NavItem {...row('inbox')} icon={<Icon name="inbox" />} end={<Count value={4} label="غير مقروءة" />}>البريد الوارد</NavItem>
            <NavItem {...row('sent')} icon={<Icon name="send" />}>المرسل</NavItem>
            <NavItem {...row('archive')} icon={<Icon name="archive" />}>الأرشيف</NavItem>
          </NavList>
        </Card>
      </Column>
    </WritingDirectionProvider>
  );
}

// The toolkit's own words in Italian for one block, whatever the language of the page: the names of the tabs' `+`,
// the place of the pager, the way back of a stack of pages.
function ItalianWords() {
  const [position, setPosition] = useState(3);
  const [pages, setPages] = useState<readonly NavPage[]>([{ id: 'root', title: 'Impostazioni' }, { id: 'privacy', title: 'Privacy' }]);
  return (
    <WordsProvider words={WORDS_BY_LANGUAGE.it} locale={LOCALE_BY_LANGUAGE.it}>
      <Column gap="md" lang="it">
        <Card pad="sm">
          <Toolbar aria-label="Messaggio">
            <ToolbarTitle>Fattura di marzo</ToolbarTitle>
            <ToolbarSpacer />
            <ToolbarPager
              position={position}
              total={8}
              onPrevious={() => setPosition((now) => Math.max(1, now - 1))}
              onNext={() => setPosition((now) => Math.min(8, now + 1))}
            />
          </Toolbar>
        </Card>
        <Card pad="xs">
          <NavPages pages={pages} headingLevel={3} onBack={(to) => setPages((now) => now.slice(0, now.findIndex(({ id }) => id === to.id) + 1))}>
            <Column pad="md">
              <Text as="p" variant="soft">Chi può vedere il tuo profilo e le tue attività.</Text>
            </Column>
          </NavPages>
        </Card>
        <Cluster>
          <Badge variant="secondary">it-IT</Badge>
        </Cluster>
      </Column>
    </WordsProvider>
  );
}

export const BLOCKS: readonly GalleryBlock[] = [
  {
    title: 'Toolbar',
    components: ['Toolbar', 'ToolbarBrand', 'ToolbarTitle', 'ToolbarGroup', 'ToolbarButton', 'ToolbarSeparator', 'ToolbarSpacer', 'ToolbarSearch', 'ToolbarPager'],
    node: <Toolbars />,
  },
  { title: 'Toolbar tabs', components: ['ToolbarTabs', 'ToolbarTab'], node: <ViewTabs /> },
  { title: 'Bottom tabs', components: ['BottomTabs', 'BottomTab'], node: <PhoneTabs /> },
  { title: 'Document tabs', components: ['DocumentTabs', 'DocumentTab'], node: <Documents /> },
  { title: 'Menubar', components: ['Menubar'], node: <Menus /> },
  { title: 'Navigation list', components: ['NavList', 'NavItem'], node: <Navigation /> },
  { title: 'Rail', components: ['Rail', 'NavItem', 'SidebarAccount'], node: <RailBeside /> },
  { title: 'Sidebar groups and rows', components: ['SidebarGroup', 'SidebarRow', 'SidebarAccount', 'NavItem'], node: <SidebarParts /> },
  {
    title: 'Drawer',
    components: ['DrawerButton', 'Drawer', 'SidebarGroup', 'SidebarRow', 'SidebarAccount', 'NavItem'],
    node: <DrawerClosed />,
  },
  { title: 'Panel', components: ['Panel'], node: <Panels /> },
  { title: 'Content split', components: ['ContentSplit'], node: <MailSplit /> },
  { title: 'Split pane', components: ['SplitPane'], node: <SessionsSplit /> },
  { title: 'Nav pages', components: ['NavPages'], node: <SettingsPages /> },
  { title: 'Sheet pile', components: ['SheetPile'], node: <Pile /> },
  { title: 'Reading layout', components: ['ReadingLayout'], node: <Reading /> },
  { title: 'Cover layout', components: ['CoverLayout'], node: <Cover /> },
  { title: 'Status bar', components: ['StatusBar', 'StatusCell'], node: <Status /> },
  { title: 'Right to left', components: ['WritingDirectionProvider'], node: <RightToLeft /> },
  { title: 'Toolkit words in Italian', components: ['WordsProvider'], node: <ItalianWords /> },
];

/** Components of this part of the catalogue the gallery does not draw, each with the reason. */
export const NOT_DRAWN: Readonly<Record<string, string>> = {
  AppShell: 'the frame of the window: the demo window is one (Imago AppWindow), and a second AppShell in the page would nest a frame in the frame',
  ThemeShell: 'an AppShell composed from a theme\'s frame: the frame of a whole window, which the demo window already is (Imago AppWindow)',
  FrameShell: 'an AppShell composed from a FrameDef: the frame of a whole window, which the demo window already is (Imago AppWindow)',
  TitleBar: 'the bar at the top of the window: the demo window draws it (Imago AppWindow), and the shell\'s tests expect one title bar',
  WindowControls: 'the three buttons of the window, in the title bar: the demo window draws them when it is a window of its own (Imago AppWindow)',
  Inspector: 'the frame\'s details column (AppShell inspector): the Items view of the demo draws it beside the list (screens.tsx); in the page it would dock or cover as the frame\'s',
  Sidebar: 'the frame\'s navigation (AppShell sidebar): the demo window draws it (main.tsx); one in the page reads the frame\'s layout and width (AppShellContext, ShellResizeContext) and would resize the window\'s own sidebar',
  PageHead: 'the title bar of a narrow frame (data-slot title-bar, the F6 stop and its h1): one in the page would make a second title bar in the window',
  PillBar: 'alone it floats fixed at the foot of the screen, over the page; inside a frame it is the AppShell bottom bar, which the Imago window owns',
  DirectionProvider: 'the deprecated alias of WritingDirectionProvider, the same function: drawn under its current name in the block «Right to left»',
  IconProvider: 'a provider that draws nothing, chosen once at the app\'s root: the Imago shell mounts it with the look\'s icon pack (ts/shell.tsx)',
  InteractionSound: 'a listener that draws nothing, mounted once at the root: the Imago shell mounts it with the kept sound setting (ts/shell.tsx)',
  InteractionProvider: 'a provider that draws nothing: the bridge of interaction events, shared with CommandsProvider at the root (ts/start.tsx)',
  MotionProvider: 'a provider that draws nothing, at the root: the Imago shell mounts it with the kept motion setting (ts/shell.tsx)',
  PortalContainerProvider: 'a provider that draws nothing: it sends overlays to another document (a popup window, an iframe), which the demo has not',
  TauriNative: 'native integration that draws nothing, mounted once at the root: the Imago shell mounts it (ts/shell.tsx); silent in a browser',
};
