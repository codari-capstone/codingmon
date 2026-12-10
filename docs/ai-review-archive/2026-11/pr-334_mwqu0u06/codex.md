The proposed billing contract still permits duplicate charges during recovery and automatic renewal after account suspension. Its cleanup, refund, and UI rules also leave several concrete payment states handled inconsistently.

Full review comments:

- [P1] Prevent pending first payments from renewing suspended accounts — contracts/openapi.yaml:2752-2753
  If an administrator suspends a member while their first payment is `PENDING`, there is no `ACTIVE` subscription for this rule to cancel. A later success then starts an `ACTIVE` subscription, and the scheduler can renew it even though the member cannot log in to cancel. Record the cancellation intent for the pending payment under the user lock and apply it when the payment settles.

- [P1] Use a provider idempotency key when resending a charge — contracts/openapi.yaml:789-790
  If a resend reaches PortOne before the original request and fails, step 3 can successfully charge a new payment ID. The delayed original can then succeed too: [PortOne permits multiple attempts per payment ID](https://developers.portone.io/opi/ko/integration/start/v2/checkout), with one success per ID, not one success across both IDs. Persist and reuse a [PortOne `Idempotency-Key`](https://developers.portone.io/api/rest-v2?v=v2) for all sends of one attempt, and specify reconciliation rather than blind resends beyond its retention window.

- [P2] Check billing-key retirement when reserving the payment — contracts/openapi.yaml:780-783
  A retry can pass step 1 just before a failure webhook queues the same key for deletion. Step 2 then sees no pending payment and can start a new subscription with that key; the deletion worker can invalidate it after checkout succeeds, causing the next renewal to fail. Make the local deletion check and the reservation of the key for a new payment atomic under the same user lock used when queuing deletion.

- [P2] Catch keys issued after the withdrawal cleanup finishes — contracts/openapi.yaml:809-811
  A member can open card registration in one tab, withdraw in another, and finish registration after the cleanup worker has processed the last page. That key falls outside the completed scan, the user row is gone, and the webhook contract ignores billing-key issuance events, so nothing schedules its deletion. Keep the customer eligible for cleanup until outstanding registrations expire, or reconcile late issuance against withdrawn customers.

- [P2] Keep mobile callback billing keys out of access logs — docs/feature-spec.md:288-288
  On mobile, the request containing the billing key reaches nginx before React can call `history.replaceState`. `web/nginx.conf` inherits request logging, so the key is retained in the request URL and can also appear in same-origin asset referrers. Specify a callback that redacts the query from access logs and suppresses referrers before loading the SPA; scrubbing browser history alone does not protect the credential.

- [P2] Keep erroneous charges flagged until fully refunded — contracts/openapi.yaml:1724-1725
  A renewal charged after a refund must be reversed in full under the operator procedure below. If the operator partially cancels it, this rule marks it `CANCELLED` and the `needsCancel` rule clears the alert, even though part of the charge remains and no subscription was granted. Distinguish ordinary prorated refunds from flagged charges, and clear the latter only when PortOne confirms the full amount was reversed.

- [P2] Include outage credits in the renewal date — contracts/openapi.yaml:796-798
  The period-end formula only admits whole paid months. For a qualifying four-hour outage, [the published refund policy](web/src/features/legal/RefundPage.tsx#L108-L110) promises twelve additional hours of service, but the scheduler would still charge at the original expiry. Specify how credited time shifts both `currentPeriodEnd` and the renewal deadline without changing the recorded payment date.

- [P2] Show the dashboard alert for unresolved payments alone — docs/feature-spec.md:128-128
  ADM-12 makes the card conditional on a charge that was collected but not applied. If the only affected member has a `PENDING` payment older than one hour, that condition is false even though `paymentNeedsCancel=true` includes the member specifically for operator review. Use the filtered member count being greater than zero as the visibility condition as well as the displayed count.

- [P2] Label a pending renewal's end date as provisional after cancellation — docs/feature-spec.md:158-158
  When a member cancels during a pending renewal, `currentPeriodEnd` is the date they would receive **if** the charge succeeds. MY-06 explains that in the confirmation dialog, but immediately afterward its `CANCEL_SCHEDULED` view promises Pro through that date unconditionally. A failed renewal actually ends access immediately. Keep the pending qualification visible on the subscription page until settlement.

- [P3] Paginate payment history independently of member details — contracts/openapi.yaml:4206-4209
  Every attempt, including a failed checkout, adds a payment record, but opening a member to inspect or suspend them now requires transferring their entire history. The fixed-height history card only limits what is visible, not what is fetched. Return a bounded recent page and fetch older records on demand, following the [repository's list pagination convention](docs/collaboration.md#L147).