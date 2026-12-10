The payment flow can charge a live key in a test-only checkout, misreport a card decline, and resend a closed renewal. Races in suspension and billing-key cleanup can also leave accounts renewing or cards retained after they should have been disabled.

Full review comments:

- [P1] Reject live-channel billing keys before charging — api/src/main/java/com/codingmon/api/subscription/PortOneClient.java:103-107
  If checkout is configured with a live channel in the same store, its key passes this check: only `ISSUED` and the customer ID are verified. `payWithBillingKey` then charges that key, including on future renewals, despite the checkout promise that no real money moves. Check the [issuing channels](https://portone-io.github.io/server-sdk/js/types/Payment.BillingKey.IssuedBillingKeyInfo.html) server-side and accept only the intended test channel before creating a payment.

- [P1] Handle card declines before the generic 5xx fallback — api/src/main/java/com/codingmon/api/subscription/PortOneClient.java:125-131
  PortOne’s [billing-key endpoint](https://developers.portone.io/api/schema/v2/openapi.json) returns HTTP 502 for `PG_PROVIDER` errors. A card decline therefore returns `Unknown` before the `DECLINED` check can run: checkout reports 503 with no decline reason, and a failed renewal remains pending until another path resolves it. Inspect the typed error first, use `pgMessage` for a confirmed decline, and reserve `Unknown` for ambiguous failures.

- [P1] Resend only payments that are still pending — api/src/main/java/com/codingmon/api/subscription/PaymentResolver.java:83-87
  A scheduler batch can retain an old renewal ID while checkout closes that renewal as failed after a refund and starts a new subscription. When the scheduler reaches the old ID, PortOne still returns `NOT_FOUND`, but `endedSubscription` now sees the *new* active subscription. Nothing checks the old payment’s status before sending the charge. Re-read the payment under the user lock and authorize a resend only for the still-pending attempt.

- [P1] Prevent an in-flight resume from undoing account suspension — api/src/main/java/com/codingmon/api/subscription/SubscriptionService.java:157-160
  A resume request can pass JWT validation just before an administrator suspends the account, then acquire the user lock after `onSuspend` commits. It sees `CANCEL_SCHEDULED` and restores `ACTIVE`; the scheduler will charge the suspended member, who can no longer sign in to cancel. Check suspension under the same lock before restoring automatic renewal.

- [P1] Require a payment confirmation before granting Pro — api/src/main/java/com/codingmon/api/subscription/PortOneClient.java:121-124
  An empty response or a JSON object without `payment` reaches `new Paid(Instant.now())`. That activates or extends the subscription without evidence that the charge completed, and the scheduler will not revisit the resulting `PAID` row. Require a valid [payment summary](https://portone-io.github.io/server-sdk/js/types/Payment.BillingKeyPaymentSummary.html); reconcile missing or malformed confirmation by payment ID instead of inventing a completion time.

- [P2] Look up an uncertain charge before returning 503 — api/src/main/java/com/codingmon/api/subscription/PaymentResolver.java:108-108
  When PortOne processes the charge but the POST response times out, this branch returns `UNKNOWN` without checking either the stored result or PortOne. Checkout consequently reports 503 even if a webhook already activated the subscription or a GET would immediately confirm payment. Perform the non-resending lookup required by `contracts/openapi.yaml:795-801` and return 503 only if the result remains uncertain.

- [P2] Coordinate billing-key deletion with payment creation — api/src/main/java/com/codingmon/api/subscription/SubscriptionService.java:70-72
  The queue check occurs before checkout takes the user lock. Another request can queue the same key after this check, and `deleteKeys` can see it as unused just before checkout inserts its `PENDING` row. If the charge wins the race with the remote deletion, checkout succeeds with a key that will fail at renewal. Make claiming a key for payment and claiming it for deletion mutually exclusive, including while the remote delete is in flight.

- [P2] Flag a confirmed late charge on a previously cancelled payment — api/src/main/java/com/codingmon/api/subscription/PaymentResolver.java:190-193
  Even when the row was already `CANCELLED` before `lateRecheck` began and the second PortOne lookup still confirms `PAID`, this branch returns `FAILED`. The charge grants no subscription and never appears in the operator’s refund list. Distinguish a cancellation that happened *during* the recheck from an unchanged terminal row that now needs `needsCancel`, as required by `receivePortoneWebhook`.

- [P2] Lock the withdrawing user before reading the billing customer ID — api/src/main/java/com/codingmon/api/subscription/SubscriptionRepository.java:199-202
  `queueCustomerDeletion` reads the user without locking it. A concurrent first subscription lookup can commit `ensureCustomerId` after this query sees a null ID but before withdrawal deletes the user. The browser receives a usable customer ID for which no cleanup was queued. Acquire the user lock after deleting submissions and before reading the customer ID, preserving the existing submission-before-user lock order.

- [P2] Prevent old retry records from starving later work — api/src/main/java/com/codingmon/api/subscription/SubscriptionScheduler.java:102-107
  `findStalePending` always selects the oldest 50 rows. If those payments stay in progress, newer payments are never queried; a persistent lookup error on the first row blocks the rest even sooner because the loop returns. The deletion queue has the same oldest-first behavior. Schedule retries per record with backoff or a rotating cursor, and continue past record-specific failures so unrelated payments and deletions can finish.

- [P2] Keep customer cleanup queued after an incomplete key listing — api/src/main/java/com/codingmon/api/subscription/PortOneClient.java:200-202
  A 404 or an empty response from the collection endpoint becomes an empty list, and a response missing `page.totalCount` is accepted as the final page. `deleteKeys` then removes the withdrawal job even though it never established that all of the customer’s keys were deleted. Require a valid [items-and-page response](https://portone-io.github.io/server-sdk/js/types/Payment.BillingKey.GetBillingKeyInfosResponse.html) for every page and retry the job on incomplete results.

- [P2] Clean up keys issued after the withdrawal sweep — api/src/main/java/com/codingmon/api/subscription/SubscriptionScheduler.java:125-129
  A member can have a PortOne card-registration window open while withdrawing in another tab. If the sweep runs before registration completes, it removes the customer job; the subsequently issued key remains at PortOne because `PortOneWebhookController` ignores billing-key issuance events. Retain cleanup state for outstanding registrations or handle late issuance for withdrawn customers.

- [P2] Read the admin refund quote and subscription in one snapshot — api/src/main/java/com/codingmon/api/user/AdminUserController.java:69-72
  `adminDetail` and `adminView` open separate snapshots. A refund between those calls can produce a response showing `NONE` alongside a positive refund quote and a `PAID` payment; a renewal can likewise pair the new cycle with the previous payment history. Build the subscription view and billing detail from the same snapshot so operators see the payment that the quote actually describes.

- [P2] Batch subscription reads for the admin user list — api/src/main/java/com/codingmon/api/user/AdminUserController.java:57-60
  Each `adminView` call performs three database queries: customer ID, subscription, and pending payment. A default 20-user page now needs 60 extra queries and 20 extra snapshot transactions, even when no member has subscribed. Fetch the subscription fields for the page’s user IDs together, or join them into the existing paginated query.

- [P3] Return a zero refund on the final covered calendar day — api/src/main/java/com/codingmon/api/subscription/Subscriptions.java:112-114
  On the Korean calendar date of an annual subscription’s expiry, but before its expiry time, the subscription is still active and `remaining` is zero. The documented refund formula yields ₩0; returning null instead tells the admin client that no quote is available. Preserve the earlier expired-period check and allow zero remaining days to produce a zero quote.