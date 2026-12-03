# 14: One icon set, Lucide

**What to build:** Sigrid has one icon set of its own, Lucide (the owner, 2026-11-23: «Sigrid deve avere un suo unico
icon set»; Lucide chosen over a set drawn by Sigrid and the other packs). The other five packs (`duotone`, `solar`,
`fluent`, `emoji`, `twemoji`), the person's choice of a pack and an app's own icons go: every app shows the same icons,
and an icon a function needs that Sigrid lacks is added to Sigrid's names. `Icon` and Sigrid's icon names stay.

**Blocked by:** 10 (the same worktree; 10 adds `folder`, `folderOpen`, `file`).

**Status:** done (2026-11-23), released in v5.0.0

- [x] `Icon` draws Lucide only; `ICON_PACKS`, `IconPack`, `DEFAULT_ICON_PACK`, `isIconPack`, `IconPackChoice` and the
      pack and `icons` of `IconPackProvider` are removed (or the provider goes, if nothing else needs it), with no alias
- [x] The look settings, the theme engine, the showcase and its editor no longer offer a pack; a pack saved in a
      browser before is ignored
- [x] The removed packs' dependencies leave `package.json` and `THIRD_PARTY.md` if the lockfile can follow without an
      install here; otherwise they stay, and the follow-up says how CI regenerates the lockfile
- [x] AGENTS.md («the pack is the user's choice» and the first section: an app's «icon» is its own mark, the icons of
      its interface are Sigrid's one set), the skill, README, inventory say it; removed names are listed where Sigrid
      lists what an upgrade must change
- [x] Tests that iterate the packs are reduced to Lucide; CI green; catalogue from CI
- [x] The release that carries it is a major one (`release:major`): Ethel (8 files) and Qamille (1 file, and it always
      takes Sigrid's latest release) use the pack choice today and must adapt before or with it

## Evidence

- Commits on Sigrid's `develop`: 590a681 (Lucide alone; the other five packs, the pack choice, `IconPackProvider`
  and an app's own icons removed with no alias; `@fluentui/react-icons` and six packages only it needed left
  `package.json` and the lockfile, edited by hand; the generator and the drawn packs removed; AGENTS.md, the skill,
  README with «Upgrading from 4.x», inventory, llms.txt, THIRD_PARTY.md and DESIGN.md say one set), 5541eb4
  (catalogue).
- CI: run 45273932975 on 590a681 failed only on the catalogue; run 45274414218 on 5541eb4 green (`npm ci` accepted
  the lockfile).
- No review subagents: a removal; a search of the repository finds packs only in notes of history and of the upgrade.
- For the release: `release:major`. Ethel (8 files) and Qamille (1 file; it always takes the latest release) must drop
  the pack choice and `IconPackProvider` before or with it.
