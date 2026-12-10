The withdrawal flow can complete before a Pro member sees the forfeiture warning. The subscription controls can also accept consent for an outdated billing date or report failure after a change has already been confirmed by the server.

Full review comments:

- [P1] Show the withdrawal warning while subscription status is unknown — web/src/features/mypage/MyWithdrawPage.tsx:58-59
  Before the first subscription request settles, `data` is undefined and `error` is null, so this guard hides the warning. `WithdrawSection` remains usable: on a slow connection, a Pro member can enter the confirmation phrase and delete the account before seeing that the remaining subscription period is forfeited. Show the conditional warning while the status is unknown, or prevent submission until the warning decision is available.

- [P2] Revalidate billing terms before accepting a cycle change — web/src/features/subscription/SubscriptionActions.tsx:231-234
  A subscription tab left open across a renewal can submit the previously displayed date without fetching the new one. The app disables `refetchOnWindowFocus`, and the cycle endpoint accepts the requested cycle and `agreed` without checking the expected period. A monthly subscriber can therefore confirm an annual change for the date just passed even though it will apply a month later. Revalidate before submitting and require fresh consent if the effective date or cycle changed.

- [P2] Bind cycle-change consent to the full billing date — web/src/features/subscription/SubscriptionActions.tsx:189-191
  `end` contains only the month and day. If an annual subscription renews while the change-to-monthly dialog is open, a refetch can move `currentPeriodEnd` forward by a year without changing `terms`. The checkbox stays checked even though the monthly rate now starts a year later. Use the full `currentPeriodEnd` for the consent key and reserve the short date for display.

- [P2] Close the cycle dialog when a refetch confirms the change — web/src/features/subscription/SubscriptionActions.tsx:71-72
  If the server saves a cycle change but its response is lost, `useSubscriptionAction` refetches the subscription. That GET can return `ACTIVE` with the requested `nextCycle` already set. The change button then disappears, but the dialog stays open with an error and an enabled submit button, hiding the card that confirms success. Reconcile the open dialog with the returned `nextCycle` as well as the subscription status.

- [P2] Handle a subscription 401 on the withdrawal page — web/src/features/mypage/MyWithdrawPage.tsx:58-58
  `Farewell` handles only errors from the activity request. If that request succeeds but the subscription request gets a final 401, `ProNotice` treats it as an unknown plan and leaves the withdrawal form available under a stale session. Pass this query's error through `forgetSessionIfUnauthorized` too, so the user is redirected before entering the deletion phrase.

- [P3] Reject resuming an expired subscription in the mock — web/src/mocks/fixtures/subscriptions.ts:49-49
  After a mock subscription is canceled, advancing past `currentPeriodEnd` still lets this branch restore it to `ACTIVE`. The API contract instead treats an expired `CANCEL_SCHEDULED` subscription with no pending renewal as `NONE` and returns 409 on resume. Apply that expiry rule in `subscriptionFor` so mock reads and actions agree and tests cannot resume a plan that production requires the user to purchase again.