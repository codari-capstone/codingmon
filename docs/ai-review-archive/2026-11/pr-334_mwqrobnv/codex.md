The contract permits a suspended member to acquire a renewing subscription and a replayed checkout to charge again after a refund. It also leaves billing-key cleanup and refund reconciliation incomplete in identifiable lifecycle states.

Full review comments:

- [P1] Prevent pending first payments from renewing after suspension — contracts/openapi.yaml:2748-2749
  If an administrator suspends a member while their first payment is `PENDING`, there is no `ACTIVE` subscription for this rule to cancel. A later success in step 5, the webhook, or the scheduler then starts an `ACTIVE` subscription. The member cannot sign in to cancel it, but the scheduler will renew it. Record the suspension against the pending payment and require every settlement path to leave any resulting subscription non-renewing, even if the suspension has since been lifted.

- [P1] Skip withdrawal cleanup when no customer ID was issued — contracts/openapi.yaml:469-470
  `Subscription.customerId` is created lazily, so a member who never opened the subscription screen can withdraw with neither a customer ID nor its creation time. The contract unconditionally enqueues a lookup for that member. Both fields are optional in [PortOne’s billing-key filter](https://portone-io.github.io/server-sdk/js/types/Payment.BillingKey.BillingKeyFilterInput.html); omitting them would search beyond the withdrawing member. Specify that withdrawal skips this job when no ID exists and that the worker never deletes keys from an unscoped lookup.

- [P1] Distinguish a checkout replay from a new purchase — contracts/openapi.yaml:781-783
  The active-subscription and `PENDING` checks deduplicate a retry only while one of those states still exists. If the first charge succeeds, its HTTP response is lost, and an operator refunds it before the client retries, the subscription is `NONE` and the previously accepted billing key can still be valid. Replaying the identical POST then creates a new payment ID and charges again, undoing the refund. Bind each checkout to a client-supplied attempt ID and return that attempt’s recorded outcome on replay; require a new attempt for an intentional resubscription.

- [P2] Serialize billing-key use with deletion — contracts/openapi.yaml:779-782
  Step 1 checks the deletion queue before step 2 reserves the key under the user lock. In that gap, another request for the same key can fail the agreement check and enqueue it because no payment uses it yet. The first request can then successfully start a subscription whose key the worker deletes before renewal. Keep the PortOne lookup outside the transaction, but make reserving the key and marking it for deletion mutually exclusive under the same lock.

- [P2] Handle keys issued after the withdrawal sweep — contracts/openapi.yaml:806-808
  Reading every page only covers keys issued by the end of this scan. A member can open the card-registration page, withdraw in another tab, and finish registration after the worker has completed the scan. The subscription POST can no longer authenticate, and the webhook ignores billing-key events, leaving the new key at PortOne indefinitely. Keep withdrawn customer IDs eligible for cleanup until outstanding registrations expire, or handle late issuance against a withdrawal record.

- [P2] Keep unapplied charges flagged until fully refunded — contracts/openapi.yaml:1720-1722
  For a `needsCancel` charge that granted no subscription period, a partial cancellation still leaves an unapplied balance. Treating `Transaction.PartialCancelled` exactly like a full cancellation clears the admin warning, and the already-`CANCELLED` guard makes subsequent notifications no-ops. Distinguish legitimate prorated refunds on applied periods from refunds of unapplied charges, and clear `needsCancel` for the latter only when the verified remaining balance is zero.

- [P2] Keep mobile billing keys out of access logs — docs/feature-spec.md:288-288
  On the mobile return, the browser requests `/checkout` with the billing key in the query string before `history.replaceState` can run. The nginx image used by `web/Dockerfile` logs the request URI, and `web/nginx.conf` does not redact this route. The key can therefore persist in access logs even after it disappears from the address bar. Require query-string redaction for the callback at the web server and any logging proxy, and suppress the callback URL as a referrer before loading assets.

- [P2] Include outage credits in the renewal date — contracts/openapi.yaml:795-797
  The period end is defined exclusively as the original payment time plus an integer number of paid months. The [published refund policy](web/src/features/legal/RefundPage.tsx#L104-L110) promises an extension of three times the downtime for a qualifying outage; a four-hour outage earns twelve hours that this formula cannot represent. Specify how credited time is persisted and included in both the displayed period end and the scheduler’s next charge.

- [P2] Give refund reviewers evidence of paid-feature usage — contracts/openapi.yaml:4200-4201
  The operator is asked to decide seven-day withdrawal eligibility, but ADM-15 returns only today’s quota and payment dates. The [refund policy](web/src/features/legal/RefundPage.tsx#L45-L52) also depends on whether a Pro-only feature was used after payment. For example, `AiReviewRepository.revealHint` records the level but not when it was opened, so an operator cannot tell whether a level-two hint on an older submission was opened during the disputed period. Record and expose the first qualifying use for each paid period so the operator can make that decision.

- [P2] Paginate payment history separately from member details — contracts/openapi.yaml:4202-4205
  Every failed attempt and renewal creates a permanent history entry until withdrawal. Returning all entries on every ADM-15 load makes even viewing basic member information grow with the entire payment history; the fixed-height card only limits what is visible, not what is fetched. Use a paginated payment-history request, as for member submissions and the [repository’s list-response convention](docs/collaboration.md#L147).