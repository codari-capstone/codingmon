The billing flow can issue a second charge across retries, accept a live key in a test-only checkout, and grant or retain Pro without confirmed payment. Reconciliation also loses some late payment and refund outcomes, and withdrawal behavior conflicts with the published retention policy.

Full review comments:

- [P1] Make billing-key charge retries idempotent at PortOne — api/src/main/java/com/codingmon/api/subscription/PortOneClient.java:116-117
  The first sender and `PaymentResolver.resend` can both POST the same payment ID. [PortOne permits multiple attempts under one payment ID](https://developers.portone.io/opi/ko/integration/start/v2/checkout), even though only one can succeed. If one attempt is declined, `start` can create a new ID while the delayed attempt on the old ID can still succeed; the customer can then be charged under both IDs. Send the same [PortOne `Idempotency-Key`](https://developers.portone.io/api/rest-v2) for the original POST and every resend of that payment.

- [P1] Reject live billing keys in the test-only checkout — api/src/main/java/com/codingmon/api/subscription/PortOneClient.java:98-102
  An issued key with the right customer ID passes even if it was issued on a live channel. If the configured store has both test and live channels, a frontend channel misconfiguration can therefore turn the advertised demo into a real initial charge and recurring renewals. The [billing-key response includes its issuing channels](https://developers.portone.io/api/rest-v2/payment.billingKey); verify the expected test channel before accepting the key rather than relying on the browser's channel selection.

- [P2] Require a valid payment confirmation before granting Pro — api/src/main/java/com/codingmon/api/subscription/PortOneClient.java:118-119
  An empty response or `{}` falls through to `new Paid(Instant.now())`. That grants or extends Pro without confirmation that a charge occurred. PortOne's [success response](https://github.com/portone-io/server-sdk/blob/main/javascript/src/generated/payment/BillingKeyPaymentSummary.ts) requires `payment.paidAt`; if the response is missing or malformed, use the existing `Unknown`/lookup path rather than inventing a payment time.

- [P2] Recheck suspension before creating the first charge — api/src/main/java/com/codingmon/api/subscription/SubscriptionService.java:85-88
  An administrator can suspend the user while the billing-key lookup is in progress. If suspension commits before this lock is acquired, `start` still creates a new `PENDING` payment and charges the card. Marking the subscription `CANCEL_SCHEDULED` afterward prevents only the next charge. Check `isSuspended` under the user lock, as `change` already does, and reject the new payment while cleaning up the unused key.

- [P2] Flag confirmed late charges on locally closed payments — api/src/main/java/com/codingmon/api/subscription/PaymentResolver.java:163-166
  This guard cannot distinguish a cancellation that arrived during the recheck from a record that was already `CANCELLED` before both PortOne lookups reported `PAID`. In the latter case the charge gets neither Pro nor a `needsCancel` flag, contrary to the late-payment rule in `receivePortoneWebhook`. `mismatch` similarly discards a confirmed late charge on a `FAILED` row. Preserve the state observed before rechecking so a newer cancellation wins without hiding an outstanding charge.

- [P2] Keep inconclusive payment rechecks unresolved — api/src/main/java/com/codingmon/api/subscription/PaymentResolver.java:200-203
  The `default` branch treats `IN_PROGRESS` and `NOT_FOUND` as confirmation that money was taken. On the mismatch path this marks the payment `PAID`, can end the subscription, and lets a retry start another charge even though the latest lookup did not confirm payment. Handle `PAID` explicitly and return `UNKNOWN` for the inconclusive statuses so reconciliation can run again.

- [P2] Retry webhooks whose payment lookup is inconclusive — api/src/main/java/com/codingmon/api/subscription/PortOneWebhookController.java:76-78
  For a known payment, `resolve` returns `UNKNOWN` when PortOne cannot find the ID or reports an intermediate status. This handler ignores that result and acknowledges the event. In particular, if this happens on a refund notification for a locally `PAID` payment, the scheduler will never revisit it because it queries only `PENDING` rows; the refunded subscription can remain active and renew. Return a retryable response or persist reconciliation work before acknowledging an unresolved event.

- [P2] Use a committed webhook result when the follow-up lookup fails — api/src/main/java/com/codingmon/api/subscription/PaymentResolver.java:119-123
  If the charge response times out, a webhook can commit `PAID` before `requery` runs. A subsequent lookup outage still returns `UNKNOWN` here, so checkout sends `503 PAYMENT_UNAVAILABLE` for a payment already applied locally. Before returning an inconclusive result to the checkout caller, reread the payment and use its committed terminal status.

- [P2] Distinguish gateway errors from card declines — api/src/main/java/com/codingmon/api/subscription/PortOneClient.java:37-38
  `PG_PROVIDER` means the gateway returned an error, not necessarily that the card was declined. For example, Toss lists [internal processing and unknown errors for automatic card charges](https://docs.tosspayments.com/reference/error-codes). Treating every such response as `Declined` can end a renewal and queue a valid billing key for deletion during a gateway incident. Classify confirmed card declines by `pgCode` and reconcile ambiguous provider errors before taking those actions.

- [P2] Align withdrawal cleanup with the published retention policy — contracts/openapi.yaml:469-471
  If a user closes checkout after card registration but before submitting the key, this change deliberately leaves that key at PortOne after withdrawal. The user-facing [privacy retention table](web/src/features/legal/PrivacyPage.tsx#L192) still promises deletion at the payment provider on withdrawal and does not exempt demo keys. Either arrange cleanup for these registrations or update the user-facing policy to disclose the actual retention behavior; changing only the API contract leaves the two promises inconsistent.

- [P2] Batch subscription reads for the admin user list — api/src/main/java/com/codingmon/api/user/AdminUserController.java:57-60
  Each `adminView` reads the customer ID and opens a separate snapshot to read the subscription and pending payment. A default 20-user page therefore adds 60 sequential selects and 20 transactions after `users.list` has finished. Fetch these fields for the whole page in the list query or in batched queries within its existing snapshot.

- [P2] Validate the store ID before enabling the billing scheduler — api/src/main/java/com/codingmon/api/subscription/PortOneClient.java:87-89
  With `PORTONE_API_SECRET` set but `PORTONE_STORE_ID` omitted, the client reports itself configured yet sends an empty `storeId` in every request. The scheduler can consequently create renewal records and consume `nextCycle` before discovering the configuration error, leaving those payments pending. Require a nonblank store ID before enabling billing, or consistently omit the optional field to use PortOne's credential-scoped store.

- [P3] Preserve the decline reason when a lookup confirms failure — api/src/main/java/com/codingmon/api/subscription/SubscriptionService.java:137-138
  When the original POST times out but the follow-up lookup returns `FAILED`, `result` is still `Unknown`, so the 402 response always uses the generic message. PortOne's [payment lookup](https://developers.portone.io/api/rest-v2/payment) provides failure details, and `startSubscription` promises that reason in `detail`. Carry it through `PaymentInfo` and the resolution result, using the generic text only when no reason is available.