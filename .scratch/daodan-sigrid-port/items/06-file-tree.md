# The file tree in Sigrid

Type: grilling (HITL). Blocked by: none.

## Question

The App page's pre-map shows a tree of directories or technical units: filtered by a search, folders kept open, a
selection that shows provenance, the focused row kept across a repaint, with the keys of a WAI-ARIA tree (levels,
type-ahead, lazy children, Space and Enter). Imago has it (`fileTree`, 327 lines); Sigrid has none. Does Sigrid get a
tree component ported from Imago's, as a component of its main entry or of an entry of its own?

## Resolution (2026-11-23, owner, closed)

- Sigrid gets a `Tree` built on Ark UI's `TreeView` (the owner: «Sigrid deve usarlo ovviamente»): Ark's behaviour (keys,
  type-ahead, children loaded when a branch opens), the form in Park UI's manner. Imago's `fileTree` is not ported.
- Generic: a tree of things with a name, an icon of the user's pack, a short fact at the end, lazy children, one choice.
- A field inside it filters by name, opens the branches of what it finds and keeps open what the person opened.
- In the main entry, `@acaprino/sigrid`.
- The owner (2026-11-23): the tree is NOT the graph. `Tree` is a list of nested rows of its own, on Ark's `TreeView`;
  `GraphCanvas` (its tree mode included) stays for graphs only. The two share no code.
