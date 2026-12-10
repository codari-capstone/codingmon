The changes introduce cross-tab data loss, incorrect preservation of derived limits, and incomplete synchronization after saves. Frontend dependencies were unavailable, so the test suite could not be run.

Full review comments:

- [P2] Preserve derived Python limits when refreshing problem details — web/src/features/admin/AdminProblemFormPage.tsx:119-122
  With automatic Python limits enabled, change a C++ limit, switch to test cases, save changed cases on a published problem, then save from Basic Info. `StatementTab` sets the derived Python values without `shouldDirty`, so this reset preserves the edited C++ value but restores the old Python value. Since `StatementTab` is unmounted, its calculation does not rerun, and inconsistent limits are submitted. Preserve derived values too, or calculate them when submitting.

- [P2] Preserve unsaved cases across metadata-only refetches — web/src/features/admin/TestCasesTab.tsx:88-91
  For a problem with existing validation results, edit cases or import a ZIP, then save changed language limits in the statement tab. The problem save invalidates this query, and the backend clears validation results, so `cases.data` changes even though the stored case text is unchanged. This unconditional reset silently discards the unsaved case edits. Distinguish background metadata refreshes from initial loading and successful case saves.

- [P2] Lock row edits while a save or ZIP import is pending — web/src/features/admin/TestCasesTab.tsx:226-226
  During a pending save, the textareas, type selectors, and delete buttons remain enabled because this fieldset only checks `locked`. An administrator can edit or delete another row after the request captures its payload, then lose that change when the successful refetch resets the form. ZIP completion similarly overwrites edits made during upload. Disable row editing with `busy` as well, or explicitly preserve edits made after the request started.

- [P2] Restore row metadata after a no-op save — web/src/features/admin/TestCasesTab.tsx:103-105
  Importing a ZIP identical to the stored cases replaces every row's metadata with `null`. Saving that list is a server-side no-op, and React Query's structural sharing retains the existing `cases.data` reference after invalidation. Consequently, the reset effect never runs: successfully saved rows continue displaying '저장 전', without their byte counts or existing validation results. Explicitly synchronize metadata after successful saves even when the fetched data is unchanged.

- [P2] Reveal collapsed rows containing validation errors — web/src/features/admin/TestCasesTab.tsx:187-187
  If an administrator pastes an oversized input or output, collapses that row, and clicks Save, validation prevents submission but its error remains inside the closed `<details>`. The top-level alert only handles `errors.cases.message`, not indexed field errors, and focusing a hidden textarea does not reveal it. Open the invalid rows or display a visible error summary so the failed save has an actionable explanation.