The new result flow can expose cached submissions across account changes and leave expired sessions polling indefinitely. The full test suite could not be run because dependencies are not installed.

Full review comments:

- [P1] Scope cached submission results to the authenticated user — web/src/features/result/resultQuery.ts:41-41
  If A's session expires and B signs in without an explicit logout, A's cached results survive: `useSubmit` only clears the authenticated user on 401, and `LoginPage` only removes `['problems']` queries. This user-independent key then exposes A's result when B revisits its URL. Even a subsequent ownership-check 404 does not hide it, because `SubmissionResultPage` retains cached data on errors. Include the authenticated user in the key or clear submission queries whenever identity changes.

- [P2] Recover authentication when a result poll returns 401 — web/src/features/result/SubmissionResultPage.tsx:109-110
  If the session expires after a successful progress response, subsequent 401 responses are hidden by this condition while `resultQuery` continues polling every second. Unlike `useSubmit`, this path never clears the authenticated-user cache, so `RequireAuth` does not redirect and the user sees frozen progress indefinitely without a login prompt. Handle 401 through the authentication recovery flow rather than treating it like a transient network failure.