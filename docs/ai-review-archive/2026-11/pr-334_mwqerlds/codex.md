The proposed contract does not uphold its single-charge guarantee under delayed dispatch, and a refund can be lost when renewal and webhook delivery occur out of order. The cleanup and checkout recovery rules also leave cases where a billing key remains at PortOne or a user cannot determine whether payment failed.

Full review comments:

- [P1] Keep one payment ID until the original charge cannot execute — contracts/openapi.yaml:789-790
  A PortOne lookup returning “not found” ten minutes after the local insert does not prove the charge will never be sent. If the first worker is stalled between committing step 2 and dispatching step 4, a retry can mark that payment failed and charge a new ID; the first worker can then resume and charge the old ID too. Keep the same provider payment ID for an unresolved attempt, or prevent the old worker from dispatching before allowing a replacement.

- [P1] Apply refunds by effective time, not webhook arrival order — contracts/openapi.yaml:1714-1716
  If an operator refunds the current period just before renewal, the scheduler can complete the renewal before the refund webhook arrives. The refunded payment is then no longer the latest successful one, so this rule ignores it and leaves the subscription renewing. Reconcile the current payment before renewal and define how to reverse a renewal that occurred after the provider's cancellation timestamp, even when its notification arrives first.

- [P2] Stop renewals when account suspension prevents cancellation — contracts/openapi.yaml:3660-3661
  ADM-16 revokes all sessions and prevents a suspended user from logging in, but does not change subscription status. An `ACTIVE` subscription therefore keeps renewing while its owner can neither use Pro nor call the authenticated cancellation endpoint. Define a suspension transition that stops future charges, or provide a cancellation path that does not require restoring or deleting the account.

- [P2] Serialize billing-key deletion with reservation for payment — contracts/openapi.yaml:779-782
  The deletion-list check happens before the user lock. Two requests for the same fresh key can both pass it; one can then queue the key for deletion because consent was missing, while the consenting request commits a `PENDING` payment using that key. The cleanup worker can delete the card during the charge or before its first renewal. Make reserving the key and marking it for deletion mutually exclusive under the same lock, while keeping the PortOne calls outside it.

- [P2] Sweep the full issuance history when deleting a customer's keys — contracts/openapi.yaml:803-804
  A lookup filtered only by customer ID does not enumerate all keys: [PortOne's billing-key filter](https://portone-io.github.io/server-sdk/js/types/Payment.BillingKey.BillingKeyFilterInput.html) defaults to the last 90 days. An annual subscriber withdrawing after that window can therefore leave a valid key at PortOne despite a successful empty lookup. Preserve the earliest possible issuance date in the cleanup job and cover the full date range and all result pages before completing it.

- [P2] Catch card registrations that finish after withdrawal cleanup — contracts/openapi.yaml:469-470
  A user can open the PortOne registration page, withdraw in another tab, and finish registration after the customer's deletion sweep has succeeded. That key was not in the sweep, the account is gone, and the webhook contract ignores `BillingKey.Issued`, so nothing schedules its deletion. Keep the withdrawal cleanup active through outstanding registration attempts, or handle late issuance for withdrawn customer IDs.

- [P2] Distinguish a failed key lookup from an uncertain charge — contracts/openapi.yaml:855-856
  When step 1 times out on a first checkout, no payment record exists and no charge was attempted. PAY-02 nevertheless tells the user that the result is being checked and directs them to My Page, where nothing will ever resolve. Give this pre-charge failure a distinct error code and retry message; reserve the reconciliation message for an actual `PENDING` payment.

- [P2] Expose the result of a pending first payment on My Page — contracts/openapi.yaml:757-758
  Even for a genuine post-charge 503, `getMySubscription` cannot distinguish a first payment still being reconciled from one that has definitively failed: both return `FREE`/`NONE` because a failed first payment never creates a subscription. PAY-02 sends the user here to learn the outcome. Expose the pending or terminal result of that checkout attempt separately from the entitlement so the user can tell whether to wait or retry.

- [P2] Keep billing keys out of mobile callback logs and history — docs/feature-spec.md:288-288
  PAY-01 puts the reusable billing key in the `/checkout` query string. The deployed nginx configuration in `web/nginx.conf` does not redact query strings, so the initial callback request can persist the key in access logs before React has a chance to remove it. Specify callback log redaction, a no-referrer policy, and immediate URL cleanup, or return a short-lived exchange token rather than the billing key.

- [P2] Separate confirmed entitlement dates from renewal projections — contracts/openapi.yaml:3685-3685
  During an unresolved renewal, `currentPeriodEnd` reports the end date that would apply if payment succeeds. MY-06 also uses that field to tell a cancelling user how long Pro will remain available, yet the cancellation contract ends Pro immediately if that payment fails. A pending annual renewal can thus display a guaranteed year of access that disappears minutes later. Return a separate projected date or pending indicator and use it only for conditional messaging.

- [P2] Include outage credits when calculating the renewal date — contracts/openapi.yaml:792-794
  The formula uses only the original payment timestamp and paid months. `web/src/features/legal/RefundPage.tsx:108-110` promises an extension of three times the downtime after a qualifying outage, which this formula cannot represent. Even manually extending one period would lose the credit when the next end date is recomputed. Include credited service time in the persisted renewal calculation and in the date returned to the user.

- [P3] Declare the webhook's retryable error in its responses — contracts/openapi.yaml:1763-1767
  `receivePortoneWebhook` explicitly returns 500 on a server failure so PortOne will retry, but its machine-readable `responses` lists only 200 and 400. Generated mocks and contract tests therefore cannot represent the documented retry path. Add the 500 response and its error content alongside the signature error.