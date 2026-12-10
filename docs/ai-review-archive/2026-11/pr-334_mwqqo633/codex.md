The payment contract still permits duplicate charges during recovery and recurring charges after account suspension. It also leaves gaps in billing-key cleanup, refund tracking, and checkout routing that would affect implementations following the spec.

Full review comments:

- [P1] Deduplicate retries at PortOne, not just by payment ID — contracts/openapi.yaml:788-791
  If a recovery worker sends payment A before the original sender reaches PortOne, A can fail and step 3 can start payment B. The delayed original request can then succeed for A as well: [PortOne allows multiple attempts per payment ID](https://developers.portone.io/opi/ko/integration/start/v2/checkout), with only one *success per ID*. That does not prevent one success each for A and B. Use a stable [PortOne `Idempotency-Key`](https://developers.portone.io/api/rest-v2) for every send of the same attempt and prevent stale senders from dispatching after the provider’s idempotency window.

- [P1] Prevent pending signups from renewing after suspension — contracts/openapi.yaml:2747-2748
  If an administrator suspends a member while their first payment is `PENDING`, there is no `ACTIVE` subscription for this rule to cancel. A later success handled by `startSubscription`, the webhook, or the scheduler creates an `ACTIVE` subscription, so the suspended member is renewed despite being unable to sign in and cancel. Record the suspension against the pending signup under the user lock and make successful settlement non-renewing.

- [P2] Distinguish checkout retries from a new purchase after a refund — contracts/openapi.yaml:781-783
  If a checkout succeeds, its response is lost, and the operator refunds it before the client retries, the subscription is `NONE` and there is no `PENDING` payment. The refunded key is not scheduled for deletion, so replaying the original POST passes step 1 and creates a new charge, undoing the refund without a new checkout. Bind the POST to a client checkout-attempt ID and return that attempt’s outcome on replay; require a new attempt for a deliberate resubscription.

- [P2] Serialize billing-key adoption with deletion — contracts/openapi.yaml:779-782
  Two same-key submissions can both pass step 1 before either holds the user lock. If one lacks consent, it can queue the unused key for deletion just before the consenting request stores its `PENDING` payment. That payment can succeed, only for the deletion worker to remove the active subscription’s renewal key. Make reserving a key for payment and marking it for deletion mutually exclusive under the same lock, including while provider deletion is in flight.

- [P2] Delete billing keys issued after the withdrawal sweep — contracts/openapi.yaml:806-808
  A member can leave the card-registration window open, withdraw in another tab, and complete registration after the cleanup worker has scanned through “now” and removed the customer from its queue. The new key is outside the scan, the account no longer exists, and the webhook ignores billing-key events. Keep cleanup active until outstanding issuance sessions expire, or reconcile later [billing-key issuance events](https://developers.portone.io/opi/ko/integration/webhook/readme-v2) for withdrawn customers.

- [P2] Keep unrefunded charges visible after a partial cancellation — contracts/openapi.yaml:1719-1720
  For a `needsCancel` payment that granted no service, a partial refund still leaves an amount to return. Treating the first partial cancellation as terminal clears the admin alert and makes subsequent cancellations no-ops, even though the charge has not been fully reversed. Use the remaining amount from the provider lookup to clear `needsCancel` only after full reversal; legitimate prorated refunds can still end the subscription immediately.

- [P2] Keep mobile callback billing keys out of access logs — docs/feature-spec.md:288-288
  On mobile, the browser requests `/checkout` with the billing key in the query string before the SPA can call `history.replaceState`. The shipped `web/nginx.conf` inherits request logging, so removing the key from browser history still leaves it in the web container’s access log. Specify a callback that does not expose the credential in logged URLs, or require query and referrer redaction at the proxy and web server for this flow.

- [P2] Include pending first payments in checkout routing — contracts/openapi.yaml:758-758
  A pending first payment returns `plan: FREE` and `paymentPending: true`, including when retrying from `PAYMENT_FAILED`. A client following this GET description will offer another checkout, whereas PRICE-03 and PAY-01 require routing that member to MY-06. Specify `plan == PRO || paymentPending` for both decisions so the two documents give the same result.

- [P2] Include outage credits in the renewal date — contracts/openapi.yaml:795-797
  The fixed start-plus-paid-months formula cannot represent the service extension promised in [RefundPage.tsx](web/src/features/legal/RefundPage.tsx#L109-L110). For example, an eligible four-hour outage adds twelve hours of paid access, but this formula still schedules renewal at the original instant. Define how credited time adjusts the stored period end and have both the scheduler and subscription responses use that adjusted date.

- [P2] Paginate payment history separately from member details — contracts/openapi.yaml:4201-4205
  Every failed checkout and renewal adds a record, but opening ADM-15 requires fetching every payment even when the administrator only needs account information. The fixed-height card limits what is visible, not what the server reads or sends. Fetch payments by page, as the detail screen already does for submissions, using the [repository’s list convention](docs/collaboration.md#L147).