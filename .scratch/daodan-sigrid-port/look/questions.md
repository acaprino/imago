# Decisions for the owner

Five at most. Each has a recommendation; `proposal.md` and `comparison.html` draw the recommended answer.

1. **Boxed keys in Imago's preset?** It changes R5, the must-avoid «Key hints drawn as boxes» and «Keys as words», for the preset only. Recommended: yes, a 20px cap with a hairline, plain text everywhere else, hidden on a phone as today.
2. **The chosen row: keep Sigrid's accent bar, or Xiox's tint alone?** Recommended: keep the bar (R1 unchanged): it tells the choice without colour and costs nothing of Xiox's look.
3. **Xiox's exact colours, and how saturated?** Recommended: Imago's blue slate as written (`#12161E` ground, `#1A202C` sheet) with the Balanced tone, so each accent is Xiox's; this sets R11's Vivid aside for the preset. The chosen row and the muted text stay the engine's (a little more coloured than Xiox's) unless you want a further hook for them.
4. **Compact density and soft radii for every Imago app?** It reverses «Daodan uses Sigrid's normal density» (item 05). Recommended: yes, 32px controls and rows with 4/6/10 radii; the 44px touch floor stays.
5. **Badges with a tone and a dot, and 3:1 borders on fields and outline buttons?** The first is a new `Badge` prop with two new `info` tokens; the second sets aside the owner's light divider of 2026-11-22 for the preset and needs the preset to state its control border. Recommended: yes to both.
