# 18: The map page's session, findings and other export

**What to build:** the session and review (`Disclosure`, its content drawn only while open, forms, requests,
findings that select their file, gaps), the dialog for another export with `FileDrop`, and the map part of
`browser.mjs` complete with roles and names. Spec: 18-19.

**Blocked by:** 17.

**Status:** implemented (2026-11-24), review findings in ticket 26; CI 45396026932 and 45397882872 green

- [ ] The session polls only while open; a finding selects its file; the forms post and say what failed
- [ ] Another export is opened by drop or by choice and replaces the map
- [ ] The map page is whole: `sigrid-check` with `own-class` clean on `src`, the map's browser test green in CI
