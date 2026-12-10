The checkout does not enforce its test-only guarantee and can grant Pro without a confirmed payment response. Several reconciliation paths can also lose refund notifications, hide unapplied charges, or report an already-confirmed purchase as unknown.

Full review comments:

- [P1] Reject live billing keys in the demo checkout — api/src/main/java/com/codingmon/api/subscription/PortOneClient.java:98-102
  `checkBillingKey` accepts any issued key belonging to the customer. If the configured PortOne store has both test and live channels, a key issued on a live channel passes this check and `payWithBillingKey` can make a real charge, despite checkout promising that no money will be taken. Check the issuing channel's `type` in PortOne's `channels` response and reject keys that are not confirmed test keys before charging or queuing deletion.

- [P1] Require a valid payment response before granting Pro — api/src/main/java/com/codingmon/api/subscription/PortOneClient.java:116-119
  An empty response or a JSON body without `payment` is converted to `Paid(Instant.now())`. For example, a bodyless response from an intermediary would start or extend the subscription, mark the payment `PAID`, and remove it from scheduler reconciliation without evidence that PortOne charged the card. Treat a missing or malformed payment summary as `Unknown` and use the existing payment-ID lookup instead.

- [P2] Check for suspension before recording a new charge — api/src/main/java/com/codingmon/api/subscription/SubscriptionService.java:85-88
  An administrator can suspend the user while `checkBillingKey` is waiting on PortOne. If suspension commits first, this transaction still creates a new `PENDING` payment and charges the card. Marking the subscription `CANCEL_SCHEDULED` afterward prevents renewal, not the first charge. Check suspension under the user lock before admitting a new payment, as `change()` already does; keep the existing handling for payments admitted before suspension.

- [P2] Flag a confirmed late charge on a cancelled payment — api/src/main/java/com/codingmon/api/subscription/PaymentResolver.java:163-166
  When a payment was already `CANCELLED` before a late paid notification, both PortOne lookups can report `PAID` and this branch still returns `FAILED`. The operator never sees the unapplied charge in `needsCancel`. Distinguish a cancellation committed while the recheck was in flight from a row that was already cancelled before the recheck; the latter must be flagged if PortOne confirms it is paid.

- [P2] Keep inconclusive payment rechecks out of the refund queue — api/src/main/java/com/codingmon/api/subscription/PaymentResolver.java:200-204
  The `default` branch treats `IN_PROGRESS` and `NOT_FOUND` exactly like `PAID`. If the second lookup returns either state after an initial mismatch, `mismatch()` can mark the payment `PAID`, fail the subscription, and direct an operator to refund a charge the recheck did not confirm. Handle `PAID` explicitly and leave inconclusive results available for reconciliation.

- [P2] Retry known-payment webhooks when the lookup is inconclusive — api/src/main/java/com/codingmon/api/subscription/PortOneWebhookController.java:76-78
  `resolve()` can return `UNKNOWN` without throwing when a lookup reports `NOT_FOUND` or `IN_PROGRESS`. This handler acknowledges the event with 200 anyway. For a cancellation of a locally `PAID` payment, the scheduler will not look it up again because it only scans `PENDING` rows, so a temporarily inconclusive lookup can leave a refunded subscription active. Return a retryable response or persist a reconciliation task for that known payment.

- [P2] Use a committed webhook result before returning payment unknown — api/src/main/java/com/codingmon/api/subscription/PaymentResolver.java:119-123
  If the charge request times out but its webhook has already marked the payment `PAID`, `requery()` can still return `UNKNOWN` when the follow-up provider lookup fails. Checkout then returns 503 for a subscription this server already knows was purchased. Before reporting an unknown result, reread the payment under the user lock and return its committed resolution if it is no longer `PENDING`.

- [P2] Preserve the retry's billing key when a renewal is not applied — api/src/main/java/com/codingmon/api/subscription/PaymentResolver.java:208-212
  When checkout resolves a leftover renewal for an already-ended subscription, `notApplied()` ignores the caller's `keepKey`. If the retry uses the same verified key, this queues it for deletion; the next checkout round sees `KeyQueued` and returns `BILLING_KEY_INVALID` instead of starting the new subscription. Pass `keepKey` through this path just as the failure path does.

- [P2] Align withdrawal cleanup with the published privacy policy — contracts/openapi.yaml:469-471
  If a user registers a card and closes checkout before submitting the key, withdrawal now leaves that key at PortOne indefinitely. The public retention table in `web/src/features/legal/PrivacyPage.tsx:192` still promises that billing keys are deleted at the provider on withdrawal. Either restore customer-scoped cleanup or update the customer-facing policy to disclose the test-channel exception; changing the internal API contract alone leaves the promise incorrect.

- [P2] Validate the store ID before enabling scheduled charges — api/src/main/java/com/codingmon/api/subscription/PortOneClient.java:88-89
  `isConfigured()` is true with only `PORTONE_API_SECRET` set, but the client explicitly sends the empty `storeId` in requests rather than omitting it. With this partial configuration, the scheduler can consume `next_cycle` and persist a `PENDING` renewal before discovering it cannot address the store. Require a nonblank store ID before enabling payments, or consistently omit it if using PortOne's credential-default store is intended.

- [P2] Stop the deletion batch when PortOne times out — api/src/main/java/com/codingmon/api/subscription/SubscriptionScheduler.java:129-132
  `deleteBillingKey()` returns `false` on a network timeout, but `deleteKey()` discards that result, so `isolated()` reports success and the loop tries every remaining key. With 50 queued keys and the default 20-second read timeout, an outage can occupy this scheduler for over 16 minutes before its next 10-minute delay even starts, postponing renewals and pending-payment checks. Propagate provider unavailability to the batch loop while retaining the deletion rows for retry.

- [P2] Batch subscription reads for the admin user list — api/src/main/java/com/codingmon/api/user/AdminUserController.java:57-60
  Each `adminView()` call reads the customer ID and opens a separate snapshot to read the subscription and pending payment. A full 20-user page therefore adds 60 sequential queries and 20 transactions to what was a two-query list request, even when nobody has subscribed. Fetch these fields for the page's user IDs together, preferably in the existing list snapshot.

- [P3] Return the provider's decline reason after reconciliation — api/src/main/java/com/codingmon/api/subscription/SubscriptionService.java:137-138
  If the initial charge response is lost and the follow-up lookup confirms `FAILED`, the original `result` is `Unknown`, not `Declined`. This returns the generic message even when PortOne supplied a failure reason in the lookup, contrary to the checkout contract for 402 responses. Carry the lookup's failure detail through reconciliation and use the generic message only when no reason is available.