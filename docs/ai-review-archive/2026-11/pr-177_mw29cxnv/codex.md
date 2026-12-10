The new views have cross-account cache exposure, incomplete session-expiry handling, stale-history behavior, and a pagination correction bug. Mock result navigation also fails; the full test suite could not be run because web dependencies are not installed.

Full review comments:

- [P1] Isolate history caches when the account changes — web/src/features/history/historyQuery.ts:14-14
  If a session expires and another user logs in within the cache lifetime, these user-independent keys retain the previous user's history. `adoptSession()` removes only `['problems']` and `['submission']`, not the new `['problem-history']` or `['submissions']` caches. Consequently, the next user can see the previous user's problems, verdicts, and submission metadata. Include the user identity in all three query keys or clear these caches during session adoption.

- [P2] Clear the cached session after history requests return 401 — web/src/features/history/SubmissionHistoryPage.tsx:25-26
  If authentication expires while the protected layout remains mounted, a history request can return 401 after token refresh fails. This page only renders `ErrorState`, leaving the cached `['me']` user intact, so `RequireAuth` does not redirect and the header still shows the user as logged in. Unlike `SubmissionResultPage`, neither new history page calls `forgetSessionIfUnauthorized`. Apply that handling to errors from all three history queries so users can sign in again.

- [P2] Refresh cached history after a submission finishes — web/src/features/history/historyQuery.ts:21-24
  When a user visits history, completes another submission, and returns within 30 seconds, these queries reuse the old results without fetching. They inherit the global 30-second `staleTime`, while neither `useSubmit` nor the result page invalidates the new caches. The latest submission and updated solved/attempt counts therefore remain missing; waiting on the page does not refresh them either. Invalidate the history queries on completion or configure them to refetch when revisited.

- [P2] Exclude placeholder data from page correction — web/src/features/history/ProblemSubmissionsPage.tsx:41-41
  When browser-history navigation moves directly between problem routes and the destination query is uncached, `keepPreviousData` supplies the previous problem's total here. Moving from a problem with four submissions to page 2 of one with more than twenty then incorrectly replaces the destination with page 1 before its response arrives. Pass `undefined` while `list.isPlaceholderData` is true, following the existing guard in `ProblemListPage`, so only the destination response can correct its page.

- [P2] Make mock history submissions resolvable by the detail handler — web/src/mocks/handlers.ts:1043-1046
  In `dev:mock`, clicking any fixture submission opens a 404 instead of its result. `submissionsOf()` generates IDs such as 21–24, but the existing `/api/submissions/:id` handler looks exclusively in `mockSubmissions`, which starts empty and is populated only by POST requests. Seed matching completed results or share fixture lookup with the detail handler so the new history-to-result flow works in mock mode.