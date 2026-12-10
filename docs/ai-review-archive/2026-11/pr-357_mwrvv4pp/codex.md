The main subscription-management flows are implemented, but slow requests, renewals, and lost responses can hide a withdrawal warning, reuse old consent, or report the wrong result. These affect decisions about account deletion and recurring billing, not just presentation.

Full review comments:

- [P2] Show the withdrawal warning while the plan is unknown — web/src/features/mypage/MyWithdrawPage.tsx:58-59
  On a cold or slow subscription lookup, `data` is undefined and `error` is null, so this guard hides the warning. `WithdrawSection` is already usable: a Pro member can enter the confirmation phrase and delete the account before learning that the remaining subscription period is forfeited. Show the conditional warning while the lookup is unresolved, or prevent submission until the warning decision is ready.

- [P2] Clear billing consent when a refetch closes the dialog — web/src/features/subscription/MySubscriptionPage.tsx:118-121
  If the cycle change is saved but its response is lost, the refetch closes the dialog here without running `ChangeCycleModal.close` or its success callback. The subscription is still `ACTIVE`, so the modal component stays mounted with its old `agreedTo`. Undoing the change and reopening the dialog in the same period then shows the required consent already checked. Reset consent on every close, including parent-driven closes, and extend the lost-response test through undo and reopen.

- [P2] Revalidate the displayed billing terms before submitting — web/src/features/subscription/SubscriptionActions.tsx:259-262
  The consent check only detects changes already delivered to this tab’s query cache. The app disables `refetchOnWindowFocus`, and this handler sends the PUT without refreshing. If a monthly renewal completes while the dialog is open, the user can confirm the old effective date and the server will accept the change for the following renewal instead. Revalidate the subscription before submitting and require fresh consent if the cycle or period end differs from what was shown.

- [P2] Reconcile lost responses for cancel, resume, and undo — web/src/features/subscription/SubscriptionActions.tsx:47-53
  Only a forward cycle change gets reconciled against the refetched subscription. If the server schedules cancellation but the POST response is lost, the refetch shows `CANCEL_SCHEDULED` and the resume button, yet the same card still tells the user to retry the failed request. Resume and undo-cycle have the same contradiction. For an uncertain transport outcome, use the refreshed status or `nextCycle` to determine whether the requested action took effect before displaying a retry message.

- [P2] Handle a 401 from the withdrawal subscription lookup — web/src/features/mypage/MyWithdrawPage.tsx:55-59
  `Farewell` only observes errors from the activity request. If that request succeeds and the subscription request returns a final 401, `ProNotice` treats it as an unknown plan and leaves the withdrawal form available under an expired session. Pass this query’s error to `forgetSessionIfUnauthorized` as well, so the user is redirected before filling in the confirmation phrase.

- [P3] Reject resuming an expired subscription in the mock — web/src/mocks/fixtures/subscriptions.ts:45-49
  The mock retains `plan: 'PRO'` after a scheduled cancellation passes `currentPeriodEnd`, so this branch can reactivate an expired subscription with a 200. The API contract instead exposes `NONE` and returns 409 for resume once that period ends without a pending renewal. Apply the effective expiry when reading the mock subscription so both GET and resume match production in expiry tests.

- [P3] Wait for the refreshed plan value in error-path tests — web/src/features/subscription/MySubscriptionPage.test.tsx:415-417
  `useSubscriptionAction.onError` starts the refetch without awaiting it, so the mutation alert can appear before the GET updates the card. `await plan()` only waits for a region that already exists; the asserted text can still be the old plan. Wait for the new heading or wrap the text assertion in `waitFor`, here and in the analogous 409 test, so the tests do not depend on MSW response timing.