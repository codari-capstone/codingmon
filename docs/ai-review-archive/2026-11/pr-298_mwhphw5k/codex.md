The quota changes can retain false exhaustion messaging after replenishment and miss the server's reset when the client clock runs ahead. Both issues affect AI analysis and code-review panels.

Full review comments:

- [P2] Clear quota-exhaustion messaging after replenishment — web/src/features/ai/AiRequest.tsx:63-66
  After a request returns `AI_DAILY_LIMIT_EXCEEDED`, its mutation remains in the error state until another request. When the new timer fetches a replenished quota, `limitHit` therefore stays true: the remaining count is hidden and the alert claims all uses are exhausted until the following reset, despite the button being enabled. Check current exhaustion as well as the error code, and suppress the obsolete quota error once allowance becomes available.

- [P2] Re-arm the reset check when the quota period has not advanced — web/src/features/ai/AiRequest.tsx:74-78
  If the browser clock runs ahead of the database clock, this timeout fires before the server's midnight and receives the same `resetsAt` and exhausted quota. Because the effect depends only on `resetsAt` and `queryClient`, it never schedules another check. The quota query does not poll, and window-focus refetching is disabled, so the button remains disabled after the actual reset until another fetch occurs. Retry with a bounded delay when the reset response has not advanced to the next quota period.