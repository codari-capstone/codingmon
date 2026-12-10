The picker can present one date while displaying another report’s results without warning, and returning to the latest report can leave recommendation statuses stale. The changed tests do not exercise an actual historical selection.

Full review comments:

- [P2] Indicate when the selected report is still loading — web/src/features/report/ReportPage.tsx:340-344
  When an uncached date is selected, the picker immediately shows that date, but `viewed` still supplies the previous report’s statistics and recommendation links. On a slow connection—or indefinitely while the request is paused offline—nothing tells the user those results belong to a different date. Keep the previous report visible, but show an accessible loading status that identifies which report is still on screen until the selected one arrives.

- [P2] Refresh the latest report when it is reselected — web/src/features/report/ReportPage.tsx:316-318
  Selecting a past date triggers a fresh request, but selecting the top option only clears `picked`. The latest-report query stays mounted throughout, and a completed report does not poll, so `staleTime: 0` does not refresh it. If a learner solves a recommended problem in another tab while reading history, returning to the latest report still shows the old solve status. Refetch the latest report on this explicit transition too.

- [P2] Test selecting a historical report with distinct content — web/src/features/report/ReportPage.test.tsx:187-191
  The option asserted here is synthesized from the latest report even when the list endpoint returns no dates. This test therefore passes if history loading or the `?date=` request is removed entirely. Add a two-date MSW case with distinguishable report contents, select the older option, and assert both the requested date and the displayed result; also verify that the create-today action still follows the latest report.

- [P3] Reconcile a list that is newer than the latest-report response — web/src/features/report/ReportPage.tsx:246-249
  The detail and list requests read separate snapshots. If another tab creates today’s report after this page fetches yesterday’s completed report but before the list is read, the list contains today’s date and this filter silently drops it. Yesterday remains labeled as the latest report, with an offer to create one that already exists, and completed reports do not poll to correct it. Refetch the latest detail when the list’s first date is newer than the displayed latest date.

- [P3] Reject impossible calendar dates in the report mock — web/src/mocks/handlers.ts:1850-1852
  `Date.parse` normalizes some impossible dates: `2026-02-29`, for example, parses as March 1. The mock consequently returns `404 LEARNING_REPORT_NOT_FOUND` for that input instead of the API’s code-less 400. Validate that the parsed UTC date round-trips to the input before performing the report lookup.