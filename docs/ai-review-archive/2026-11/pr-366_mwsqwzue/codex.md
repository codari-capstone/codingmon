The billing summary misidentifies the current plan for a valid payment-retry state. The suspension and refund messages can also give operators incorrect financial guidance when a renewal starts or the refund date changes after the page was loaded.

Full review comments:

- [P2] Show the current free plan while a payment retry is pending — web/src/features/admin/MemberSubscription.tsx:49-51
  After a failed renewal, a new subscription payment can be pending while `plan` is `FREE`, `status` is `PAYMENT_FAILED`, and `cycle` still describes the failed renewal. The badge correctly says `결제 확인 중`, but `planName(s)` displays the old Pro cycle as the current plan, immediately above text saying the member will become Pro. Use the free plan name when `starting` is true, and test the `PAYMENT_FAILED` retry case as well as `NONE`.

- [P2] Avoid promising that suspension will prevent the next charge — web/src/features/admin/labels.ts:29-31
  `paymentPending` reflects when the detail page was fetched, not when the admin confirms suspension. At the renewal boundary, `SubscriptionScheduler.renew` can create a payment after that fetch but before the suspend request; `Subscriptions.onSuspend` does not cancel that payment. The dialog can therefore promise no charge even though one will complete. Say that suspension stops new renewals but does not cancel charges already started, regardless of the cached flag.

- [P2] Date the refund quote or refresh it at Korean midnight — web/src/features/admin/MemberSubscription.tsx:76-78
  `Subscriptions.refundAmount` calculates the amount using the Korean calendar date. If an admin leaves this page open across midnight, the detail query does not refetch merely because the day changed, so yesterday’s amount remains labeled `오늘 환불하면`. An operator could use that amount for a manual refund. Show the quote’s as-of date or refresh it at the date boundary before presenting it as today’s amount.

- [P3] Derive mock billing details from the successful payment — web/src/mocks/handlers.ts:990-992
  After a successful mock checkout, this handler now returns a live Pro subscription alongside the seeded `subscriptionStartedAt: null`, `payments: []`, and `refundAmount: null`. The admin page consequently reports no payment history for the purchase just made and cannot show the annual refund quote in that flow. Record the successful mock payment and derive the related detail fields from the same store as `subscription`.

- [P3] Identify the payment in each copy button’s accessible label — web/src/features/admin/MemberSubscription.tsx:94-94
  When a member has multiple payments, every copy button is announced as `결제 ID 복사`. A screen-reader user navigating by button cannot tell which transaction will be copied for lookup or cancellation. Include the payment ID in the accessible name or associate the button with the adjacent ID as its accessible description.