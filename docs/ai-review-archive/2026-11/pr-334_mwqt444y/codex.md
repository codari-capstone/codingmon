The contract permits duplicate successful payments after a failed resend and can enable renewals for a suspended member. It also leaves gaps in billing-key cleanup, refund tracking, and calculation of the promised subscription period.

Full review comments:

- [P1] Make provider retries idempotent before replacing a payment ID — contracts/openapi.yaml:789-790
  If the original charge is delayed before reaching PortOne, step 3 can resend it, observe that the resend failed, and start a replacement charge under a new ID. The delayed original can then succeed as well: [PortOne permits multiple attempts on a payment ID until one succeeds](https://developers.portone.io/opi/ko/integration/start/v2/checkout). That produces two paid records despite PAY-02's guarantee. Reuse a provider `Idempotency-Key` for every dispatch of the same attempt, and do not open a replacement while an earlier dispatch can still execute independently.

- [P1] Carry suspension into pending first payments — contracts/openapi.yaml:2752-2753
  If an administrator suspends a member while their first payment is `PENDING`, there is no `ACTIVE` subscription for this rule to cancel. A later success from the webhook or scheduler then starts an `ACTIVE` subscription, so the suspended member can be charged at the next renewal even though they cannot log in to cancel. Record the no-renewal decision against the pending start under the user lock and honor it when the payment settles, including if suspension has since been lifted.

- [P2] Claim billing keys atomically with the deletion-queue check — contracts/openapi.yaml:780-783
  A retry can pass step 1 with the same key as a pending payment, then have a failure webhook queue that key for deletion before step 2 creates the retry's `PENDING` record. The retry can succeed before the deletion worker runs, leaving an active subscription whose key is then deleted. Serialize key retirement and the decision to reuse the key under the same user lock; the provider lookup can still run outside the lock.

- [P2] Catch billing keys issued after the withdrawal sweep — contracts/openapi.yaml:809-811
  A member can open the PortOne registration window, withdraw in another tab, and finish registration after the scheduler has read the last page. That key did not exist during the sweep, the account can no longer submit it, and the webhook contract ignores billing-key issuance events. The key therefore remains at PortOne despite MY-04's deletion promise. Keep the withdrawn customer ID eligible for cleanup until outstanding issuance sessions expire, or reconcile late issuances against a withdrawal record.

- [P2] Keep full-reversal alerts open after partial refunds — contracts/openapi.yaml:1724-1725
  An unapplied renewal flagged `needsCancel` requires a full reversal, but a partial cancellation also marks the record `CANCELLED` and clears the alert. If only part of that charge is refunded, the remaining balance disappears from the operator's queue even though no subscription period was granted. Keep the alert until the provider confirms a full reversal for these records; ordinary prorated annual refunds can still end the subscription on partial cancellation.

- [P2] Keep mobile callback billing keys out of access logs — docs/feature-spec.md:288-288
  On mobile, nginx receives the callback URL containing the billing key before React can call `history.replaceState`. `web/nginx.conf` leaves the image's access logging in place, and same-origin asset requests can also carry that URL as their referrer. Require query and referrer redaction for the callback at the proxy and a `no-referrer` policy on its response; removing the browser history entry alone does not keep the key out of logs.

- [P2] Include credited outage time in the renewal date — contracts/openapi.yaml:796-798
  The period-end formula can represent only whole paid months. The [published refund policy](web/src/features/legal/RefundPage.tsx#L109-L110) grants three times the unavailable time for a qualifying outage, so a four-hour outage earns twelve hours that this formula cannot represent. Without a stored time adjustment used by both `currentPeriodEnd` and the scheduler, the member renews or loses Pro before the promised extension ends.

- [P2] Distinguish unresolved payments in the dashboard count — contracts/openapi.yaml:2615-2616
  A payment that remains `PENDING` for an hour also gets `needsCancel`, so a member with only an unknown result appears in the dashboard count as needing a cancellation. ADM-12 defines that count as members with money taken but no subscription granted; the detail screen correctly labels the pending case as needing verification instead. Separate the two filter states or label the combined queue as requiring review so it does not direct operators to cancel an unconfirmed charge.