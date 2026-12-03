# 02: `sigrid-check` reports an app's own classes and CSS

**What to build:** an app that turned the rule on has its CI fail when its sources write a class by hand or carry a CSS file of their own, and pass when a line is excepted with its reason.

**Blocked by:** None (can start immediately).

**Status:** done (2026-11-23)

- [x] A `className` or `class` attribute in a checked source file is a finding with its file and line
- [x] A CSS file in the checked folder is a finding
- [x] The ignore comment with a reason excepts a line; without a reason it does not
- [x] The rule is off by default and an app turns it on in its `sigrid-check.config.json` (owner, 2026-11-23)
- [x] Tests run the command on fixture folders and assert findings and exit codes
- [x] The command's head comment, the README and AGENTS.md say what the rule finds; Sigrid's CI is green

Note from ticket 01: AGENTS.md («How to build a screen», step 3) tells an app to write token classes, and the starter
examples it points to write classes; they change when the rule becomes the default (Not yet specified, in the map).

## Evidence

- Commits on Sigrid's `develop`: b042f7a (the rule, off by default), 77f83fa (its test in node), 2938a84 (review fixes:
  room for a large report, a failed run is exit 2, `process.exitCode`, `…ClassName` props, object keys,
  `setAttribute('class'`, no comparison or `data-class`, every stylesheet, a stylesheet excepted with its reason).
- CI run 45178744931 on 2938a84: green, the 7 tests of `test/sigrid-check.test.ts` and the old ones of `sigrid-check` in
  `test/agents.test.ts` among them.
- Reviews: Spec and Standards (above). Left as judgement: the walk and the text form copy zero-slop-design's (to keep in
  step when it is copied again); `own-class` findings are not in the `known` list; the non-JSON branch has no test.
- The starter examples still write classes: they change when the rule becomes the default (the map's Not yet specified).
