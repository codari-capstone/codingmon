The new mutation can expose a previous user's report after an account switch, and the first-report transition lacks reliable screen-reader feedback. The frontend tests could not be run because dependencies are not installed.

Full review comments:

- [P1] Ignore report responses from an ended session — web/src/features/report/reportQuery.ts:91-94
  If user A starts this POST and switches to user B before it resolves, the mutation's hook-level callback still runs after unmounting and cache clearing. It then cancels B's report query and writes A's private report into the shared cache key. The removal in `adoptSession` cannot prevent this later write, and a completed report will not be polled away. Check the initiating session/user before applying the response, or scope the cache key by user.

- [P2] Mount the status region before the first report request — web/src/features/report/ReportPage.tsx:235-239
  When the first report request returns `PENDING`, this branch mounts `AiAnalysis` with its live-region text already populated while removing the focused invitation button. Screen readers do not reliably announce the initial contents of a newly mounted `role="status"`, so users receive no spoken confirmation that generation started or that the statistics are available. Keep an initially empty status region mounted during the no-report state, or explicitly move focus to the returned report.