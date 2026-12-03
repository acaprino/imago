# Messages, waiting and empty states in Sigrid

Type: grilling (HITL). Blocked by: none.

## Question

Both pages show about twenty messages that stay on the page (errors, warnings, gaps, info, often with actions: Imago's
`noteHtml` with four tones), panels that are empty, failed or loading (Imago's `panelStateHtml`: skeleton rows, an error
layer with `role="alert"`, a loading panel shown only after 300ms), and a spinner while the graph is laid out or a
button is busy. Sigrid has `Empty`, `Button loading` and `Progress`, and refuses looping motion except skeletons.
Which components does Sigrid add (a note, a panel state with its delay), and what replaces each spinner?

## Resolution (2026-11-23, owner, closed)

- Sigrid adds `Note`: a message that stays in the page, with a title, its text, an optional list and actions; four
  tones (info, success, warning, error), each said with an icon and a word, never by colour alone; an error or a
  warning is announced at once; the form of Park UI's Alert.
- Sigrid adds `PanelState`: one part for a panel that is empty (Sigrid's `Empty`), loading (skeleton rows, the one loop
  DESIGN.md allows, shown only after 300ms so a quick load does not flash) or failed (an announced error with «Retry»).
- No spinner: a busy button is `Button loading`, a wait of unknown length is `Progress` with no value or words alone, a
  panel that loads is the skeleton.
- The owner, on why Sigrid lacked them: Ethel, Qamille and Triage never needed a message that stays or a panel that
  loads slowly; Daodan, a tool that waits for its server, does at every step.

## Filter by the one-look rule (2026-11-23, coordinator, on the owner's «sì»; open to the owner's correction)

- Kept: `Note`, a message that stays in the page with its tone (info, success, warning, error), announced. No part of
  Sigrid does it: `Toasts` go away, `Empty` is an empty view. The form of Park UI's Alert.
- Dropped: `PanelState` and the skeleton. Empty is `Empty`; failed is `Empty` with the reason and a «Riprova» `Button`;
  loading is `Progress` with no value (its words say «in progress») or `Button loading`.
- Kept: no spinner.

## Amended (2026-11-24, coordinator, under the one-look rule, after the review of `Note`)

- A failure has one look: a `Note` with `tone="error"`, with «Retry» as its action when it can be retried, also for a
  panel that failed; `Empty` is only for «nothing here». The failure's mark is the circled X (`error`) everywhere:
  `Note`, `Toasts`, `Progress`, `Steps`, the attachment viewer. This replaces «failed is `Empty` with the reason and a
  «Riprova» `Button`» above.
