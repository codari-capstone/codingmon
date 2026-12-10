The newly displayed solve statuses can remain incorrect after grading because the report cache is not refreshed. Tests could not be run because dependencies are absent and the workspace is read-only.

Review comment:

- [P2] Refresh recommendation statuses after a submission — web/src/features/report/ReportPage.tsx:289-289
  If a learner submits a recommended problem and returns to a completed report within 30 seconds, these cards retain the old `WRONG`/`UNSOLVED` status even after an accepted result. `learningReportQuery()` inherits the global 30-second `staleTime`, completed reports do not poll, and grading never invalidates `['learning-report']`. Consequently, returning while the cache is fresh leaves the incorrect status visible indefinitely during that visit. Set `staleTime: 0` for the report query or invalidate it when grading finishes.