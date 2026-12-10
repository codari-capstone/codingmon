The contract allows a suspended member's pending checkout to become renewable and does not fully prevent duplicate charges across retries. It also leaves gaps in billing-key cleanup, refund tracking, and renewal-date calculation that would affect implementations following the spec.

Full review comments:

- [P1] Recheck suspension before activating a pending first payment — contracts/openapi.yaml:2747-2748
  If an admin suspends a member after checkout commits its first `PENDING` payment but before confirmation, there is no `ACTIVE` subscription for the suspension handler to cancel. The webhook or scheduler can then create an `ACTIVE` subscription and keep renewing it while the member cannot log in to cancel. Check suspension under the user lock when confirming the payment, and make any paid period non-renewing.

- [P1] Make provider retries idempotent across failed attempts — contracts/openapi.yaml:788-789
  If a resend fails while the original sender is paused, step 3 permits a replacement payment ID. The delayed sender can then make another attempt on the old ID, leaving both IDs payable. PortOne distinguishes a payment ID from the individual [transaction attempts](https://developers.portone.io/opi/ko/integration/webhook/readme-v2?v=v2) under it. Persist and reuse a provider [Idempotency-Key](https://developers.portone.io/api/rest-v2) for each charge, and prevent stale senders from dispatching after the provider's deduplication window.

- [P2] Distinguish a replayed checkout from a new purchase — contracts/openapi.yaml:781-783
  If a checkout succeeds, its response is lost, and an operator refunds it before the client retries, the account is back to `NONE` with no `PENDING` record. Replaying the original request with the still-valid billing key creates a new payment ID and reverses the refund by starting another subscription. Bind a checkout identifier to its original payment and return that outcome on replay; require a new identifier for a deliberate repurchase.

- [P2] Reserve billing keys atomically with the pending payment — contracts/openapi.yaml:779-782
  Step 1 checks the deletion queue before taking the user lock. A second request can queue the same key for deletion after that check but before step 2 commits the payment—for example, when a retry overlaps the failure of the original charge. The worker can then delete the key being used for checkout or renewal. Serialize key retirement and reservation under the same lock, and reject a retired key even if the worker has already finished deleting it.

- [P2] Catch billing keys issued after withdrawal cleanup — contracts/openapi.yaml:806-808
  A member can open the card-registration page in one tab, withdraw in another, and complete registration after the cleanup worker has finished its customer-ID scan. That key falls outside the completed scan, the user row is gone, and the webhook ignores billing-key issuance events, so the key is never deleted. Keep cleanup active through the issuance window or handle late issuance for withdrawn customer IDs.

- [P2] Keep the refund alert until the unapplied charge is fully refunded — contracts/openapi.yaml:1719-1720
  For a payment marked `needsCancel` because it granted no entitlement, a partial cancellation still leaves money to return. Treating it as `CANCELLED` and clearing the alert removes the member from ADM-12 even though a balance remains. Use the provider's remaining balance to clear `needsCancel`; a partial refund can still end a legitimate annual subscription without clearing an unrelated outstanding refund.

- [P2] Keep mobile callback billing keys out of access logs — docs/feature-spec.md:288-288
  On mobile, the browser requests `/checkout` with the billing key in the query string before any JavaScript can call `history.replaceState`. The deployed `web/nginx.conf` inherits nginx's request logging, so the callback URL can persist in access logs even after it disappears from the address bar. Require query-string redaction for the callback and suppress the callback URL as a referrer on subsequent requests.

- [P2] Preserve outage credits when calculating the renewal date — contracts/openapi.yaml:795-797
  The fixed start-time-plus-months formula cannot represent the extension promised by `RefundPage.tsx:109-110`: a qualifying four-hour outage adds twelve hours of service. Even if an operator adjusts the current end time, recalculating from the original anchor discards that credit. Include credited time in the period calculation used for both entitlement expiry and renewal scheduling.

- [P2] Expose the actual charge date in admin payment history — contracts/openapi.yaml:4214-4217
  ADM-15 calls for the payment date, but `AdminPayment` exposes only the time the attempt was created. If an attempt is committed before midnight and the scheduler successfully sends it the next day, the admin sees the wrong charge date for the seven-day refund window. Return the provider's `paidAt` for settled charges and keep `createdAt` for attempts that have not been paid.