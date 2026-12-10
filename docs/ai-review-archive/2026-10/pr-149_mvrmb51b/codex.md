The new list has session-expiry recovery and search-pagination defects that can leave users in misleading or unrecoverable states. Tests could not run because Vitest is not installed in this checkout.

Full review comments:

- [P2] Clear the cached session when the list request returns 401 — web/src/features/admin/AdminProblemListPage.tsx:84-84
  If the session expires or another tab logs out while this page remains mounted, a subsequent search can return 401 after token refresh fails. Rendering `ErrorState` leaves the cached `['me']` value intact, so `RequireAuth` and the header still consider the administrator logged in, while the error provides no login action. Handle query errors with the existing `forgetSessionIfUnauthorized` helper, as `SubmissionResultPage` does, so the guard redirects to login.

- [P2] Prevent stale pagination from selecting nonexistent result pages — web/src/features/admin/AdminProblemListPage.tsx:132-133
  While a search request is pending, `keepPreviousData` supplies the previous result count and these pagination buttons remain enabled. With the existing 25-item fixture, searching for `두` and clicking Next before the response arrives requests page 2 of a one-result search. The resulting empty content displays “no matching problems” and hides pagination, leaving no way back without changing the search. Prevent navigation using stale search pagination or clamp the selected page against the fresh response before displaying the empty state.