Theme initialization can flash the wrong background, and storage failures allow OS changes to override explicit user choices. The latter was reproduced with the source callback; the full test suite could not run because dependencies are not installed.

Full review comments:

- [P2] Apply the initial theme before the application loads — web/src/app/ThemeProvider.tsx:18-21
  On a slow initial load or reload with a dark preference, the document can paint with the default white background before this effect runs. `main.tsx` awaits a dynamic import of `App` before mounting the provider; `useLayoutEffect` only prevents paints after that React commit. Initialize the document theme before loading the application bundle to avoid a white flash on dark-mode visits.

- [P3] Retain explicit theme choices when storage is unavailable — web/src/app/ThemeProvider.tsx:28-30
  When localStorage access is blocked or saving fails, `readStoredTheme()` remains null even after the user explicitly chooses a theme. Subsequent OS theme changes therefore overwrite that choice during the same visit, despite `storeTheme` intentionally tolerating storage failures. Track the explicit preference in memory independently of persistence, and use it to decide whether to follow OS changes.