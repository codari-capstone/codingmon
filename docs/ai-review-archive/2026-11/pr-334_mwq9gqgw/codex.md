The payment contract cannot perform its required verification from the normal PortOne charge response, and successful first payments can remain uncredited. The mobile checkout flow, billing-key lifecycle, and several renewal transitions also need clarification before the frontend and backend can implement the same behavior.

Full review comments:

- [P1] Fetch the full PortOne payment before confirming a charge — contracts/openapi.yaml:800-801
  On the normal success path, PortOne's [`BillingKeyPaymentSummary`](https://github.com/portone-io/server-sdk/blob/main/javascript/src/generated/payment/BillingKeyPaymentSummary.ts) contains only `pgTxId` and `paidAt`. Step 5 therefore cannot compare the amount, currency, or billing key using the response from step 4. Require a `getPayment(paymentId)` lookup outside the DB lock even when the charge succeeds, and leave the record `PENDING` if that lookup is unavailable; otherwise a valid charge is either rejected or accepted without the required checks.

- [P1] Reconcile pending first payments without another checkout — contracts/openapi.yaml:793-794
  If PortOne completes the first charge but the synchronous lookup fails and webhook retries are exhausted, neither a subscription GET nor the renewal scheduler resolves it. The user can remain `FREE` indefinitely after a successful payment unless they register a card and submit checkout again. Have the scheduler reconcile initial `PENDING` payments by their existing payment ID, just as it does for renewals, without initiating another charge.

- [P1] Keep billing keys in use out of the deletion queue — contracts/openapi.yaml:778-780
  Step 1 queues an owned key for deletion on `agreed != true` before checking whether an active subscription or pending payment already uses it. A rejected resubmission can therefore invalidate the card for an otherwise healthy subscription. The reverse race is also possible: a queued key still passes PortOne's existence check until the worker deletes it. Check references under the user lock before enqueueing, and prevent queued keys from being adopted by a new payment.

- [P1] Define the mobile return flow for card registration — docs/feature-spec.md:288-288
  PAY-01 assumes checkout stays open while the SDK returns a billing key. [PortOne's TossPayments integration](https://developers.portone.io/opi/ko/integration/pg/v2/tosspayments) supports only `REDIRECTION` on mobile and requires a `redirectUrl`, so the original checkout page and its in-memory consent and cycle are gone when registration finishes. Specify a return route that restores the agreed checkout and submits it once; otherwise mobile users cannot complete the flow required by [UX-05](docs/feature-spec.md#L142).

- [P2] Scope billing-key ownership beyond the local user ID — contracts/openapi.yaml:772-772
  Local, development, and deployed databases share a PortOne store, but `users.id` is a database-local identity column (`V1__initial_schema.sql:1–2`). Two environments, or one environment before and after a reset, can assign the same ID to different users. A key from one account then passes the specified ownership check for the other; random payment IDs do not protect billing keys. Use a provider customer identifier unique to the account across environments and resets, or isolate the stores.

- [P2] Prevent a late dispatch from charging a replaced attempt — contracts/openapi.yaml:785-787
  A 404 ten minutes after the local commit proves only that PortOne has not recorded the payment yet. If the original worker was delayed between committing `PENDING` and sending step 4, a retry can mark that attempt failed and charge under a new UUID; the original worker can then send its charge too. Keep recovery on the same provider payment ID or ensure the old attempt can no longer be dispatched before allowing a replacement.

- [P2] Define what withdrawal does to a reserved but unsent renewal — contracts/openapi.yaml:472-474
  The scheduler commits `PENDING` and releases the user lock before calling PortOne. Withdrawal can finish in that gap, deleting the payment record while billing-key deletion is still queued. The scheduler can then send the charge *after* withdrawal, and its webhook will be ignored. Either coordinate dispatch with withdrawal or explicitly make reservation the cutoff and disclose that already-reserved, not just already-sent, payments may still occur.

- [P2] Clean up issued keys that never reach subscription creation — contracts/openapi.yaml:469-469
  If the browser closes after PortOne issues a key but before `startSubscription` arrives, the key belongs to the customer at PortOne but is in neither a local subscription nor a `PENDING` payment. Withdrawal therefore cannot delete it using this rule, contrary to the [billing-key retention policy](web/src/features/legal/PrivacyPage.tsx#L192). Track issuance independently of checkout completion, or reconcile the customer's provider keys during withdrawal.

- [P2] Treat an already-deleted billing key as completed cleanup — contracts/openapi.yaml:797-799
  If PortOne deletes a key but the worker loses the response or stops before removing the queue entry, the next call can return `BillingKeyAlreadyDeletedError` or `BillingKeyNotFoundError`. Retrying every error means that entry is retained and sent to PortOne forever. Define confirmed absence as successful cleanup and retry transient failures instead.

- [P2] Route shared-store webhooks to the originating environment — contracts/openapi.yaml:782-782
  With one PortOne test store, its default test webhook URL can receive a console refund for a payment created in another environment. Returning 200 for the unknown ID is safe for the receiver, but the originating database never sees the cancellation and can keep granting or renewing Pro. Specify environment-specific `noticeUrls` on payment creation, separate stores, or a reconciliation path for already-paid records.

- [P2] Resolve in-flight renewals when refunding the current period — contracts/openapi.yaml:1709-1711
  A renewal can still be `PENDING` when an operator refunds the most recent successful payment. This rule immediately sets the subscription to `NONE`, but the renewal may subsequently settle as paid; the renewal rules only describe extending the period or preserving `CANCEL_SCHEDULED`, not settling a charge after refund termination. Define whether to cancel/refund that renewal or grant its paid period, so the two events cannot leave a settled payment without access or resume an ended subscription unintentionally.

- [P2] Preserve outage compensation when calculating renewal dates — contracts/openapi.yaml:790-791
  The period-end formula uses only the original payment timestamp and the number of paid months. The published [refund policy, section 3](web/src/features/legal/RefundPage.tsx#L104-L111) also extends the period for qualifying outages. Even if an operator extends `currentPeriodEnd` manually, the next calculation from the original anchor drops that extension. Include credited time in the renewal calculation and in the date shown to the subscriber.

- [P2] Expose the effective date of changes during a pending renewal — contracts/openapi.yaml:3676-3679
  While a renewal is `PENDING`, the response shows its cycle but leaves `currentPeriodEnd` at the end of the previous paid period. A cycle change then applies to the *following* renewal. MY-06 cannot use this timestamp to tell the user when the newly agreed amount takes effect, and may show a date already in the past. Return the effective date or expose the pending state and defer date-specific confirmation until settlement.

- [P2] Invalidate amount-specific consent when checkout cycle changes — docs/feature-spec.md:288-288
  PAY-01 lets the user change cycles on the same screen after checking the recurring-payment agreement. If the checkbox stays checked, consent to ₩9,900 monthly enables submission of ₩99,000 yearly with the same `agreed: true`. Require the amount-specific checkbox to be cleared when the cycle changes and bind the submitted cycle to the last confirmed amount.

- [P2] Distinguish unconfirmed checkout from a declined payment — docs/feature-spec.md:289-289
  PAY-02 has only success and failure screens, but `startSubscription` can return 503 with a charge still `PENDING`, or 409 because another tab already completed checkout. Showing “payment failed” and offering card registration again is incorrect in both cases. Specify a pending/check-status outcome for an unknown charge and send an already-active user to their subscription; reserve the decline screen for a confirmed failure.