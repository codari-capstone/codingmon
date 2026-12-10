The happy path is covered, but refreshed subscription data can change the billing terms without clearing consent, and a failed plan lookup can suppress the withdrawal warning. Conflict handling and modal focus also break in reachable subscription-management flows.

Full review comments:

- [P1] Bind cycle-change consent to the displayed billing terms — web/src/features/subscription/SubscriptionActions.tsx:179-180
  If a subscription refetch changes `s.cycle` while the dialog is open, `to` and the displayed price change, but `agreed` stays checked. For example, a user who checked consent for ₩9,900 monthly can submit `agreed: true` for ₩99,000 yearly after a reconnect refresh. Clear consent when the target cycle or effective date changes, or close the dialog and require confirmation of the new terms.

- [P2] Keep the refund warning available when plan lookup fails — web/src/features/mypage/MyWithdrawPage.tsx:56-58
  `data?.plan !== 'PRO'` treats an unknown plan like a confirmed free plan. If the subscription GET is slow or fails, a Pro member can complete `WithdrawSection` without seeing that withdrawal ends the subscription immediately and forfeits the remaining period. Show a conditional warning and refund link while the plan is unknown; withdrawal need not be blocked.

- [P2] Refresh the plan when undoing a cycle change races renewal — web/src/features/subscription/useSubscriptionAction.ts:24-28
  If renewal has already applied the scheduled cycle, “바꾸기 취소” sends the old cycle with `agreed: false`. `SubscriptionService.changeCycle` now sees a request for a different cycle and returns `400 AGREEMENT_REQUIRED`, not `SUBSCRIPTION_NOT_ACTIVE`. The card keeps offering an undo button that can only repeat the error. Refetch on this response to an undo request so the card shows the cycle already in effect.

- [P2] Preserve cycle-change errors when a conflict removes the dialog — web/src/features/subscription/SubscriptionActions.tsx:36-39
  If another tab cancels the subscription before a cycle change is submitted, the 409 refetch changes the card to `CANCEL_SCHEDULED` and unmounts the dialog. This condition still suppresses the page-level error, so the reason for failure disappears. `changeOpen` also remains true in `PlanActions`, causing the dialog to reopen unexpectedly if the user resumes. Close the dialog on this conflict and route the error according to whether the dialog is actually open.

- [P2] Avoid trapping offline users in the cycle-change dialog — web/src/features/subscription/SubscriptionActions.tsx:180-183
  If the browser is already offline when the user confirms, TanStack Query's default network mode pauses the mutation and leaves `isPending` true without sending the request. This guard then ignores Cancel, Escape, the close button, and outside clicks until connectivity returns. Fail the action promptly when offline or prevent submission with an offline message so the dialog remains dismissible.

- [P2] Restore focus after the cycle-change dialog closes — web/src/features/subscription/useSubscriptionAction.ts:21-22
  On a successful cycle change, this hook focuses the heading before `ChangeCycleModal`'s per-call `onSuccess` closes the Radix modal. Its active focus trap redirects focus back inside, and the opening button is removed when the next-cycle band appears, so `Modal` cannot restore focus to it either. Move the heading focus to the dialog's close-autofocus step for this path and assert focus after the dialog is gone.

- [P3] Give the plan description room on narrow screens — web/src/features/subscription/SubscriptionActions.tsx:83-83
  At phone widths around 414px, the icon and both active-plan buttons can fit on the same flex line only because the adjacent description uses `min-w-0 flex-1` with a zero basis. That leaves just a few pixels for the plan name, badge, and billing date, making the text wrap character by character or overlap the controls. Put the action group on its own row at narrow widths, or give the description a minimum basis that makes the group wrap first.

- [P3] Keep the success live region in the accessibility tree — web/src/features/subscription/SubscriptionActions.tsx:42-43
  `empty:hidden` applies `display: none` until the success text arrives. For screen readers, the status region and its populated content therefore appear together rather than updating an existing live region, so the first confirmation can go unannounced. Keep the empty status accessible and use visually hidden styling if it must not take up layout space.

- [P3] Reject resuming an expired cancellation in the mock — web/src/mocks/fixtures/subscriptions.ts:45-49
  The mock changes any stored Pro subscription back to `ACTIVE`, even when it was `CANCEL_SCHEDULED`, its `currentPeriodEnd` has passed, and no renewal is pending. The real resume endpoint returns `409 SUBSCRIPTION_NOT_ACTIVE` in that case and requires a new checkout. Apply the effective-expiry rule in `subscriptionFor` so mock reads and mutations agree with the API at the period boundary.