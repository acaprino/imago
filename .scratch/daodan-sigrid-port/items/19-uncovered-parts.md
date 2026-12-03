# Parts of Daodan's pages no item covered

Type: grilling (HITL). Blocked by: none. Found by the review of items 09–12 (Fable, 2026-11-23).

## Question

Where does each of these go in Sigrid, or does it change in Daodan?

- The «Posizione» breadcrumb with «Su» (`viewer/src/main.tsx:262-266`).
- Inline `<code>` and text toned by severity (`viewer/src/session.tsx:79`): Sigrid's `Text` has neither.
- Reasons and hints kept in `title=`: on disabled controls (`app/app.js:299`, `601`) and on things that are not controls
  (`app/app.js:617`, `947`). Sigrid shows a reason in words, never only in a `title`.
- The small technology images (`markImg`, `app/app.js:615`).
- The end of the status row, which Imago hides under 620px.

## Resolution: filter by the one-look rule (2026-11-23, coordinator, on the owner's «sì»; open to the owner's correction)

- The place with «Su» is `ToolbarTitle` and a `ToolbarButton` «Su»; inline code is `InlineMarkdown`; text toned by
  severity is a `Note` or a `Badge`; a reason kept in `title=` becomes words in a description (Sigrid's `Tooltip` is
  only the name of an icon button); the end of the status row is `AppShell` `status` and `footer`, which give way by
  themselves. The technology marks: a `Thumbnail` on the row, or no image when the name says it (settled in the port).
- Nothing of this is added to Sigrid.
