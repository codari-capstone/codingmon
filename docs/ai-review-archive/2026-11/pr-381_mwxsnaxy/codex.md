The menu order and result-link label match the updated specification. The language-picker change can drop keyboard focus during a data refresh, and its new test does not verify the visible selection indicator.

Full review comments:

- [P2] Preserve radio focus when supported languages change — web/src/features/solve/SolvePage.tsx:196-196
  If a problem refetch adds C++ while the Python radio has keyboard focus, this key remounts the entire picker, including the still-valid Python input. Focus leaves the group, so the user can no longer select C++ with an arrow key. Put the language-list key on `SlidingPill` instead: its observers will reinitialize while React preserves the existing radio.

- [P3] Disable the label transition alongside the pill in reduced motion — web/src/features/solve/LanguagePicker.tsx:33-33
  With reduced motion enabled, `SlidingPill` moves to the selected language immediately, but the old and new labels still fade between colors. Add `motion-reduce:transition-none` to the label so both selection cues update together, as they do in `CycleToggle`.

- [P3] Verify that the language pill reaches the selected radio — web/src/features/solve/SolvePage.test.tsx:932-933
  These assertions still pass if `SlidingPill` is removed or its selector stops matching: they check only the attributes on the labels. Add a browser assertion using the existing `expectPillOn` helper in `web/e2e/motion.spec.ts` to check the pill against the initial label and again after selecting C++. That tests the visible behavior that jsdom cannot measure.