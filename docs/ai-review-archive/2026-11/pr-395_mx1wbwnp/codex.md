The picker can associate statistics with the wrong date during loading, silently change the report after a refresh error, or hide a newer report returned by the list endpoint. The updated tests do not exercise the main historical-selection flow.

Full review comments:

- [P2] Indicate when the selected report is still loading — web/src/features/report/ReportPage.tsx:340-341
  Selecting an uncached date changes the picker immediately, but `viewed` still contains the previous report. On a slow connection—or indefinitely while an offline query is paused—the heading, statistics, and recommendations appear to belong to the selected date. Keep the previous content if desired, but identify its date and show a loading status until the requested report arrives.

- [P2] Reconcile a newer list entry with the latest-report query — web/src/features/report/ReportPage.tsx:247-248
  If another tab creates today's report after this tab loads yesterday's completed report, retrying a failed list request can return today's entry. This filter silently removes it, and the completed latest-report query does not poll. The picker therefore omits a report the server just returned and still offers to create it. Refetch the latest report when the list's first date is newer than the displayed latest date.

- [P2] Keep a loaded historical report on transient refresh errors — web/src/features/report/ReportPage.tsx:304-306
  `past.isError` also becomes true when a background refetch fails but `past.data` is still available. For example, a 503 on reconnect switches someone reading a historical report to the latest one without them changing dates. Distinguish a failed refresh from an initial load failure: retain the selected report for transient errors with cached data, and report that the refresh failed.

- [P2] Test switching between two distinct reports — web/src/features/report/ReportPage.test.tsx:187-189
  The updated assertion passes using only the option synthesized from the latest report. No test selects an older date, and `storedReport` returns the same payload regardless of the `date` parameter. Dropping that parameter or continuing to render the latest report would therefore leave the suite green. Add a two-date case that verifies the requested date, the displayed historical statistics, and that the create-today action still follows the latest report.

- [P3] Clear the failed date when falling back to the latest report — web/src/features/report/ReportPage.tsx:315-317
  After an initial historical lookup fails, the picker displays the latest date but `picked` still holds the failed date. Its query remains active, so a successful refetch on reconnect can switch the reader back to that historical report even though the message says to select it again. Reset the selection on fallback and track the error message separately so retrying requires an explicit choice.

- [P3] Preserve keyboard focus when retrying the report list — web/src/features/report/ReportAnalysis.tsx:126-126
  After an initial list failure with no cached data, `list.refetch()` changes the query from error to pending. That immediately removes the focused retry button and drops focus to the document body, even if the retry fails and the button reappears. Keep the control mounted while retrying and move focus to the date picker when the list is restored.

- [P3] Reject impossible calendar dates in the report mock — web/src/mocks/handlers.ts:1851-1852
  `Date.parse('2026-02-30')` returns a finite timestamp by normalizing it into March. The mock consequently returns `404 LEARNING_REPORT_NOT_FOUND` for that input instead of the contract's code-less 400. Validate the calendar date strictly, for example by comparing the parsed UTC date string with the input.