The authentication changes contain reproducible races that can replay requests under another account or overwrite a newer login. Logout failures and the fallback without Web Locks also leave incorrect session state.

Full review comments:

- [P1] Reject retries from an earlier session generation — web/src/api/client.ts:94-98
  If a submission sent as user A receives a delayed 401 after A logs out and user B logs in, `refreshAccessToken(original.token)` returns B's current token because it differs from A's. This then replays A's submission under B's account. Clearing the query cache does not cancel that mutation. Capture the session generation when sending the original request and reject retries across a session change.

- [P1] Prevent an older refresh from overwriting a newer login — web/src/api/refresh.ts:68-69
  A background session refresh can overlap login while `LoginPage` displays its form using cached `['me'] = null`. If login installs user B's token before an earlier refresh for user A completes, this assignment replaces B's token with A's: login does not advance `generation`, so the existing guard permits it. The delayed response can also overwrite B's refresh cookie. Coordinate login with the refresh lock and reject refresh results belonging to an earlier login.

- [P2] Clear local credentials when the logout request rejects — web/src/features/auth/authQuery.ts:72-74
  If the logout fetch rejects, `endSession()` never runs. This matters when the server revokes the refresh family but its response is lost: `useLogout` still clears caches and navigates, yet the retained access token makes the next `/api/users/me` succeed, and other tabs receive no logout notification. Run local session cleanup in a `finally` block while preserving the request failure.

- [P2] Deduplicate refreshes without Web Locks — web/src/api/refresh.ts:72-73
  When `navigator.locks` is unavailable, concurrent 401s in the same tab each execute `run()` and send the same refresh cookie. The backend rotates it for one request and rejects the other with 401. Consequently, one caller receives `null` and can clear the authenticated user even though another refresh succeeded. Keep a shared in-flight promise or queue within the tab independently of Web Locks; only cross-tab coordination needs the browser API.