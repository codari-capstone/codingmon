The contract leaves pending-payment races unresolved in withdrawal and cancellation. Implementing the specified transitions can discard a successful payment or expire access before a successful renewal is reconciled.

Full review comments:

- [P2] Resolve pending payments before deleting the account — contracts/openapi.yaml:468-470
  If withdrawal overlaps an initial subscription payment, `startSubscription` has already committed its `PENDING` record and calls PortOne outside the DB lock. Withdrawal can therefore delete the account and payment record while that call is still in flight. Billing-key deletion only covers active subscriptions, and the webhook explicitly ignores deleted payment records, so a subsequent successful payment becomes unreconcilable. Specify coordination with in-flight subscription requests, or defer deletion until pending payments are resolved; locking the subscription row alone does not protect this case.

- [P2] Reconcile pending renewals before applying cancellation — contracts/openapi.yaml:838-841
  When a renewal times out, the new schema keeps the subscription `ACTIVE` with its old, already elapsed `currentPeriodEnd`. Cancellation can then change it to `CANCEL_SCHEDULED` and immediately expire it to `NONE`, even though the renewal may have succeeded. The later `Transaction.Paid` handler only extends the period for renewals; it does not restore the expired subscription. Row-lock ordering cannot prevent this after the timed-out transaction finishes. Define how cancellation waits for or reconciles a `PENDING` renewal before expiring access.