The proposed contract contains actionable defects in billing-key cleanup, pending-payment recovery, and renewal state transitions. Implementing these rules as written would break retries and produce incorrect subscription behavior.

Full review comments:

- [P1] Exclude in-use billing keys from retry cleanup — contracts/openapi.yaml:791-793
  A duplicate POST can carry the same `billingKey` as the original request. If the original payment is pending or has succeeded, the duplicate takes one of the listed 503/201/409 branches and deletes the key that the pending payment or active subscription still needs. This can break the initial charge or subsequent renewals. Restrict cleanup to keys not referenced by an existing subscription or pending payment.

- [P2] Recover pending attempts that never reached PortOne — contracts/openapi.yaml:782-785
  If the server exits after committing the `PENDING` record but before sending step 4, PortOne has no payment to return and will never emit a webhook. Every subsequent subscription request encounters that record, but this recovery flow only handles paid, failed, or still-unknown payments, leaving the user permanently blocked with 503 responses. Define recovery for unsent/not-found attempts, such as safely reclaiming and submitting the existing payment ID.

- [P2] Compare cycle changes against the pending renewal cycle — contracts/openapi.yaml:899-902
  When a monthly subscription has a pending yearly renewal, the scheduler has cleared `nextCycle` but leaves `cycle` as `MONTHLY` until confirmation. Sending `MONTHLY` during that window therefore clears `nextCycle`; once the pending payment succeeds, `cycle` becomes `YEARLY`, and subsequent renewals remain yearly despite the request. While a renewal is pending, compare against its recorded cycle or otherwise preserve the explicitly requested cycle for the following renewal.

- [P2] Honor scheduled cancellation when processing failure webhooks — contracts/openapi.yaml:1698-1699
  If a user cancels while a renewal is pending and `Transaction.Failed` subsequently arrives, this rule unconditionally sets `PAYMENT_FAILED`. The cancellation endpoint explicitly requires `NONE` for the same outcome, so the resulting subscription state and MY-06 display depend on which reconciliation path handles the failure. Apply `NONE` when the subscription is `CANCEL_SCHEDULED`, reserving `PAYMENT_FAILED` for an active subscription.