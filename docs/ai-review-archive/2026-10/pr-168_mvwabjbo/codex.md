The patch introduces silent loss of unsaved edits and can display cases or validation results belonging to another version or row. ZIP concurrency and error-handling gaps also need correction.

Full review comments:

- [P1] Preserve the case form when switching tabs — web/src/features/admin/AdminProblemFormPage.tsx:281-283
  After editing cases or importing a ZIP, switching to another tab silently discards all unsaved changes. Radix unmounts inactive tab content, and `TestCasesTab` owns its form state, so returning recreates the form from the server data. Keep this panel mounted while hidden, or lift its form state above the tab content.

- [P2] Preserve unsaved problem fields when saving cases — web/src/features/admin/TestCasesTab.tsx:93-95
  If an administrator edits the title or statement without saving, then changes and saves cases on a published problem, this invalidation reloads the parent detail with the new draft version. That triggers `AdminProblemForm`'s `form.reset(toForm(loaded))`, silently erasing the unrelated edits. Refresh the version metadata and publish conditions without resetting dirty problem fields.

- [P2] Hide the latest-only cases tab on historical version pages — web/src/features/admin/AdminProblemFormPage.tsx:230-233
  This condition also exposes the cases tab on `/admin/problems/:id/versions/:versionNo`, but `TestCasesTab` always requests `/test-cases`, which returns the latest version's cases. After creating v2, viewing v1 therefore shows v2's cases under the v1 heading; `locked` only prevents editing. Hide this tab on historical pages unless it can load the selected version's cases.

- [P2] Keep validation results associated with their original cases — web/src/features/admin/TestCasesTab.tsx:202-203
  Removing a row shifts the form indexes without shifting `cases.data`, so subsequent rows display another case's validation result. Importing a ZIP similarly attaches the previous cases' results to unrelated imported content. Preserve the association between saved metadata and surviving rows, and show an unsaved/unvalidated status for replacement or edited cases instead of selecting results by the current index.

- [P2] Prevent ZIP imports and saves from overlapping — web/src/features/admin/TestCasesTab.tsx:322-324
  While a ZIP request is pending, this button remains enabled and submits the previous cases before the imported list arrives. Conversely, ZIP import remains enabled during a save, allowing the save-triggered refetch and `form.reset` to overwrite newly imported cases. Disable conflicting actions while either mutation is pending so users cannot save the wrong list or lose an import.

- [P2] Reveal collapsed rows containing validation errors — web/src/features/admin/TestCasesTab.tsx:155-155
  If an administrator enters an oversized input/output, collapses that row, and saves, validation blocks submission but renders the error only inside the closed `details`. There is no visible error summary or invalid-submit handler to open the affected row, so Save appears to do nothing. Expand the first invalid row or surface its error outside the collapsed content.

- [P2] Clear the cached session when ZIP import returns 401 — web/src/features/admin/TestCasesTab.tsx:110-112
  If the session expires while this tab is open and ZIP import returns 401 after the refresh attempt, this mutation only displays an error. Unlike case loading and saving, it never calls `forgetSessionIfUnauthorized`, so `RequireAuth` continues seeing the cached authenticated user instead of redirecting to login. Add the same unauthorized-session handling to the ZIP mutation's error callback.