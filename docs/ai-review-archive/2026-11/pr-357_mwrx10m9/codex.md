A Pro subscriber can complete withdrawal before seeing the refund warning, and a long-lived subscription dialog can submit consent for an outdated effective date. Mutation feedback can also contradict the server state during or after a refetch.

Full review comments:

- [P1] Warn about subscription loss while withdrawal status is unknown — web/src/features/mypage/MyWithdrawPage.tsx:58-59
  While the subscription GET is pending, `data` is undefined and `error` is null, so this returns nothing. `WithdrawSection` is already usable: a Pro subscriber can paste the confirmation phrase and delete the account before a slow lookup finishes, without seeing that the subscription ends immediately or that a refund must be requested first. Show the conditional warning while the plan is unknown, or gate submission until the lookup settles.

- [P2] Revalidate billing terms before submitting a cycle change — web/src/features/subscription/SubscriptionActions.tsx:266-269
  The consent check only notices changes that reach this tab's query cache. `createQueryClient()` disables refetch on window focus, and subscription mutations in another tab do not invalidate this cache. If a user leaves the dialog open across a monthly renewal, they can return and confirm the old effective date; the server accepts the PUT for the following renewal instead. Revalidate the subscription before submitting and require fresh consent if the cycle or period end has changed.

- [P2] Reconcile a lost mutation response before prompting a retry — web/src/features/subscription/useSubscriptionAction.ts:29-29
  If the server saves a change but the response is lost, this fire-and-forget invalidation puts the mutation into its error state before the follow-up GET finishes. On a slow GET, the dialog announces a failure and re-enables confirmation even though the change already took effect. Keep ambiguous outcomes in a checking state until the refreshed subscription can be compared with the requested action; only then show the retry prompt if needed.

- [P2] Clear success messages that contradict the current subscription — web/src/features/subscription/SubscriptionActions.tsx:63-65
  `act.isSuccess` persists until another action or unmount, and `DONE` reads the old mutation response rather than the subscription now shown on the card. For example, after a successful resume, a reconnect refetch can pick up a cancellation from another device: the card then says cancellation is scheduled while the success message still promises another charge. Clear or suppress the message when refreshed data no longer reflects that action.

- [P3] Handle a subscription 401 on the withdrawal page — web/src/features/mypage/MyWithdrawPage.tsx:57-59
  `Farewell` only handles errors from its own activity query. If that request succeeds but the session is revoked before the subscription lookup completes, this component treats the final 401 as an unknown plan and leaves the withdrawal form available. Pass this query's error to `forgetSessionIfUnauthorized` too, so the user is redirected before filling out a form that cannot be submitted.

- [P3] Reject expired scheduled subscriptions in the mock — web/src/mocks/fixtures/subscriptions.ts:45-49
  The mock resumes any stored Pro subscription, even when a `CANCEL_SCHEDULED` subscription has passed `currentPeriodEnd` with no pending renewal. The API contract treats that subscription as `NONE` on reads and returns 409 on resume; MSW instead restores `ACTIVE` without checkout. Apply the effective-expiry check in `subscriptionFor` so mock reads and mutations agree with the server at this boundary.