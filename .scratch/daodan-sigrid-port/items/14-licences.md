# Licence notices of the built pages

Type: research (AFK). Blocked by: none.

## Question

Daodan's Vite build writes `LICENSES.txt` from the packages found in the bundle's `node_modules` paths. With Sigrid,
which notices would be lost (the libraries Sigrid bundles into its `dist`, the fonts it ships without a licence file),
and where does each notice come from so the page keeps them all?

## Resolution (2026-11-23, closed)

Sigrid bundles every dependency but React into its own `dist`, so Daodan's plugin would write one notice,
`@acaprino/sigrid (MIT)`, and lose: 106 bundled packages (MIT, ISC, BSD-3, Apache-2.0; d3 too once `./graph` exists),
SmoothUI, the use-sync-external-store shim, the icon drawings (two under CC BY 4.0) and the fonts IBM Plex Sans and Inter
(OFL 1.1, whose text the package does not ship). Smallest fix: Sigrid's release writes all these notices, and the OFL
text, into the packaged licence after its own MIT text; Daodan changes nothing. Set aside by the owner on 2026-11-23:
not in this effort's spec. Detail: `research/14-licences.md`.
