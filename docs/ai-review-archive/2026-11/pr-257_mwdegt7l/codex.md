The selection-control migration introduces accessibility regressions in forced-colors mode and read-only admin views. Automated suites could not be run because frontend dependencies are not installed.

Full review comments:

- [P2] Preserve choice indicators in forced-colors mode — web/src/components/ui/checkbox.tsx:18-21
  With Windows High Contrast (`forced-colors: active`), browsers suppress box shadows. These styles hide the native input while drawing the replacement outline—and Radio's checked indicator—entirely with shadows. Consequently, `LanguagePicker` no longer visibly distinguishes the selected submission language, and filter checkboxes lose their boundaries. Add a forced-colors fallback that exposes the native controls or uses system-color borders and selection indicators.

- [P2] Keep historical admin values at readable opacity — web/src/components/ui/checkbox.tsx:14-15
  When viewing `/admin/problems/:id/versions/:versionNo`, `AdminProblemForm` disables the enclosing fieldset to make historical values read-only. This selector also matches those inherited-disabled inputs, dimming their tag labels and Python-override setting to 50% opacity; light-theme label contrast drops from 16.24:1 to 3.22:1. The page's existing foreground-color override cannot undo parent opacity. Preserve full-opacity labels for read-only records rather than styling them as unavailable choices.