The picker can present one date with another report’s statistics, and the new queries do not recover correctly from session expiry or a failed history-list request. The updated tests check the picker’s label but do not exercise historical selection.

Full review comments:

- [P2] Keep the selected date and displayed report in sync — web/src/features/report/ReportPage.tsx:297-298
  Selecting an uncached date updates the picker immediately, but `past.data ?? shown` and `keepPreviousData` display another day’s statistics and recommendations without indicating that they are stale. If the request fails, the hero still presents the latest report’s counts under the selected historical date. Keep the picker available, but mark retained content as loading and show a neutral heading on failure unless the available report matches the selected date.

- [P2] Handle expired sessions in both history queries — web/src/features/report/ReportPage.tsx:260-262
  If the session expires after the latest report loads, selecting an older date can return a final 401 after token refresh. Only the latest-report query’s error reaches `forgetSessionIfUnauthorized`, so `RequireAuth` still considers the user signed in and the detail view shows a non-retryable error instead of redirecting to login. A 401 from the date list is ignored entirely. Pass both new query errors through the existing session handler.

- [P2] Show when report history fails to load and offer a retry — web/src/features/report/ReportPage.tsx:260-260
  If the initial date-list request returns a transient 503, its error is discarded and the picker shows only the latest report, exactly as if no history existed. The query disables retries and the app disables refetch on window focus, so waiting or returning to the tab does not restore the missing dates. Keep the latest report usable, but show a list-specific error and retry action beside the picker.

- [P3] Clear the explicit date when reselecting the latest report — web/src/features/report/ReportPage.tsx:320-321
  Returning to the latest option stores its literal date rather than restoring `picked` to `null`. If that report is `FAILED` and a refetch discovers a newer report created in another tab, `reportOptions` removes the old failed date, but `pastDate` still requests it. The native select then displays its first option while the page shows the old failed report. Normalize selection of `shown.reportDate` to `null` so it continues to follow the latest report.

- [P3] Test switching between two distinct report dates — web/src/features/report/ReportPage.test.tsx:187-189
  This assertion passes even if the list request never succeeds or the detail request omits `date`: the page synthesizes the latest option from `shown`, and `storedReport` returns the same payload for every date. Add a component test with two dates and distinct report contents, select the older option, and verify the requested date and displayed statistics. Also verify that the create-today action still depends on the latest report.

- [P3] Return 400 for malformed dates in the report mock — web/src/mocks/handlers.ts:1849-1851
  The new mock treats `?date=invalid` as a missing report and returns 404 with `LEARNING_REPORT_NOT_FOUND`. The [API contract](contracts/openapi.yaml#L718-L721) distinguishes malformed dates (400 without a code) from valid dates with no report (404). Validate the date before the lookup so mock-based tests exercise the same error behavior as the API.