# 16: The port's branch, its baseline and the map page's frame

**What to build:** on the branch `port-sigrid` of Daodan (draft PR to `develop`, own worktree): first a green run of
today's pages (the `built-assets` artifact committed), then the Sigrid dependency by tarball with the lockfile from
CI, the CSS guard, `applyKeptScheme`, the theme, the Italian words, the workflow's order and its typecheck,
`sigrid-check` with `own-class` on `src`; and the map page's frame on Sigrid: title bar with the views, sidebar,
inspector, status, foot with keys, commands, the runs, the failed, empty and loading states, and the project's
information. The canvas is an `Empty` until ticket 17. Spec: behaviours 1-11, 17 (project).

**Blocked by:** None (Sigrid v5.0.0 is released; `fill` is needed only by 17).

**Status:** done (2026-11-24)

- [x] A green run of the pages as they are (the baseline): run 45352414922, after the test's stale count of steps was fixed
- [x] `npm ci`, typecheck, node tests, build, `sigrid-check` on `src` green; `imago-check` narrowed to `app`
- [x] The map page opens on Sigrid in the CI browser: theme commands, the other page following, Ctrl+K, Ctrl+F, F6, foot keys, runs, failed and retry, no runs, project information and its close
- [x] No class and no stylesheet of Daodan's in `src` (own-class clean); Daodan's Python tests green

## Evidence

- Branch `port-sigrid`, draft PR #17. Commits: 18ead3e9f (frame), d6559653b (selectable), 3d5885745 (review fixes and
  the owner's «adeguane lo stile secondo Sigrid»: `frame="sheet"`, one `Panel`, places and things), f598e260f (built
  pages). CI: baseline 45352414922; 45357997047 and 45364669461 (typecheck, node tests, build, `sigrid-check`
  with `own-class`, browser test green; only the assets diff, then committed).
- Reviews: Spec and Standards on 820378336; fixed in 3d5885745 (not reviewed again).
- Left: no Python test ran in CI; lockfile workflow and `lucide-react`, tests' typecheck (`@types/node`) wait for
  ticket 23; choosing again with the inspector open under 1000px waits for the Inspector's fix (15b).
- Choices: closing an element also closes the flow's panel; a flow in the sidebar clears the element.

