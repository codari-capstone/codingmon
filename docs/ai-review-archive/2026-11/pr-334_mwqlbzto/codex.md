The contract leaves reachable payment states that violate its own guarantees: a suspended member can acquire a renewing subscription, a successful charge can be classified as failed, and a retry can recharge a refunded checkout. The cleanup, refund, and client recovery rules also need clarification before frontend and backend implementations can reliably agree.

Full review comments:

- [P1] Prevent pending first payments from renewing suspended accounts — contracts/openapi.yaml:2747-2748
  If an administrator suspends a member while their first payment is `PENDING`, there is no `ACTIVE` subscription for this rule to cancel. A later success response, webhook, or scheduler lookup then starts an `ACTIVE` subscription for someone who cannot log in to cancel it. Recheck suspension under the user lock when applying the first payment and ensure that any paid period granted to a suspended member cannot renew.

- [P1] Reconcile duplicate-ID responses on the original charge too — contracts/openapi.yaml:791-794
  A retry can find the committed `PENDING` row and send its step-3 charge before the original caller reaches step 4. In that ordering, the **original** call receives “already paid/in progress,” while the database may still say `PENDING`. Only the resend is instructed to look up the payment, leaving step 4 liable to report a decline and retire the key for a successful charge. Apply the same lookup-and-remain-pending rule to every sender of that payment ID.

- [P2] Reserve billing keys atomically with the pending payment — contracts/openapi.yaml:779-782
  Step 1 checks the deletion queue before step 2 acquires the user lock. Between those steps, another request using the same key can fail the agreement check and enqueue it because no payment uses it yet. The first request can then commit a payment against a key the deletion worker is entitled to remove, causing either checkout or the next renewal to fail. Make claiming a key and marking it for deletion mutually exclusive under the same lock.

- [P2] Keep scheduler reconciliation from creating a fresh charge — contracts/openapi.yaml:801-801
  The scheduler is told to follow step 3, but step 3 sends a failed or cancelled payment back to step 2 to charge a new payment ID using the *current checkout request*. A scheduled lookup has no such request or fresh consent. Separate reconciliation from the interactive retry: the worker may recover the existing ID, but on a confirmed failure or cancellation it must record the outcome and stop.

- [P2] Deduplicate checkout retries after a subscription ends — contracts/openapi.yaml:781-783
  The duplicate-checkout guarantee lasts only while a payment is `PENDING` or the subscription is active. If the first checkout succeeds, its response is lost, and the payment is refunded before a delayed duplicate arrives, the subscription is `NONE` and the refund rule has not invalidated the billing key. Step 2 then generates a fresh payment ID and charges again, undoing the refund. Persist an identifier for the checkout intent so the same submission cannot become a new subscription after a terminal outcome.

- [P2] Keep erroneous charges flagged until fully refunded — contracts/openapi.yaml:1719-1720
  For a `needsCancel` payment that granted no service, a partial refund leaves part of the erroneous charge outstanding. Treating `PartialCancelled` exactly like `Cancelled` clears the flag and removes the member from the admin worklist; a later cancellation is then a no-op. Keep the flag until the provider confirms no balance remains, independently of the rule that a legitimate partial annual refund ends access.

- [P2] Catch billing keys issued after withdrawal cleanup — contracts/openapi.yaml:806-808
  A member can open the card-registration window, withdraw in another tab, and finish registration after the cleanup worker has scanned the customer ID. That scan can legitimately return zero keys and finish; the later key has no user or queued cleanup item. Cover outstanding issuance sessions or retain a withdrawal marker that triggers cleanup of late-issued keys rather than treating one completed scan as final.

- [P2] Include outage credits in the renewal calculation — contracts/openapi.yaml:795-797
  The published [refund policy](web/src/features/legal/RefundPage.tsx#L109-L110) extends service by three times the duration of a qualifying outage. For example, a four-hour outage earns 12 hours, which cannot be represented by adding whole months to the original payment timestamp. Include credited time in the persisted period calculation so both `currentPeriodEnd` and the renewal charge honor it.

- [P2] Distinguish a refunded renewal from a pending first payment — contracts/openapi.yaml:3707-3712
  Refunding the current period explicitly sets the subscription to `NONE` even if its renewal is still `PENDING`. That produces the same `NONE`/`paymentPending: true` combination MY-06 uses to hide checkout while waiting for a first payment to activate Pro. The refunded renewal can never activate Pro, and its projected period end also conflicts with the requirement that `NONE` has a null end. Specify which pending payment can affect entitlement, or expose its kind, so the client can offer the correct action.

- [P2] Keep mobile callback billing keys out of access logs — docs/feature-spec.md:288-288
  On mobile, the billing key reaches the web server in the callback query before `history.replaceState` can run. The deployed [nginx configuration](web/nginx.conf) inherits request logging, so removing the key from browser history does not remove it from the request log or from same-origin asset request referrers recorded during page load. Specify a callback that suppresses or redacts those values at ingress and sets a no-referrer policy before loading the app.

- [P2] Treat a lost checkout response as an unknown outcome — docs/feature-spec.md:289-289
  PAY-02 reserves its unknown-result screen for a specific 503 response. If the browser loses connectivity after the server accepts the POST, it receives no response at all, even though the charge may already have succeeded. The catch-all failure message would incorrectly tell the member that payment failed. Route transport failures after submission to the unknown-result flow and reconcile through the subscription lookup.

- [P3] Paginate payment history on the admin member page — contracts/openapi.yaml:4198-4202
  Every charge attempt creates a record, but opening member detail requires loading and serializing the entire history, even when the administrator only needs the account summary. A fixed-height scroll area does not bound that query or response. Expose payment history separately with `page`, `size`, and a total, following the [repository’s list API convention](docs/collaboration.md#L147).