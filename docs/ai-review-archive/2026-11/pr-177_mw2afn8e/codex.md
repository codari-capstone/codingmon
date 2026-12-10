Isolated checks confirmed masked 401 handling and broken mock history-to-result navigation. The Vitest suite could not run because web dependencies are not installed.

Full review comments:

- [P2] Check both query errors independently for unauthorized responses — web/src/features/history/ProblemSubmissionsPage.tsx:46-48
  If the problem-info query fails with a non-401 error while the submissions query returns 401, `info.error ?? list.error` selects the former and ignores the expired session. The cached user remains authenticated, so `RequireAuth` does not redirect to login. Check both errors independently so either query can trigger session cleanup.

- [P2] Provide matching details for history fixture submissions — web/src/mocks/handlers.ts:1044-1046
  In a fresh `dev:mock` session, every submission listed here links to a 404 result page: `submissionsOf()` generates IDs such as 23, but the existing `/api/submissions/:id` handler only reads `mockSubmissions`, which starts empty and is populated by POST requests. Provide matching finished-submission details for these fixture IDs so the history-to-result navigation works in mock mode.