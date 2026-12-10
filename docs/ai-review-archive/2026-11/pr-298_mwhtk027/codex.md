The new quota timer retries permanent authorization failures indefinitely instead of ending the expired session. Tests could not run because Vitest dependencies are not installed.

Review comment:

- [P2] Stop quota rechecks on terminal authorization errors — web/src/features/ai/AiRequest.tsx:81-85
  If the session expires while a result page remains open across `resetsAt`, the quota refresh can return 401 after token refresh fails. React Query retains the cached quota and updates `errorUpdatedAt`, so this effect now schedules unauthenticated quota and token-refresh requests every 30 seconds indefinitely. Neither `aiQuotaQuery` nor `AiRequest` handles that authorization error, and completed result queries no longer poll to detect it elsewhere. Handle the query's 401 with `forgetSessionIfUnauthorized` and stop rearming the timer for terminal authorization failures.