The contract does not guarantee its promised single charge across retries, and a pending first payment can enable recurring billing after suspension. Billing-key cleanup and refund alerts also have gaps that would leave credentials or payment records in the wrong state.

Full review comments:

- [P1] Make PortOne resends idempotent across failed attempts — contracts/openapi.yaml:789-790
  If the original send is delayed, recovery can see no payment, resend it, observe a failure, and start a replacement payment. The delayed original can then succeed: [PortOne permits multiple attempts for one payment ID](https://developers.portone.io/opi/ko/integration/start/v2/checkout), even though only one can succeed for that ID. The replacement has a different ID, so both can be charged. Persist a provider idempotency key before the first send, reuse it on recovery, and do not start a replacement while an earlier send can still execute.

- [P1] Prevent a pending first payment from renewing a suspended account — contracts/openapi.yaml:2751-2752
  If an administrator suspends a member after the first `PENDING` payment is committed but before it settles, there is no `ACTIVE` subscription for this rule to cancel. The webhook or scheduler subsequently starts an `ACTIVE` subscription, and the member cannot log in to stop its renewal. Check suspension under the user lock when finalizing the first payment and specify a non-renewing outcome for an already-paid period.

- [P2] Deduplicate checkout retries after a subscription ends — contracts/openapi.yaml:782-784
  A replay of a successful checkout is rejected only while the subscription is active or the payment is pending. After a refund ends the subscription, the same previously accepted `billingKey`, `cycle`, and `agreed` can pass validation and create a fresh payment ID. A retry from the original checkout can therefore undo the refund without a new purchase decision. Bind the POST to a single-use checkout identifier and return its recorded outcome on replay.

- [P2] Reserve the billing key before it can be queued for deletion — contracts/openapi.yaml:780-783
  The deletion-list check happens before the user lock. Two requests using the same key can both pass it; one can then queue the unused key for deletion while the other is about to commit a `PENDING` payment using it. The worker can delete the key needed for that payment or its next renewal. Make claiming a key for payment and marking it for deletion mutually exclusive under the same lock, while keeping PortOne calls outside it.

- [P2] Catch billing keys issued after the withdrawal cleanup scan — contracts/openapi.yaml:808-810
  A member can leave PortOne’s card-registration window open, withdraw in another tab, and finish registration after the worker has scanned the customer and removed the cleanup item. The new key falls outside the completed scan, and the withdrawn account can no longer submit it for cleanup. Keep the customer cleanup record through the issuance window and rescan, or reconcile late key issuance against withdrawn customers.

- [P2] Separate overdue payment checks from refund instructions — contracts/openapi.yaml:802-803
  A payment still processing after an hour is exposed as `needsCancel`, the same flag ADM-12 and ADM-15 describe as a charge that must be refunded. If it later succeeds and grants the subscription, the contract names only a cancellation webhook as clearing the flag. An operator can be directed to refund a valid subscription. Derive a separate overdue-pending alert from the current status and reserve `needsCancel` for confirmed charges that were not applied.

- [P2] Keep unapplied charges flagged until fully refunded — contracts/openapi.yaml:1723-1724
  For a payment marked `needsCancel` because it granted no subscription, a partial cancellation leaves part of the charge outstanding. Treating it as fully cancelled clears the operator alert, and the rule to ignore later cancellations hides the remaining balance. Keep the existing partial-refund behavior for legitimate annual subscriptions, but clear `needsCancel` on an unapplied charge only after PortOne confirms the full amount has been returned.

- [P2] Keep mobile callback billing keys out of access logs — docs/feature-spec.md:288-288
  On a mobile return, the browser sends the billing key in the initial `/checkout` request before `history.replaceState` runs. The nginx image used by `web/Dockerfile` retains normal request logging, and `web/nginx.conf` does not redact that query; same-origin asset requests can also carry the callback URL as their referrer. Require query-string redaction and a no-referrer policy for the callback, rather than relying on browser-history cleanup alone.

- [P2] Include outage credits in the renewal date calculation — contracts/openapi.yaml:796-798
  The published [refund policy](web/src/features/legal/RefundPage.tsx#L109-L110) extends service by three times the downtime after a qualifying outage. A period end defined solely as the first payment time plus whole paid months cannot represent even a 12-hour credit for a four-hour outage. The scheduler would charge on the original date, and recalculation would discard a manual extension. Include credited time in the stored entitlement and renewal-date calculation.