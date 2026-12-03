# What each page uses and what Sigrid has

Type: research (AFK). Blocked by: none.

## Question

For each of the two pages of Daodan's viewer (`D:\Projects\daodan\viewer\src` with its React parts, and
`D:\Projects\daodan\viewer\app\app.js`), which Imago exports, React components, `im-` classes and `data-im-` attributes
does it use, and for each one, which Sigrid component or token does the same job today (`D:\Projects\sigrid`, its
`agents/catalog.json`, `src/index.ts`, `DESIGN.md`), or is it a gap? For each gap: what it does on the page, which Imago
source implements it and how large that source is.

## Resolution (2026-11-23, closed)

127 items across both pages: 51 covered by a Sigrid component, 22 by Sigrid's tokens and utilities, 29 partial, 25 gaps.
Largest gaps: the graph view, the file tree, the note. The App page is rewritten in React even where every job is
covered. Detail, with file:line citations: `research/01-inventory.md`.
