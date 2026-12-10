The new mutation callbacks have two lifecycle races: delayed responses can override subsequent navigation or undo the intended 401 session clearing. Tests could not be run because frontend dependencies are not installed.

Full review comments:

- [P2] Guard navigation after the solve workspace unmounts — web/src/features/solve/submitQuery.ts:62-62
  If the submission response is delayed and the user leaves through an `AppHeader` link or browser Back, this hook-level `onSuccess` still runs after `Workspace` unmounts. The eventual 202 response then redirects them away from their chosen page to the old submission. Scope navigation to the originating workspace's lifetime; hoisting the mutation above the responsive branches already preserves it during resizing.

- [P2] Cancel pending session queries before clearing the user — web/src/features/solve/submitQuery.ts:74-74
  If a background `/api/me` request authenticated before session expiry finishes after this submission's 401, its successful response overwrites the cached `null`. `LoginPage` then sees an authenticated user and redirects back without letting them log in. This can occur because `useAuth` refetches stale session data on mounting while retaining the cached user. Cancel queries for `ME_QUERY_KEY` before setting it to `null`, matching the protection already used for the reverse race in `LoginPage`.