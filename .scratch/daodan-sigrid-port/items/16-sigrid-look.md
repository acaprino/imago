# Sigrid's look after Xiox and Muro

Type: prototype (HITL). Blocked by: none.

## Question

The owner (2026-11-23): Sigrid should take some of the modern, futuristic yet elegant and professional look of Xiox and
Muro (Imago's Smooth look: Segoe UI Variable, 13px text, 32px controls, thin lines, one accent per app in OKLCH,
sheets with 10px corners, translucent grounds on the desktop). Which of these features does Sigrid take, and how far,
without the ONI look? A prototype of one Sigrid screen in a few structurally different variants, for the owner to
choose from. Is it part of this map, or an effort of its own?

## Ruled out of this map (2026-11-23, owner)

An effort of its own, after phase 1: it changes the look of every app on Sigrid, not Daodan's port.

## Note (2026-11-24)

The owner, after seeing Imago's demo live (`imago-demo.exe`, commit 6a3f77a): «ok bello». Not a decision: when the look of
Sigrid is worked on (after the port), ask which traits of that demo to take.

The owner, seeing Daodan's first page on Sigrid (2026-11-24): «è molto diversa dal resto delle altre app...» then «adeguane lo
stile secondo sigrid per favore». Cause found: the first page was laid out by hand in the line frame; Xiox, Shinatama and
Sigrid's workspace example are the sheet frame with one `Panel` (title, subtitle, tools, actions). Corrected in ticket 16
(requirement 14); the same composition holds for every tool app, so tickets 17-23 follow it.

## Decision (2026-11-24, owner)

Look of Xiox (light and dark, dark by default), in Sigrid, for every app; a comparison is approved first. Reference: Imago's capture
`examples/demo/captures/smooth-dark-over-dark.png` (Xiox on Imago «Smooth»), `smooth-light-over-bright.png`, and Xiox's own screenshots.
Open: what of Sigrid's R rules changes (boxed keys R5, status dots on badges R2, accent text).
