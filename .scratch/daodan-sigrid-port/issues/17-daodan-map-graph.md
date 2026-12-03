# 17: The map page's canvas, filters, elements and flows

**What to build:** the graph of the map page on `GraphCanvas` (`model="graph"`, ELK's places and routes,
`layoutKey`, several chosen ids, `steps` for a flow, external, counts, labels on choice, `fill`), the filters and
the place row, the sidebar's flows and elements (icons by Sigrid's names), the entity's details in the inspector.
Spec: 12-17.

**Blocked by:** 15 (and the release of Sigrid that carries it), 16.

**Status:** implemented (2026-11-24), review findings in ticket 26; CI 45396026932 and 45397882872 green

- [ ] The scene mapping is a tested module; the canvas draws ELK's places and routes and fits again on `layoutKey`
- [ ] Choose, open (double press, the arrow), Escape, Ctrl+F, filters and their reset, several places of one entity, flows
- [ ] Wait, failure with retry and empty canvas as `Progress`, `Note`, `Empty`; the CI browser test covers them
