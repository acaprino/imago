// A screen that fails while it is drawn says so in its own place, and the frame around it stays: the window can still be
// moved and closed, and another view opened. React draws such a place only from a class.
import { Component, type ReactNode } from 'react';
import { Button, Column, Icon, Text } from '@acaprino/sigrid/primitives';
import { Note } from '@acaprino/sigrid/components';
import { focusContent, keepFocus } from './focus.js';
import { useShell } from './shell.js';

function Failed({ error, retry }: { error: unknown; retry: () => void }) {
  const { words } = useShell();
  return (
    <Column pad="lg">
      <Note tone="error" title={words.screenFailed} actions={<Button variant="outline" onAction={retry}><Icon name="refresh" />{words.retry}</Button>}>
        <Text pre data-selectable="">{error instanceof Error ? error.message : String(error)}</Text>
      </Note>
    </Column>
  );
}

interface ScreenBoundaryProps {
  /** What it draws (a view, an item): when it changes the children are drawn again if they had failed, and kept if they had not. */
  of?: unknown;
  children?: ReactNode;
}

const DRAWN = { failed: false, error: undefined as unknown };

/** Draws its children, or what failed in them with a button that draws them again. */
export class ScreenBoundary extends Component<ScreenBoundaryProps, { failed: boolean; error: unknown }> {
  override state = DRAWN;

  static getDerivedStateFromError(error: unknown): { failed: boolean; error: unknown } {
    return { failed: true, error };
  }

  override componentDidUpdate(before: ScreenBoundaryProps, { failed }: { failed: boolean }): void {
    // What failed at this very change would only fail again.
    if (failed && this.state.failed && before.of !== this.props.of) this.setState(DRAWN, keepFocus);
  }

  override render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    // The button goes with the message: the content takes the focus.
    return <Failed error={this.state.error} retry={() => { focusContent(); this.setState(DRAWN); }} />;
  }
}
