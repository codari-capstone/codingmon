Logout does not reliably end authenticated access, and initial session restoration can leave anonymous problem-list data cached. Targeted runtime checks reproduced these issues; the full test suite was unavailable because dependencies are not installed.

Full review comments:

- [P1] Discard refresh results after logout — web/src/api/refresh.ts:53-55
  If a refresh issues a token but its response arrives after `logoutRequest()` completes, this assignment restores the token and the middleware retries with it. `AuthTokenService.logout()` revokes only refresh tokens, so that access token remains usable for up to 30 minutes. Coordinate logout with refresh, or track a session generation so stale refresh results cannot be stored or replayed.

- [P1] Propagate logout to other authenticated tabs — web/src/features/auth/authQuery.ts:73-74
  With two authenticated tabs open, this clears only the current tab's module variable. The other tab retains its bearer token, and the backend's logout does not invalidate existing access tokens, allowing continued submission access and code submission for up to 30 minutes after logout. Broadcast session invalidation to other tabs and clear their tokens and authenticated caches too.

- [P2] Restore authentication before fetching personalized lists — web/src/api/client.ts:71-75
  On reloading `/problems`, the token starts as null and `ProblemListPage` fetches its list concurrently with session restoration. The list request therefore goes out anonymously and succeeds without triggering refresh; the backend omits solve statuses and ignores status filters. Once `/api/users/me` restores authentication, nothing refetches that cached list. Gate the list query on session restoration or invalidate it when restoration succeeds.

- [P2] Remove pending request clones when fetch rejects — web/src/api/client.ts:74-74
  Request clones are removed only by `onResponse`, which does not run when fetch rejects or is aborted. Each transport failure therefore permanently retains its request, including any submission body. Submission-result polling continues after transient failures, so an unreachable API can keep growing this map. Add an `onError` cleanup path that deletes the request ID while preserving the original error.