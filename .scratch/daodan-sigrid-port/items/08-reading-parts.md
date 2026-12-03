# Measures, facts, timeline and legend in Sigrid

Type: grilling (HITL). Blocked by: none.

## Question

The pages show number tiles (Imago's `metric`), lists of names and values (`im-facts`), the steps of a flow as a
timeline (Imago's `Timeline`, whose start line may clash with Sigrid's rule against side rails) and the key of the
graph's edges (`graphLegendHtml`). Does each become a Sigrid component, and in what form under Sigrid's rules?

## Resolution (2026-11-23, owner, closed)

- `Metric`: a number tile (the value large in tabular figures, a label, an optional line of detail), laid out with
  `Grid`; main entry.
- `Facts`: a list of name and value pairs in two compact columns, long values (paths) wrapping.
- `Timeline`: an ordered list of events with a title and a detail, marked by a small order number, with NO line at the
  side (DESIGN.md refuses side rails).
- `GraphLegend` in the `/graph` entry: a sample of each line with its word and its count, made from the same styles and
  tones `GraphCanvas` draws, so the key and the graph cannot part.

## Filter by the one-look rule (2026-11-23, coordinator, on the owner's «sì»; open to the owner's correction)

- Dropped: `Metric`, `Facts`, `Timeline`. Numbers and name–value pairs are rows of a `Table` (or `Text` with a
  `Count`); a timeline is an `ItemList` in order (the title, the detail in `description`, the time in `meta`).
- Kept: `GraphLegend` in `/graph`: nothing in Sigrid says what a line's dash and tone mean.
