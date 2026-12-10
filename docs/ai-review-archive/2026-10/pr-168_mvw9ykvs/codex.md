The new workflow can silently discard unsaved edits and display cases or validation results belonging to different data. Tests could not be executed because the web dependencies are not installed (`vitest: not found`).

Full review comments:

- [P1] Preserve unsaved cases across tab switches — web/src/features/admin/AdminProblemFormPage.tsx:281-283
  After editing cases or importing a ZIP, switching to another tab and back silently discards the changes. Radix unmounts inactive tab content, and `TestCasesTab` owns its form state, so remounting reloads the saved cases. Lift the draft state above the tab boundary or keep the editor mounted while inactive.

- [P1] Preserve dirty problem fields when saving cases — web/src/features/admin/TestCasesTab.tsx:93-95
  If an administrator edits a published problem's title or statement, then switches tabs and saves changed cases, this invalidation fetches the newly created draft. That changes `loaded` in `AdminProblemFormPage`, whose effect unconditionally calls `form.reset(toForm(loaded))`, erasing the unsaved problem edits. Refresh version metadata and publish conditions without replacing dirty fields in the separate problem form.

- [P2] Hide the latest-only cases tab in historical-version views — web/src/features/admin/AdminProblemFormPage.tsx:230-233
  On `/admin/problems/:id/versions/:versionNo`, this tab is still available, but `TestCasesTab` always fetches `/api/admin/problems/{id}/test-cases`, which returns the latest version's cases. Once versions differ, the historical-version page therefore presents another version's inputs, outputs, and validation results. Hide this tab in historical views until version-specific case retrieval is supported.

- [P2] Associate validation metadata with the original case — web/src/features/admin/TestCasesTab.tsx:201-203
  After deleting a row, subsequent form rows shift indexes but `cases.data` does not. For example, deleting a passing first case makes the formerly failing second case display the first case's passing validation result. ZIP replacement similarly attaches old validation results to unrelated imported cases. Preserve metadata by row identity and clear it for replaced or edited cases instead of indexing the original response.

- [P2] Serialize ZIP imports and case saves — web/src/features/admin/TestCasesTab.tsx:307-308
  ZIP upload remains enabled while a save is pending, and saving remains enabled during an import. If a changed case is saved and a ZIP import finishes before the save's case-list refetch, that refetch triggers `form.reset` and silently replaces the imported cases with the earlier saved values. Make these operations mutually exclusive or prevent older requests from overwriting newer form revisions.

- [P2] Clear the cached session after an unauthorized ZIP request — web/src/features/admin/TestCasesTab.tsx:104-106
  If the session expires before a ZIP upload and token refresh fails, this mutation only displays the 401 message. Unlike the cases query and save mutation, it never calls `forgetSessionIfUnauthorized`, so the cached user remains authenticated and `RequireAuth` does not redirect to login. Add the same unauthorized-error handling to the ZIP mutation.