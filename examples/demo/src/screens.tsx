// The screens of the demo: a list with its details, a form, the words of two views, and one that fails.
import { useState, type RefObject } from 'react';
import { useMedia } from '@acaprino/sigrid';
import { Badge, Button, Cluster, Column, Icon, Input, Select, Switch, Text, Textarea, ToggleGroup, ToggleGroupItem } from '@acaprino/sigrid/primitives';
import { DescriptionList, Empty, FormField, ItemList, ItemRow, SearchField, SettingRow } from '@acaprino/sigrid/components';
import { Inspector, Panel } from '@acaprino/sigrid/layout';
import { useGlass, useNotices, useNotify, useWindow } from '@acaprino/imago';
import { KINDS, STATES, type Draft, type Item, type Kind, type State } from './items';

function StateBadge({ state }: { state: State }) {
  const { tone, label } = STATES.find(({ id }) => id === state)!;
  return <Badge tone={tone}>{label}</Badge>;
}

type ItemsProps = {
  items: readonly Item[]; chosen: Item | null; choose: (item: Item) => void;
  asked: string; ask: (text: string) => void; field: RefObject<HTMLInputElement | null>;
  kind: Kind; filter: (kind: Kind) => void;
  clearFilters: (() => void) | undefined;
};

export function Items({ items, chosen, choose, asked, ask, field, kind, filter, clearFilters }: ItemsProps) {
  // The filter is beside the search where both fit, and under it elsewhere.
  const beside = useMedia('(width >= 620px)');
  const tools = (
    <>
      <Column fill={beside} width={beside ? undefined : 'page'}>
        <SearchField ref={field} aria-label="Search the items" placeholder="Search the items" value={asked} onValueChange={ask} />
      </Column>
      <ToggleGroup aria-label="Which items" value={kind} onValueChange={filter}>
        {KINDS.map(({ id, label }) => <ToggleGroupItem key={id} value={id}>{label}</ToggleGroupItem>)}
      </ToggleGroup>
    </>
  );
  return (
    <Panel title="Items" subtitle={items.length === 1 ? '1 result' : `${items.length} results`} tools={tools}>
      {items.length === 0 ? (
        <Empty
          fill
          title={clearFilters ? 'No matching items' : 'No items yet'}
          action={clearFilters && <Button variant="outline" onAction={() => { clearFilters(); field.current?.focus(); }}>Clear filters</Button>}
        />
      ) : (
        <Column pad="md">
          <ItemList aria-label="Items">
            {items.map((item) => <ItemRow key={item.id} title={item.title} description={item.about} meta={item.size} end={<StateBadge state={item.state} />} current={item === chosen} onClick={() => choose(item)} />)}
          </ItemList>
        </Column>
      )}
    </Panel>
  );
}

export function ItemDetails({ item, close }: { item: Item | null; close: () => void }) {
  const notify = useNotify();
  return (
    <Inspector
      title={item?.title ?? 'Item'}
      open={item !== null}
      onOpenChange={(open) => { if (!open) close(); }}
      footer={item && <Button variant="outline" onAction={() => notify(`«${item.title}» is being checked.`)}><Icon name="refresh" />Check</Button>}
    >
      {item && (
        <Column gap="lg">
          <Cluster><StateBadge state={item.state} /></Cluster>
          <Text as="p">{item.about}</Text>
          <DescriptionList items={[
            { name: 'Size', value: item.size },
            { name: 'Id', value: item.id, code: true },
            { name: 'Check schedule', value: item.nextDailyCheck === undefined ? 'On demand' : 'Every day' },
          ]} />
        </Column>
      )}
    </Inspector>
  );
}

export function Form({ draft, change, invalid }: {
  draft: Draft; change: (patch: Partial<Draft>) => void; invalid: boolean;
}) {
  return (
    <Panel title="New item">
      <Column gap="lg" pad="lg" width="prose">
        <FormField label="Name" required error={invalid ? 'Write a name.' : undefined}><Input value={draft.title} onChange={(event) => change({ title: event.target.value })} /></FormField>
        <FormField label="What it is" help="A sentence for the list."><Textarea value={draft.about} onChange={(event) => change({ about: event.target.value })} /></FormField>
        <FormField label="State"><Select value={draft.state} onValueChange={(value) => change({ state: value as State })} options={STATES.map(({ id, label }) => ({ value: id, label }))} /></FormField>
        <SettingRow
          label="Check it every day"
          description="Runs in the demo when it is open."
          control={<Switch aria-label="Check it every day" checked={draft.daily} onCheckedChange={(daily) => change({ daily })} />}
        />
      </Column>
    </Panel>
  );
}

