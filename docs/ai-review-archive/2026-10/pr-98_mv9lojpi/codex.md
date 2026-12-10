Authentication transitions have request-ordering and cache invalidation bugs that can undo successful login, restore a failed logout, and retain anonymous problem data after authentication. These issues are separate from the explicitly deferred backend-contract integration.

Full review comments:

- [P2] Cancel pending session queries before caching a successful login — web/src/features/auth/LoginPage.tsx:30-32
  If the initial `/api/me` request is still pending when login succeeds, its pre-login 401 can arrive afterward. `setQueryData` does not cancel that request, so `meQuery` overwrites the authenticated user with `null`, and `RequireAuth` redirects back to login despite the valid session cookie. Await cancellation of `ME_QUERY_KEY` before storing the login response, and test with a delayed initial session response.

- [P2] Prevent immediate session restoration after failed logout — web/src/features/auth/useLogout.ts:23-25
  When logout fails without clearing the session cookie, clearing the cache and navigating to `/problems` mounts `useAuth` with no cached session. Its new `/api/me` request returns the still-authenticated user, immediately undoing the intended local logout. Preserve an explicit signed-out state or expose the logout failure instead. The current failure test misses this because its destination does not mount `useAuth`.

- [P2] Invalidate account-dependent problem data after login — web/src/features/auth/LoginPage.tsx:32-36
  When the problems endpoint omits guest `solveStatus` values as `ProblemSummary` specifies, visiting `/problems` and logging in within 30 seconds reuses the fresh anonymous list cache. Only `['me']` changes; `problemListQuery` uses the same key regardless of authentication, so the newly visible solve-status column shows missing values without fetching the user's statuses. Invalidate or remove the account-dependent queries on login, or include the authenticated identity in their keys.