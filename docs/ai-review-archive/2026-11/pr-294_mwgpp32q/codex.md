The new badge watcher permits cross-session cache contamination and stale-response overwrites. It also fails to clear authentication when background requests confirm that the session has expired.

Full review comments:

- [P2] Discard badge responses after the originating session ends — web/src/features/badges/BadgeCelebrator.tsx:75-78
  If user A logs out while this request is pending and user B logs in before it resolves, A's response still writes into the shared `['badges']` cache. Neither logout's `queryClient.clear()` nor `adoptSession` cancels this direct fetch, and the effect has no cleanup guard. If B has already opened the badge page, it can display A's achievements. Cancel or ignore responses belonging to an ended session before updating the cache.

- [P2] Prevent older responses from replacing newer badge snapshots — web/src/features/badges/BadgeCelebrator.tsx:73-78
  When two submissions finish while badge requests overlap, the newer response can arrive first and then be overwritten by the older snapshot here. An already-running badge-page query can similarly overwrite this update. Newly earned badges consequently revert to locked on the open page, with no automatic focus refetch to repair them. Coordinate cancellation or response ordering across writers to `['badges']`, rather than accepting every response unconditionally.

- [P2] Clear authentication when background polling returns 401 — web/src/features/badges/BadgeCelebrator.tsx:55-58
  If the session expires after the user leaves the result page, this watcher can be the only remaining consumer of submission-query errors. A 401 is treated as a finished submission, and the subsequent badge-fetch failure is swallowed without calling `forgetSessionIfUnauthorized`. The cached user therefore remains authenticated and `RequireAuth` does not redirect. Handle unauthorized errors from both background polling and badge fetching through the shared session handler.