# 27: The logos of services and frameworks on the map

**What to build:** the owner (2026-11-24: «non vedo icone di servizi e framework», «certo, anche nella pagina»): the map page shows the
logos of services (its nodes) and frameworks (the technologies). The envelope already names a service's mark (`mark`);
the map's servers (the static `visual.py serve`, the one the MCP server runs) answer a route that gives the image of a
registry entry, as the App's `/api/app/mark` does; each technology of the envelope says its mark id. The page part
(`GraphNode.image`, a logo in the rows and in «Tecnologie») comes with ticket 26, on Sigrid's release of ticket 25.

**Blocked by:** None (server part); 25 released and 26 (page part).

**Status:** in progress (2026-11-24)

- [ ] The route answers an SVG only for a known registry id, with the same safety as the App's (no file path from the
      outside, the policy kept), in every server that serves the map; nothing on a static export with no registry: 404
- [ ] The envelope's technologies carry their mark id when the registry has one; schema and docs say it; its Python tests
