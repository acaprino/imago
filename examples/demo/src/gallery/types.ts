// One block of the components gallery: the Sigrid components it shows (each name as `sigrid-catalog` lists it), and
// how it shows them, as an app on the shell would. The gallery puts each block in its own section of the page.
import type { ReactNode } from 'react';

export type GalleryBlock = {
  /** The section's title, the name of its region for a screen reader and for `tests/demo.mjs`. Unique in the gallery. */
  title: string;
  /** The components of the catalogue this block draws, by their exported names. */
  components: readonly string[];
  /**
   * Why the block keeps the wheel for itself (a canvas that zooms, a terminal that scrolls its own lines), when it does: the
   * wheel test then leaves it out. Absent: a turn of the wheel over the block must scroll something.
   */
  ownsWheel?: string;
  /** The block, drawn with Sigrid's components only. */
  node: ReactNode;
};
