# Steps with a state each in Sigrid

Type: grilling (HITL). Blocked by: none.

## Question

The App page's journey has steps that each keep their own state (done in any order, skipped, failed), buttons on the
current and coming steps, and steps disabled with a reason (Imago's `stepList`). Sigrid's `Steps` moves in order. Does
Sigrid's `Steps` grow these states, or is it a second component?

## Resolution (2026-11-23, decided by Fable on the owner's instruction, closed)

- One component: Sigrid's `Steps` grows. No second component.
- A step says its own state: `StepItem.status` is `done`, `current`, `upcoming`, `error` or `skipped`. A status given
  wins over what `current` works out; `current` becomes optional, and what is written today keeps working.
- `skipped`: the quiet dot with a dash in place of the number, the name in the muted ink, and the word («skipped»,
  `words.steps.skipped`) for screen readers. Every state stays a shape and a word, never a colour alone.
- The piece of line after a step is the accent when that step is done, whatever the order; the others are the divider.
- One step at most has `aria-current="step"`: the first whose state is `current`. The «Step 2 of 4» line and the one
  name a narrow row keeps follow that step.
- Buttons: `select` is `done` (the default, as today) or `any`. With `any` every step is a button, the current one and
  those to come too. The button is the whole step, its dot and its name, 44px with a finger.
- A path whose steps are buttons never hides their names: too narrow for a row, it is drawn as the column.
- A step that cannot be opened carries `unavailable`, the reason as a sentence. It stays in the path of the keyboard
  (`aria-disabled`), does nothing when pressed, and shows the reason in the line under its name, tied to it with
  `aria-describedby`. Never in a `title`.
- Daodan: the journey is `Steps` in a row with `select="any"`; the pipeline is `Steps` in a column with the state and
  the note of each step and no buttons.
- Stays out: Back and Continue buttons (the screen's), a live region (the frame's status row and the notices say what
  changed), a struck-through name for a skipped step, and Ark UI's `Steps`.

Reasons:
- One component: both uses are the same thing, an ordered, numbered path with a state on each step
  (`viewer/app/app.js:333-347`, `519-527`); Imago serves both with `stepList` (`imago/ts/ui/progress.ts:14-72`); «one
  way for each need» (Imago's AGENTS.md) and «no second set of components» (`sigrid/docs/patterns.md`, «A compact bar»).
- States of their own: the pipeline's steps follow their own events, and one may be skipped or fail while others end
  (`app.js:499-517`); `Steps` already has `status: "error"` beside the order
  (`sigrid/src/components/ui/steps.tsx:21`, `64`), so the same field grows.
- The names: Sigrid's own (`steps.tsx:41`, `words.steps`), not Imago's `todo`, `now`, `failed`.
- A shape and a word: `steps.tsx:43` («the one place where the state is a shape and a colour at once»), DESIGN.md
  «Status» («pair with a word»), Marionette's search (Accessibility / Color Only).
- The line by step: `steps.tsx:72` colours it by `index < current`, which has no meaning when steps end out of order.
- One `aria-current`: `progress.ts:66-70` takes the first `now`; the attribute names one place.
- `select="any"`: the journey's four stages are all buttons (`app.js:338-342`); today only a step done is one, and
  only its name is pressed (`steps.tsx:82-85`); DESIGN.md's exception to R7 (44px with a coarse pointer).
- The column when narrow: a row under its step keeps only the current name and hides the others from the eye
  (`steps.tsx:81`), which would leave buttons with no name in sight and a reason nobody reads.
- The reason in sight: Daodan writes it in the `title` of a disabled button (`app.js:343-346`), which the keyboard and a
  finger never reach; DESIGN.md «Tooltip» («it never holds new information»); a disabled item of a Sigrid toolbar stays
  reachable (`sigrid/src/components/ui/toolbar.tsx:2-3`); `description` is already the line under the name
  (`steps.tsx:18-19`).
- Ark UI's `Steps` (5.39.3) counts one index along a line and has no state for a single step: it would take the states
  away again; the ordered list with its words stays (`steps.tsx:7-8`).
- No Back and Continue, no live region: `sigrid/docs/patterns.md`, «Progress of a task» («`Steps` has none»; the job of
  the whole window speaks in the frame's status row).

## Filter by the one-look rule (2026-11-23, coordinator, on the owner's «sì»; open to the owner's correction)

- Dropped: steps with a state each. Sigrid's `Steps` is a path walked in order; Daodan's journey of steps taken in any
  order is an `ItemList` whose rows say their state in words (`meta`), a step not available is `disabled` with its
  reason in `description`, a failure a `Badge` `destructive`.
