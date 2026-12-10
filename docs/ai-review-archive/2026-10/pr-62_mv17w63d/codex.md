The external stylesheet introduces a CDN-dependent E2E timeout path, and blocked storage produces inconsistent initial themes. The theme mismatch was reproduced; the full test suite could not run because frontend dependencies are not installed.

Full review comments:

- [P2] Decouple E2E navigation from the font CDN — web/index.html:45-51
  When jsDelivr is slow or unreachable, `media="print"` avoids blocking rendering but still delays the window `load` event. Most navigations and reloads in `layout.spec.ts`, plus both existing smoke tests, wait for `load` by default, so the new external stylesheet can make CI time out despite a working UI. Stub the CDN in a shared test fixture or use navigation waits that do not depend on external fonts.

- [P3] Preserve the OS theme when storage access fails — web/index.html:28-29
  With OS dark mode enabled and localStorage access blocked, this catch leaves the initial page light. However, `readStoredTheme()` returns null and `ThemeProvider` subsequently selects dark, producing a white flash until the dynamic App chunk loads. Catch the storage read separately and still evaluate the OS preference so both initializers resolve the same theme.