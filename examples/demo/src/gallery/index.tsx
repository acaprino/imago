// The components gallery: every component of the Sigrid catalogue, drawn in the shell's content as an app would draw
// it, each in a section of its own. `tests/demo.mjs` turns the wheel over each section and checks that something
// scrolls (a box with more to show, or the page), and that every component of the catalogue is in a block here or
// named in `NOT_DRAWN` with the reason. Zero classes, zero inline styles, zero stylesheets.
import { Column, Heading, Section, Text, TextList } from '@acaprino/sigrid/primitives';
import type { GalleryBlock } from './types';
import * as PRIMITIVES_A from './primitives-a';
import * as PRIMITIVES_B from './primitives-b';
import * as COMPONENTS_A from './components-a';
import * as COMPONENTS_B from './components-b';
import * as LAYOUT from './layout';
import * as ASSEMBLIES_A from './assemblies-a';
import * as ASSEMBLIES_B from './assemblies-b';
import * as EXTRAS from './extras';

const PARTS = [PRIMITIVES_A, PRIMITIVES_B, COMPONENTS_A, COMPONENTS_B, LAYOUT, ASSEMBLIES_A, ASSEMBLIES_B, EXTRAS];

export const BLOCKS: readonly GalleryBlock[] = PARTS.flatMap((part) => part.BLOCKS);

/** Components of the catalogue the gallery does not draw, each with the reason. */
export const NOT_DRAWN: Readonly<Record<string, string>> = Object.assign({}, ...PARTS.map((part) => part.NOT_DRAWN));

export function Gallery() {
  return (
    <Column gap="xl" pad="xl">
      <Column gap="xs">
        <Heading level={1} size="page">Components</Heading>
        <Text as="p" variant="muted">Every component of Sigrid, in the window of the shell.</Text>
      </Column>
      {/* Each block says first which components it draws, then why it keeps the wheel when it does: the test reads both. */}
      {BLOCKS.map(({ title, components, ownsWheel, node }) => (
        <Section key={title} title={title}>
          <Text as="p" variant="note">{components.join(' · ')}</Text>
          {ownsWheel ? <Text as="p" variant="note">Keeps the wheel: {ownsWheel}</Text> : null}
          {node}
        </Section>
      ))}
      <Section title="Not drawn here">
        <TextList items={Object.entries(NOT_DRAWN).map(([name, reason]) => `${name}: ${reason}`)} />
      </Section>
    </Column>
  );
}
