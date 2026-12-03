# Tailwind in Daodan, or Sigrid's components alone

Type: grilling (HITL). Blocked by: none.

## Question

Sigrid's compiled `styles.css` holds only the classes Sigrid uses, so a layout utility Daodan writes (`flex`, `gap-2`,
`grid`) that Sigrid does not use is missing, silently. Either Daodan compiles Tailwind itself on Sigrid's `theme.css`
with an `@source` on Sigrid's sources and writes token utilities for layout (what Sigrid's AGENTS.md allows an app), or
Daodan writes no class at all and every layout, including the 22 places the inventory covered by tokens, is a Sigrid
component. Which?

## Resolution (2026-11-23, owner, closed)

Everything in Sigrid. Daodan writes no class and compiles no Tailwind: it imports Sigrid's compiled `styles.css` and
draws with Sigrid's components alone, layout included. Sigrid gets the layout and text components that replace the 21
layout and text classes of Imago Daodan uses today. Daodan's Vite plugin refuses any CSS that is not Sigrid's.
