The landing preview can populate the shared problem-list cache before authentication is restored, causing incorrect solve-status displays. Tests could not be run because dependencies are not installed in the read-only checkout.

Review comment:

- [P2] Wait for session restoration before fetching the shared list — web/src/features/landing/LandingPage.tsx:486-489
  When a signed-in user reloads `/`, the access token is initially empty while `useAuth()` restores the session. This unconditional query caches an anonymous response without `solveStatus` under the same key used by `ProblemListPage`. Navigating to `/problems` within the 30-second freshness window then reuses that response, showing `—` for every problem’s solve status. Gate this request on session resolution, as `ProblemListPage` already does, or use a separate preview cache.