/** The screen of two views: the words typed in it are said in a notice, or are the title of the window, whose glass is set there. */
export function Words({ view }: { view: 'notices' | 'window' }) {
  const notify = useNotify();
  const window_ = useWindow();
  const [glass, setGlass] = useGlass();
  const notices = useNotices();
  const [words, setWords] = useState('3 items · Imago demo');
  const about = view === 'window'
    ? 'The words are the title of the window, until it has its own again.'
    : 'A notice goes by itself. An error stays until it is closed. A notice with the id of one that is there takes its place, and is read again.';
  return (
    <Panel title={view === 'window' ? 'Window' : 'Notices'}>
      <Column gap="lg" pad="lg" width="prose">
        <Text as="p">{about}</Text>
        <FormField label="Words"><Input value={words} onChange={(event) => setWords(event.target.value)} /></FormField>
        {view === 'window' ? (
          <>
            <Cluster>
              <Button variant="outline" onClick={() => window_.setTitle(words)}>Title of the window</Button>
              <Button variant="outline" onClick={() => window_.setTitle(null)}>Its own title</Button>
            </Cluster>
            {/* With the window in front nothing is said: three seconds to go to another one. */}
            {window_.own && <Cluster><Button variant="outline" onClick={() => setTimeout(() => void window_.tell('Imago demo', words, () => notify('The notice was pressed.')), 3000)}>On the desktop, in three seconds</Button></Cluster>}
            {/* A browser has no glass: the setting is in a window of its own. */}
            {window_.own && <SettingRow label="Glass" description="What is behind the window shows through it" control={<Switch aria-label="Glass" checked={glass} onCheckedChange={setGlass} />} />}
            {window_.own && <SettingRow label="Zoom" description={`${Math.round(window_.zoom * 100)}%`} control={<Button variant="outline" onClick={() => void window_.setZoom(1)}>Reset zoom</Button>} />}
            {/* The place of an engine of its own (a terminal, an editor): the app names it in `ownKeysIn`. */}
            {window_.own && <Text as="p" data-engine="">Its keys are its own: this line is where a terminal would be.</Text>}
          </>
        ) : (
          <>
            <Cluster>
              <Button variant="outline" onClick={() => notify(words)}>The words</Button>
              <Button variant="outline" onClick={() => notify('The item is saved.')}>A notice</Button>
              <Button
                variant="outline"
                disabled={!words} disabledReason="The field is empty"
                onAction={() => setWords('')}
                undo={{ label: 'The words were cleared.', run: () => { setWords(words); notify('The words are back.'); } }}
              >Clear words</Button>
              <Button variant="outline" onClick={() => notify('The server did not answer.', { kind: 'error' })}>An error</Button>
              <Button variant="outline" onClick={() => notify('The server is busy.', { id: 'busy' })}>Always the same</Button>
            </Cluster>
            {notices.items.length > 0 && (
              <>
                <Cluster><Text variant="strong">{notices.unread} to read</Text><Button variant="outline" onClick={notices.read}>Read</Button><Button variant="outline" onClick={notices.clear}>Clear</Button></Cluster>
                <ItemList aria-label="Notices kept">{notices.items.map((item) => <ItemRow key={item.id} title={item.text} unread={item.unread} />)}</ItemList>
              </>
            )}
            <Cluster>{STATES.map(({ id }) => <StateBadge key={id} state={id} />)}<Badge variant="secondary">Neutral</Badge></Cluster>
          </>
        )}
      </Column>
    </Panel>
  );
}

let broken = true;
export const mend = () => { broken = false; };

/** A screen that fails while it is drawn, until it is mended. */
export function Broken() {
  if (broken) throw new Error('The file of this screen could not be read:\nitems.json, line 12');
  return <Panel title="Failure"><Empty fill title="The screen is drawn" description="It failed until it was mended." /></Panel>;
}
