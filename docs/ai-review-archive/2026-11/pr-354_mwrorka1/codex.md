Checkout can charge a live-channel key or a newly suspended account, and it can grant Pro without a valid payment receipt. Reconciliation also loses some confirmed results and can finalize inconclusive ones, so the payment and subscription records are not reliable under provider failures or overlapping webhooks.

Full review comments:

- [P1] Verify the billing key belongs to a test channel before charging — api/src/main/java/com/codingmon/api/subscription/PortOneClient.java:98-102
  Checking `ISSUED` and `customer.id` proves ownership, not that the charge is simulated. If the configured store has both test and live channels, a key issued on a live channel passes this check, and `payWithBillingKey` can charge it despite checkout promising that no money will be taken. Validate the issuing channel in PortOne’s `channels` response and reject live or ambiguous keys before creating the payment.

- [P1] Recheck suspension before creating a first payment — api/src/main/java/com/codingmon/api/subscription/SubscriptionService.java:95-100
  An administrator can suspend the user while `checkBillingKey` is waiting on PortOne. When checkout subsequently acquires the user lock, it still inserts a new payment and charges the card. The suspension check in `applyPaid` only prevents the *next* renewal; it cannot undo this charge for a user who can no longer sign in. Check suspension under the lock before inserting `PENDING`, as `change` already does, while retaining the existing handling for charges that were genuinely in flight before suspension.

- [P1] Require a valid payment receipt before granting Pro — api/src/main/java/com/codingmon/api/subscription/PortOneClient.java:116-119
  An empty response or a JSON object without `payment.paidAt` is treated as a successful charge using the application clock. For example, a proxy returning an empty response instead of PortOne’s receipt causes `applyPaid` to activate or extend the subscription, and the scheduler never checks it again because it is no longer `PENDING`. Require a successful HTTP status and a valid receipt; treat missing or malformed confirmation as `Unknown` and reconcile by payment ID.

- [P2] Distinguish gateway errors from definitive card declines — api/src/main/java/com/codingmon/api/subscription/PortOneClient.java:37-38
  `PG_PROVIDER` identifies the source of the error, not whether the card was declined. A gateway processing or timeout error in this category immediately closes the payment, and on renewal `failSubscription` also ends Pro and queues the card for deletion. Use the gateway code to recognize definitive declines and send ambiguous errors through payment-ID reconciliation before changing the subscription or deleting the key.

- [P2] Flag late charges on payments already recorded as cancelled — api/src/main/java/com/codingmon/api/subscription/PaymentResolver.java:163-166
  If the local payment was already `CANCELLED` when a paid webhook arrived, even a second lookup confirming `PAID` reaches this unconditional `FAILED` return. The money is neither applied nor shown in the operator’s refund list. Distinguish a cancellation that happened *during* the recheck from one that predated both paid observations; the latter must be marked `needsCancel` as required by `receivePortoneWebhook`.

- [P2] Keep inconclusive payment rechecks open for reconciliation — api/src/main/java/com/codingmon/api/subscription/PaymentResolver.java:200-204
  The `default` branch also covers `IN_PROGRESS` and `NOT_FOUND`. If an initial lookup reports a mismatched paid amount but the confirmation lookup returns either of those states, `mismatch` records the payment as `PAID`, flags a refund, and can fail the renewal and discard the card. Neither result confirms that money was taken. Handle `PAID` explicitly and leave inconclusive results eligible for another lookup rather than finalizing them.

- [P2] Use a webhook's committed result before returning payment unknown — api/src/main/java/com/codingmon/api/subscription/PaymentResolver.java:118-123
  When the charge response times out, a webhook may already have committed `PAID` or `FAILED`. If the subsequent PortOne lookup is unavailable, this path returns `UNKNOWN` anyway, so checkout responds with 503 even when the local outcome is final. Before reporting an inconclusive lookup to checkout, reread the payment and return its committed resolution if it is no longer `PENDING`.

- [P2] Align withdrawal cleanup with the published retention promise — contracts/openapi.yaml:469-471
  A user who registers a card and closes checkout before submitting its key will leave that key at PortOne after withdrawing. The revised internal contract acknowledges this, but the user-facing retention table in `web/src/features/legal/PrivacyPage.tsx:192` still promises deletion at the payment provider on withdrawal. Either clean up those keys by customer ID or revise the disclosed test-channel retention policy to match what the service actually deletes.

- [P2] Batch subscription reads for the admin user list — api/src/main/java/com/codingmon/api/user/AdminUserController.java:57-60
  `adminView` performs a customer-ID lookup and opens a transaction for two more queries for every user. A default 20-user page therefore adds 60 sequential queries and 20 transactions to the existing count and page queries, even when nobody has subscribed. Load the subscription and pending-payment data for the page’s IDs in bulk, preferably in the same snapshot as the user list.

- [P3] Preserve the decline reason when a lookup confirms failure — api/src/main/java/com/codingmon/api/subscription/SubscriptionService.java:137-138
  If the original charge response is lost but the follow-up lookup returns `FAILED`, `result` is still `Unknown`, so checkout returns the generic message even when PortOne supplied a failure reason. `startSubscription` promises that the 402 detail explains the provider’s failure. Carry the reason from the queried failed payment through resolution and use the generic message only when neither response supplies one.