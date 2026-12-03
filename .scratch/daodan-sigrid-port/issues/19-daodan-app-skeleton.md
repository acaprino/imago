# 19: The App page's model, frame and repository

**What to build:** the App page's state, server protocol (events stream, token, posts, errors) and storage in a
module without interface, with node tests; the page on Sigrid with its three screens, stage steps, status and server
note, and the repository screen (check, branch, busy, errors). Spec: 1-10, 20-21, 27.

**Blocked by:** 16.

**Status:** implemented (2026-11-24), CI and review pending

- [ ] The model is tested without a browser: frames, events, reconnection, storage, the derived stages and reasons
- [ ] The frame, screens, steps and repository behave in the CI browser as in the list; nothing of `app.js` is called

## Review of 4457fd5e2 (2026-11-24), to fix after 20, 21 and 23 are merged

Model equivalent to `app.js` in the stream, cursors, guards, requests, storage, steps. To fix: identical busy toasts pile up (3 per
loader); engine saved before any `app` frame (server never set, the page leaves «Lettura»); a run re-selected with the same
context never reloads the premap/graph (inherited); double press on «Apri pre-mappa» posts twice (inherited); focus lost when the
pane holding it hides (zoom, phone, «Percorso», palette «Vai…»); details have no live region and no focus return to the
opener; the status row re-announces percents (`role="status"`); `Panel.subtitle` holds slogans; stage reasons barely legible;
`docs/specs/2026-11-16-app-standalone.md:41,62` and `benchmarks/standalone-app/README.md:59` still say Imago; unlisted
changes of spec 20 («Sintesi e grafo» is «Sintesi»; row states derived; heading descriptions dropped). Surface for 20–23:
`Frame` lacks `go`; `Detail` lacks id, opener, key (no `wantGroup`); Ctrl+F on a hidden pane; effects on `symbols`; `useModel`
re-renders on every event (memoise canvas props); `keep({graphOpen})` loads nothing; path paging no longer moves the focus.
