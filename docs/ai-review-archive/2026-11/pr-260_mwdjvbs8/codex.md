The new components contain progress-display and accessibility defects. The full test suite could not run because dependencies, including Vitest, are not installed.

Full review comments:

- [P2] Allow the progress fill to disappear at zero — web/src/components/ui/progress.tsx:49-51
  With `value={0}`, the calculated width is `0%`, but `min-w-2.5` still forces a 10px colored fill. An untouched goal therefore appears partially complete. Remove the minimum width or apply it only when progress is positive.

- [P2] Clamp the accessible progress value to its declared range — web/src/components/ui/progress.tsx:42-44
  For `value={150}` and `max={100}`, as exercised by the new test, the visual bar is clamped but `aria-valuenow` exceeds `aria-valuemax`. This violates the progressbar range contract and exposes inconsistent completion information to assistive technology. Clamp the accessible value too; the raw count can remain in the visible text or `aria-valuetext`.

- [P2] Include avatar presence status in its accessible name — web/src/components/ui/avatar.tsx:43-49
  When `status` is supplied, online, away, and offline are represented only by a colored empty span. `data-status` has no accessibility semantics, and the wrapper's accessible name contains only the person's name, so screen-reader users cannot determine their presence status. Include the localized status in the wrapper's accessible name or expose a separately labeled status outside the `role="img"` wrapper.