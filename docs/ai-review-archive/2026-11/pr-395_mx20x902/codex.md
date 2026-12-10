The history picker can label one report's contents with another date while loading and can omit a newer report even after the server lists it. The updated tests do not exercise switching between reports.

Full review comments:

- [P2] Indicate when the selected report is still loading — web/src/features/report/ReportPage.tsx:344-346
  When a user selects an uncached date, the picker immediately shows that date, but `viewed` still contains the previous report. On a slow or paused request, the user can read statistics or follow recommendations believing they belong to the selected date. Keep the previous content if desired, but show a visible, accessible loading status that identifies which report is still on screen until the requested one arrives.

- [P2] Reconcile a newer list entry with the latest report — web/src/features/report/ReportPage.tsx:246-248
  If another tab creates today's report between the latest-report GET and the list GET, the list contains today's date but this filter discards it. When yesterday's report was completed, polling is off, so the page continues to offer to create a report that already exists and the user cannot select it. When the list head is newer than the displayed latest report, refresh the latest detail rather than silently dropping the newer entry.

- [P2] Test selecting a distinct historical report — web/src/features/report/ReportPage.test.tsx:188-189
  This assertion passes using the option synthesized from the latest report alone. The default mock lists at most one report, and `storedReport` returns the same body regardless of `?date=`, so the suite would still pass if selecting a past date never loaded its contents. Add a two-date case with distinct report bodies, select the older option, and assert both the requested date and the statistics shown afterward.

- [P3] Reject nonexistent calendar dates in the report mock — web/src/mocks/handlers.ts:1851-1852
  `Date.parse('2026-02-31')` normalizes to March 3 rather than returning `NaN`. That input therefore reaches the lookup and returns 404 in mock mode instead of the API's 400 for an invalid date. Validate the calendar date strictly, for example by comparing the parsed UTC date string with the input.