The new billing guidance can misstate whether a pending charge will settle and how much to refund after a date change. The mock suspension also updates the wrong store, and the refund test encodes an impossible API response.

Full review comments:

- [P2] Qualify the suspension notice when a renewal is pending — web/src/features/admin/MemberActions.tsx:228-230
  If `paymentPending` is true for an active Pro subscription, suspension stops future renewals but does not cancel the renewal already in progress. That payment can still settle or be retried after suspension. The dialog and the suspended-account banner both promise that the next charge will not happen. Distinguish the in-flight charge from future renewals in both places, as the existing `CancelButton` does.

- [P2] Date the refund quote or refresh it at Korean midnight — web/src/features/admin/MemberSubscription.tsx:69-71
  If an admin leaves this page open across midnight in Seoul, it continues to label the previous day's amount as today's refund. `Subscriptions.refundAmount` uses the current Korean calendar date, but the detail query does not refetch just because the date changed. An operator can therefore enter the wrong partial-refund amount in PortOne. Show the quote's effective date or refresh it at the date boundary before presenting it as current.

- [P2] Suspend the subscription used by the mock checkout — web/src/mocks/handlers.ts:1051-1055
  In MSW, `startMockSubscription` writes to the map read by `subscriptionFor`, while `found.user.subscription` is a separate snapshot seeded as `NONE` for every member. Starting a mock subscription and then suspending that member never enters this branch: the admin sees a free account and the member's subscription stays `ACTIVE`. Use the same subscription store for the admin reads and suspension, and exercise the real handlers rather than overriding both in the suspension test.

- [P3] Test pending renewals separately from refundable annual terms — web/src/features/admin/AdminMemberDetailPage.test.tsx:540-544
  This fixture asserts a refund quote for a pending renewal with no payment history. `Subscriptions.readAdminDetail` returns `refundAmount: null` while a renewal is pending, and a non-null quote requires a confirmed annual payment. The assertion therefore requires a combination the API cannot return. Split it into a pending case that shows `확정 전` without a quote and a settled annual case that shows the refund amount.