A delayed mutation can expose a previous user's report after a session change, and normal date rollover can trigger an incorrect clock warning. The targeted tests could not run because Vitest is not installed.

Full review comments:

- [P1] Reject report responses from a previous session — web/src/features/report/reportQuery.ts:98-101
  If A requests a report, logs out, and B logs in before the POST resolves, this mutation callback still runs after unmount and cache clearing. It cancels B's query and writes A's report into the shared `['learning-report']` cache. The removal in `adoptSession` cannot prevent this later write, so B can see A's statistics and analysis. Verify the originating session before applying mutation callbacks, or isolate the cache by user.

- [P2] Scope the server-clock warning to the request's UTC day — web/src/features/report/ReportAnalysis.tsx:52-55
  After a successful report request, leaving the page open through UTC midnight retains `request.isSuccess` and `request.data` while `today` advances. This condition then becomes true without another request, incorrectly telling the user that the server's day has not elapsed and to wait. Track the request's UTC day or reset its state on rollover so an earlier successful request cannot trigger this warning.