# 12: A message that stays in the page

**What to build:** `Note` in the main entry: info, success, warning or error from the toolkit's status tokens, each
with its icon and a word read with it (never colour alone, no accent); a title, a body, an optional list and actions;
an error or a warning announced when it appears; no close button. Park UI's Alert under R4. Spec: `spec-phase-2.md`,
stories 12–14.

**Blocked by:** None (can start immediately).

**Status:** done (2026-11-24), released in v5.0.0

- [x] Four tones, each with its icon and its word, in both schemes and at AA contrast
- [x] Error and warning announced when they appear; info and success not
- [x] Title, body, an optional list and optional actions (R3 kept)
- [x] A border or a shadow, never both (R4)
- [x] Tests through roles and names; README, inventory, showcase; catalogue from CI; CI green

## Evidence

- Commits on Sigrid's `develop`: 6b8c8a9 (`Note`, four tones on the soft status fills, a hidden word, `role="alert"`
  for error and warning), c3c0a1d (review fixes and one look for a failure: the `error` mark is Lucide's CircleX in
  `Note`, `Toasts`, `Progress`, `ProgressSegments`, `ProgressRing`, `Steps` and the attachment viewer, whose failure is
  a `Note`; `Note` remounts on a change of tone; `announce`; `wrap-anywhere`; `common.error`; contrast of the actions'
  labels on the four fills in every theme; tests through roles), 29a1639 (catalogue).
- CI: runs 45285351422 and 45289927378 red only on the catalogue; run 45290364505 on 29a1639 green.
- Review: one reviewer for spec and standards on 6b8c8a9; fixed in c3c0a1d (not reviewed again).
- Left: CopyButton, Tree and the attachments' upload say a failure in words with no mark; the hidden word doubles if a
  title starts with it (the README says not to). Daodan adapts: notes with a title, items as text, completions as toasts.
