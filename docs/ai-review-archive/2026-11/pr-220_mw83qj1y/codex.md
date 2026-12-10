The native select styling introduces a dark-mode readability regression in both administrator selectors. Tests and browser validation could not be run because dependencies and browsers are unavailable.

Review comment:

- [P2] Preserve theme-aware backgrounds for native select options — web/src/features/admin/BasicInfoTab.tsx:49-49
  In dark mode with light native controls, such as Chromium on a light-themed OS, `UNDERLINE_FIELD` replaces the select's opaque `bg-background` with `bg-transparent`. The options retain the near-white foreground, but the native popup falls back to a white background because neither the options nor the document sets a dark color scheme. This makes unselected choices unreadable; the case-type selector in `TestCasesTab` has the same regression. Keep the underline styling while providing theme-aware option backgrounds or a matching native color scheme.