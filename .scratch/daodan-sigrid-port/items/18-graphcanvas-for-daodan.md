# GraphCanvas for Daodan: places, model, opening, drawing

Type: grilling (HITL). Blocked by: What GraphCanvas lacks for Daodan.

## Question

How does `GraphCanvas` grow for Daodan: where the places of the nodes come from (dagre, or the app's), whether it keeps
treating every edge as «hangs from» or gains a graph model, who opens a node, how Daodan's drawings (dashed external
nodes, a highlighted flow, toned edges) obey R2 and R4, and whether a node's content is fixed props or a free slot?

## Resolution (2026-11-23, owner, closed)

- Places: `GraphCanvas` lays out with dagre when the app gives no places, and takes the app's places, sizes and edge
  routes when it gives them (Daodan keeps ELK).
- Model: a graph mode with nothing that closes: every node in sight, the arrows move along the edges, not a tree's
  role. Today's tree mode stays for the other apps.
- Opening: in the graph mode, opening is the app's (`onOpen` on a double press or the › button).
- Drawing under Sigrid's rules: an external node has no dashed border (R4) but an «external» word in the muted ink; the
  accent only on the selection and the highlighted flow (R2); observed or sampled edges at rest take tones that are not
  the accent, with dashes and a legend.
- Node content: fixed props (name, up to two more lines, icon, count of hidden ones), no free slot.
