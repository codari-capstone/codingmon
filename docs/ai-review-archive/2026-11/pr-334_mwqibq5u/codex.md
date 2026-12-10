The payment contract permits a retry to start a second charge and allows renewals after suspension or refund. It also leaves gaps in billing-key cleanup, refund reconciliation, and the dashboard count that would produce incorrect behavior even if both clients and servers implemented the specification as written.

Full review comments:

- [P1] Reconcile an already-paid retry before starting another charge — contracts/openapi.yaml:788-790
  The original request can succeed after the recovery worker's lookup returns “not found” but before its resend arrives. [PortOne's billing-key API](https://developers.portone.io/api/rest-v2/payment?v=v2) can then return `AlreadyPaidError`, not the original success response. If step 3 treats that error as a failed attempt, it loops to step 2 and charges under a new ID. Specify that duplicate or in-progress responses trigger a lookup of the original ID and never authorize a new charge until failure is confirmed.

- [P1] Prevent a pending first payment from enabling renewal after suspension — contracts/openapi.yaml:2743-2744
  If an administrator suspends a user while their first payment is `PENDING`, there is no `ACTIVE` subscription for this rule to cancel. A later successful webhook or scheduler lookup then starts an `ACTIVE` subscription for a user who cannot log in to cancel it. Check suspension under the user lock when applying the first payment and specify a non-renewing outcome for a payment already collected.

- [P1] Do not resend an unsubmitted renewal after a refund ends the plan — contracts/openapi.yaml:3682-3683
  A worker can commit a `PENDING` renewal and stop before sending it. If the previous period is then refunded, the subscription becomes `NONE`, but this not-found rule tells the scheduler to send the renewal anyway. That creates a charge solely to mark it `needsCancel`. Distinguish this case from recovery of an active subscription: continue reconciling any request already in flight, but do not initiate another provider call to charge an ended plan.

- [P2] Reserve billing keys atomically with the deletion check — contracts/openapi.yaml:779-782
  Step 1 checks the deletion queue before step 2 takes the user lock. Two requests can validate the same unused key, one enqueue it for deletion because consent is missing, and the other commit it to a new payment. The deletion worker can then invalidate the card used by the new subscription. Make claiming a key and marking it for deletion mutually exclusive under the same lock, including while provider deletion is in flight.

- [P2] Do not report “not charged” while an earlier attempt is unresolved — contracts/openapi.yaml:779-779
  On a PAY-02 retry, an earlier request may already have reached PortOne and still be `PENDING` locally. If billing-key lookup now times out, step 1 returns `PAYMENT_PROVIDER_UNAVAILABLE` before checking that record, and the screen tells the user no payment occurred. Check for an outstanding attempt before giving that assurance; if it cannot be reconciled, return the unknown-result response instead.

- [P2] Keep withdrawal cleanup open for in-flight card registrations — contracts/openapi.yaml:804-806
  A user can leave the PortOne registration window open, withdraw in another tab, and finish registering the card after the cleanup worker's last page has been read. The sweep then misses the new key, and the webhook contract ignores billing-key issuance events. Retain a withdrawn-customer marker for late issuance events or repeat reconciliation until outstanding registration sessions can no longer issue keys.

- [P2] Reject stale paid snapshots after a cancellation is committed — contracts/openapi.yaml:1715-1715
  A paid webhook can look up `PAID`, pause before acquiring the user lock, and resume after a cancellation handler has committed `CANCELLED`. The paid handler then interprets its older snapshot as a late charge and sets `needsCancel` for a payment already refunded. The row lock orders database writes, not provider reads. Require a newer provider transaction or a fresh lookup before flagging a terminal payment for cancellation.

- [P2] Recover refunds missed after webhook retries are exhausted — contracts/openapi.yaml:1726-1726
  If the deployment is unavailable for all five retries of a console refund, the local payment remains `PAID`. The scheduler only rechecks `PENDING` payments, so the refunded subscription can stay active and renew again when the server recovers. Specify a replay or reconciliation procedure for missed cancellations of already-finalized payments; returning 500 covers only temporary failures within the retry window.

- [P2] Keep unmatched charges flagged until the full amount is refunded — contracts/openapi.yaml:1716-1717
  For a `needsCancel` payment, no entitlement was granted, so the whole charge needs to be reversed. Treating a partial cancellation exactly like a full one clears the warning even if most of that charge remains outstanding. Check the remaining provider balance before clearing `needsCancel`; the partial-refund rule can still end an ordinary paid subscription as intended.

- [P2] Count payments rather than members on the refund dashboard — contracts/openapi.yaml:2606-2607
  `GET /api/admin/users` paginates members, so a member with two `needsCancel` payments contributes only one to `totalElements`. ADM-12 labels that number as payments requiring cancellation. Return a separate count of flagged payment records for the card, while retaining the member filter for its drill-down.

- [P2] Keep mobile billing keys out of access logs and browser history — docs/feature-spec.md:288-288
  PAY-01 puts the reusable billing key in the mobile return URL. The deployed `web/nginx.conf` serves that URL without redacting query strings, so the key can be written to access logs before React handles it and remain in browser history afterward. Require query and referrer redaction for the callback and immediate URL replacement after the client captures the result.

- [P2] Include outage credits when calculating the next renewal — contracts/openapi.yaml:793-795
  The end-date formula uses only the original payment time and purchased months. The [published refund policy](web/src/features/legal/RefundPage.tsx#L109-L110) grants three times the unavailable hours for a qualifying outage. Even a four-hour outage therefore requires a 12-hour extension that this formula cannot represent. Include credited time in the period end used by both the subscription response and the renewal scheduler.