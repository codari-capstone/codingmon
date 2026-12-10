The payment filter and count use the intended API, but a quick return from PortOne can leave resolved payments flagged, and a slow payment lookup hides working report controls. The member list also presents a provisional billing cycle as confirmed and can show incorrect subscription data in mock mode.

Full review comments:

- [P2] Refresh payment alerts on every return to the tab — web/src/features/admin/adminUserQuery.ts:50-50
  `refetchOnWindowFocus: true` only refetches stale queries. `createQueryClient()` sets a 30-second `staleTime`, so an operator who resolves a payment in PortOne and switches back within 30 seconds still sees the old count. The filtered member list has the same problem at `AdminMembersPage.tsx:91`, and neither query automatically refetches when those 30 seconds expire. Use `'always'` for focus refresh on the count and filtered list, and test a return while the cached response is still fresh.

- [P2] Keep report controls usable while the payment count loads — web/src/features/admin/AdminDashboardPage.tsx:80-83
  If the reports request succeeds but `/api/admin/users` is slow or stalled, `invisible` hides the already-available report counts and their action from both sighted and keyboard users. It also reserves only the report card’s height: below `lg`, a positive payment count still inserts a second card and pushes the visible recent-report links down. Give the payment card its own loading space rather than gating the report card on an unrelated request.

- [P2] Mark the billing cycle as provisional for pending renewals — web/src/features/admin/AdminMembersPage.tsx:54-55
  When a monthly subscriber switches to annual billing and the renewal result is unknown, `Subscription.cycle` is already `YEARLY`: the API returns the pending payment’s cycle, not a confirmed annual renewal. This cell displays an unqualified `프로 연간`, while the `확정 전` badge and its explanation refer only to the deadline. Indicate that both the displayed cycle and the end date depend on confirmation so an operator does not read the annual charge as settled.

- [P3] Use current mock subscriptions for the new member columns — web/src/features/admin/AdminMembersPage.tsx:259-259
  In `dev:mock`, starting a subscription updates the store read by `subscriptionFor(id)`, but the admin list returns the separate `freeSubscription(id)` snapshot created by `seedAdminUsers()`. A member who just subscribed therefore still shows `무료` and no deadline in the new columns. Have the admin list mock read the same subscription store at response time; the tests that replace the entire list response cannot catch this mismatch.