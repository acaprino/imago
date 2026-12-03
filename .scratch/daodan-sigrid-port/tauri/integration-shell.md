# Merging `shell-on-sigrid` and `shell-plugin` (Imago), from the page agent's note of 2026-11-24

Verify does not catch these: `tests/demo.mjs` fakes Tauri's `invoke`. All of them are done in the merge, before develop.

1. `examples/demo/src/main.tsx`: `THEME_COMMAND = 'plugin:imago-shell|set_theme'`, `CAPTION_COMMAND = 'plugin:imago-shell|caption'`
   (`CAPTION_EVENT` stays `caption-maximize`), and one invoke of `plugin:imago-shell|ready` after the first paint in a window
   (without it the window stays hidden up to 3 s).
2. `tests/demo.mjs`: the two expected command names, plus one for `ready`.
3. `examples/demo/src-tauri/src/main.rs`: `MATERIAL` is the old Imago ground (#12161E / #F6F7F9). It must be the ground the page
   draws. Coordinator's note: the approved preset (I3) has #12161E as its dark ground, so settle it with the preset; check the light one
   against `look/proposal.md`.
4. `docs/desktop-shell.md` conflicts: page-side paragraphs (1.2, 1.3, 3.3 page text, 3.4, 5) from `shell-on-sigrid`, the crate text and
   section 8 from `shell-plugin`. `docs/using-imago.md` section 4 then names the plugin's commands and the capability
   `imago-shell:default`. `tauri.conf.json` merges by itself.
5. `examples/demo/capture.mjs` reads `IMAGO_DEMO_HOME/window-theme`: check the plugin still writes it there.

Also to prove by hand on a real window, from the merged demo artifact: see the report of `shell-plugin`.
